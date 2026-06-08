// FACE·OS v2 — LLMAdapter

import { NPC_PRESETS } from './NPCPresets.js';

export class LLMAdapter {
  constructor(cfg, memory) {
    this.cfg    = cfg;
    this.memory = memory;
    this.mode   = cfg.llm.default ?? 'ollama';
    this._abort = null;
  }

  setMode(mode) { this.mode = mode; }

  async send(userMsg, { onChunk, onDone, onError } = {}) {
    this._abort?.abort();
    this._abort = new AbortController();
    const messages = [
      { role: 'system', content: this._buildSystem() },
      ...this.memory.getHistory(),
      { role: 'user',   content: userMsg },
    ];
    this.memory.push('user', userMsg);
    try {
      const full = this.mode === 'openai'
        ? await this._openai(messages, onChunk)
        : await this._ollama(messages, onChunk);
      this.memory.push('assistant', full);
      onDone?.(full);
      return full;
    } catch (err) {
      if (err.name !== 'AbortError') onError?.(err);
    }
  }

  abort() { this._abort?.abort(); }

  _buildSystem() {
    const npc    = this.cfg.npc;
    const preset = npc.preset === 'custom'
      ? (npc.customPrompt || 'Tu es un assistant.')
      : (NPC_PRESETS[npc.preset] ?? NPC_PRESETS.merchant);
    const lang   = npc.language === 'fr'
      ? `Réponds toujours en français. Maximum ${npc.maxReplyLength ?? 3} phrases, sois concis.`
      : `Always reply in English. Maximum ${npc.maxReplyLength ?? 3} sentences, be concise.`;
    const ctx    = this.memory.buildContextBlock();
    return [`Tu es ${npc.name}. ${preset}`, lang, ctx].filter(Boolean).join('\n');
  }

  async _ollama(messages, onChunk) {
    const { endpoint, model } = this.cfg.llm.ollama;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: this._abort.signal,
      body: JSON.stringify({ model, messages, stream: true }),
    });
    if (!res.ok) throw new Error(`Ollama ${res.status} — vérifie que Ollama tourne sur ${endpoint}`);
    const reader = res.body.getReader();
    const dec    = new TextDecoder();
    let full = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of dec.decode(value).split('\n').filter(Boolean)) {
        try { const chunk = JSON.parse(line)?.message?.content ?? ''; if (chunk) { full += chunk; onChunk?.(chunk); } } catch {}
      }
    }
    return full;
  }

  async _openai(messages, onChunk) {
    const { endpoint, apiKey, model } = this.cfg.llm.openai;
    if (!apiKey) throw new Error('Clé OpenAI manquante — renseigne-la dans config.js ou dans l\'UI.');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
      signal: this._abort.signal,
      body: JSON.stringify({ model, messages, stream: true }),
    });
    if (!res.ok) throw new Error(`OpenAI ${res.status}`);
    const reader = res.body.getReader();
    const dec    = new TextDecoder();
    let full = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      for (const line of dec.decode(value).split('\n')) {
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') continue;
        try { const chunk = JSON.parse(data)?.choices?.[0]?.delta?.content ?? ''; if (chunk) { full += chunk; onChunk?.(chunk); } } catch {}
      }
    }
    return full;
  }
}
