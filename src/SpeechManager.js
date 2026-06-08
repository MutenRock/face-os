// FACE·OS v2 — SpeechManager

export class SpeechManager {
  constructor(cfg = {}) {
    this.cfg    = cfg;
    this.synth  = window.speechSynthesis;
    this.voices = [];
    this._onStart = null;
    this._onEnd   = null;
    this._selectedVoice = null;
    if ('onvoiceschanged' in this.synth) this.synth.onvoiceschanged = () => this._load();
    this._load();
  }

  onTalkStart(fn) { this._onStart = fn; }
  onTalkEnd(fn)   { this._onEnd   = fn; }

  speak(text, opts = {}) {
    if (!text) return;
    this.synth.cancel();
    const u    = new SpeechSynthesisUtterance(text);
    const lang = opts.lang ?? this.cfg.lang ?? 'fr-FR';
    const v    = this._selectedVoice
      ?? this.voices.find(v => v.lang.startsWith(lang.slice(0, 2)))
      ?? this.voices[0];
    if (v) u.voice = v;
    u.rate    = opts.rate ?? this.cfg.rate ?? 1;
    u.lang    = lang;
    u.onstart = () => this._onStart?.();
    u.onend   = () => this._onEnd?.();
    u.onerror = () => this._onEnd?.();
    this.synth.speak(u);
  }

  stop()             { this.synth.cancel(); this._onEnd?.(); }
  getVoices()        { return this.voices; }
  selectVoice(index) { this._selectedVoice = this.voices[index]; }
  _load()            { this.voices = this.synth.getVoices(); }
}
