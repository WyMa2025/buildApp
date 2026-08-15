# Surgery Assistant

Mobile-first PWA for surgeons with a **virtual AI assistant** that shows what to do next — case checklists, step-by-step protocols, and complication pathways.

Built for iPhone/iPad. Install to your home screen for OR use.

---

## Quick start

```bash
npm run setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

For iPhone on same Wi‑Fi:

```bash
npm run iphone
```

Then in Safari: `http://YOUR-COMPUTER-IP:3000` → Share → Add to Home Screen

---

## Features

- **Today's cases** — dashboard with patient flags and readiness
- **Procedure protocols** — lap chole, appendectomy, inguinal hernia (TEP)
- **Checklists** — pre-op, WHO time-out, closing counts
- **Step navigator** — track progress through each protocol
- **AI assistant** — ask "What's next?", pre-op briefings, complication branches
- **Offline PWA** — works as standalone app; case state saved in localStorage

---

## AI assistant

Works out of the box with **grounded rule-based responses** from institution-style protocol templates.

Optional: set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) for enhanced LLM responses. Without a key, the assistant uses built-in protocol logic.

```
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

---

## Disclaimer

**Decision support only.** Not a medical device. Always verify against your local institutional protocol. Do not use with real PHI without proper compliance review (HIPAA/GDPR/MDR).

---

## Tech

- Next.js 16 · React 19 · TypeScript
- PWA (manifest + standalone display)
- localStorage for demo case persistence

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run setup` | Install deps + build |
| `npm run dev` | Dev server |
| `npm run iphone` | Dev server on 0.0.0.0:3000 |
| `npm run build` | Production build |
| `npm run start` | Production server |
