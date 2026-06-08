# FACE·OS v2 — NPC Interface

Interface NPC pixel art connectée à un LLM (Ollama local ou OpenAI cloud),
avec mémoire à court terme, synthèse vocale, 3 styles visuels et 4 personnalités.

## Démarrage rapide

```bash
# Option A : serveur local minimal (Python)
cd face-os
python3 -m http.server 5500
# → ouvre http://localhost:5500

# Option B : VS Code Live Server
# Clic droit index.html → Open with Live Server
```

> ⚠️ Le projet utilise des ES modules (`type="module"`) — il ne fonctionne
> pas en ouvrant `index.html` directement (file://).
> Il faut absolument un serveur local.

## Configuration

Édite `config.js` avant de lancer :
- `llm.default` : `'ollama'` ou `'openai'`
- `llm.openai.apiKey` : ta clé OpenAI (ou renseigne-la dans l'UI)
- `llm.ollama.model` : le nom du modèle Ollama (`llama3`, `mistral`, etc.)
- `npc.name` : nom du personnage
- `npc.preset` : `merchant | companion | enemy | oracle | custom`

## Prérequis Ollama

```bash
ollama pull llama3
ollama serve
# L'API tourne sur http://localhost:11434
```

## Structure

```
face-os/
├── index.html
├── config.js
├── src/
│   ├── FaceController.js   ← animation loop, états
│   ├── FaceRenderer.js     ← pixel art canvas, 3 styles
│   ├── LLMAdapter.js       ← routing Ollama / OpenAI, streaming
│   ├── MemoryManager.js    ← buffer, faits, localStorage
│   ├── NPCPresets.js       ← system prompts des personnalités
│   └── SpeechManager.js    ← Web Speech API
└── styles/
    └── ui.css
```

## Intégration dans ton jeu

```js
import { FaceController } from './src/FaceController.js';
import { LLMAdapter     } from './src/LLMAdapter.js';
import { MemoryManager  } from './src/MemoryManager.js';

const memory = new MemoryManager(cfg.memory);
const face   = new FaceController(canvas, cfg);
const llm    = new LLMAdapter(cfg, memory);

// Depuis ton jeu
await llm.send("Le joueur vient d'entrer dans la taverne.", {
  onChunk: chunk => { /* stream live */ },
  onDone:  reply => { face.setExpression('happy'); },
});
```
