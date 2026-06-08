// FACE·OS v2 — Configuration centrale
// Modifie ce fichier selon ton environnement

const FACEOS_CONFIG = {

  // ── LLM ─────────────────────────────────────────────────
  llm: {
    default: 'ollama',           // 'ollama' | 'openai'
    ollama: {
      endpoint: 'http://localhost:11434/api/chat',
      model: 'llama3',
      stream: true,
    },
    openai: {
      endpoint: 'https://api.openai.com/v1/chat/completions',
      apiKey: '',                // ta clé ici ou via l'UI
      model: 'gpt-4o-mini',
      stream: true,
    },
  },

  // ── Face ────────────────────────────────────────────────
  face: {
    style: 'corporate',          // 'cute' | 'corporate' | 'hud'
    gridSize: 56,
    canvasSize: 480,
  },

  // ── NPC ─────────────────────────────────────────────────
  npc: {
    preset: 'merchant',
    name: 'AXIOM',
    customPrompt: '',
    language: 'fr',
    maxReplyLength: 3,
  },

  // ── Mémoire ─────────────────────────────────────────────
  memory: {
    bufferSize: 12,
    factExtraction: true,
    persistSession: true,
    emotionMemory: 5,
  },

  // ── Speech ──────────────────────────────────────────────
  speech: {
    enabled: true,
    rate: 0.95,
    lang: 'fr-FR',
  },
};

export default FACEOS_CONFIG;
