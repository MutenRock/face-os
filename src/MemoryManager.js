// FACE·OS v2 — MemoryManager

export class MemoryManager {
  constructor(cfg = {}) {
    this.bufferSize     = cfg.bufferSize     ?? 12;
    this.factExtraction = cfg.factExtraction ?? true;
    this.persist        = cfg.persistSession ?? true;
    this.emotionMax     = cfg.emotionMemory  ?? 5;
    this.KEY            = 'faceos_v2_memory';
    this.buffer   = [];
    this.facts    = {};
    this.emotions = [];
    if (this.persist) this._load();
  }

  push(role, content) {
    this.buffer.push({ role, content, ts: Date.now() });
    if (this.buffer.length > this.bufferSize) this.buffer.shift();
    if (this.factExtraction && role === 'user') this._extractFacts(content);
    this._save();
  }

  pushEmotion(expr, trigger = '') {
    this.emotions.push({ expr, trigger: trigger.slice(0, 40), ts: Date.now() });
    if (this.emotions.length > this.emotionMax) this.emotions.shift();
    this._save();
  }

  setFact(key, value) {
    this.facts[key] = value;
    this._save();
  }

  buildContextBlock() {
    const out = [];
    const factLines = Object.entries(this.facts).map(([k, v]) => `- ${k} : ${v}`).join('\n');
    if (factLines) out.push(`[CONTEXTE MÉMORISÉ]\n${factLines}`);
    if (this.emotions.length) {
      const emo = this.emotions.slice(-3).map(e => e.expr + (e.trigger ? ` (${e.trigger})` : '')).join(', ');
      out.push(`[HUMEUR RÉCENTE] ${emo}`);
    }
    return out.join('\n');
  }

  getHistory() {
    return this.buffer.map(({ role, content }) => ({ role, content }));
  }

  getStats() {
    return { messages: this.buffer.length, facts: Object.keys(this.facts).length };
  }

  clear() {
    this.buffer = []; this.facts = {}; this.emotions = [];
    if (this.persist) localStorage.removeItem(this.KEY);
  }

  _extractFacts(text) {
    const name = text.match(/(?:je m['']appelle|mon nom est|appelle[- ]moi)\s+([\w]{2,24})/i);
    if (name) this.facts.playerName = name[1];
    const loc = text.match(/(?:dans (?:la?|les?|l[''])|au|à (?:la?|l['']))\s+([\w\s]{3,22}?)(?:[,.]|$)/i);
    if (loc) this.facts.lastLocation = loc[1].trim();
    const item = text.match(/(?:une?|le|la|les|cette?)\s+([\w]+(?:\s[\w]+)?)/i);
    if (item) this.facts.lastItem = item[1];
  }

  _save() {
    if (!this.persist) return;
    try { localStorage.setItem(this.KEY, JSON.stringify({ buffer: this.buffer, facts: this.facts, emotions: this.emotions })); } catch {}
  }

  _load() {
    try {
      const d = JSON.parse(localStorage.getItem(this.KEY) || 'null');
      if (!d) return;
      this.buffer = d.buffer || []; this.facts = d.facts || {}; this.emotions = d.emotions || [];
    } catch {}
  }
}
