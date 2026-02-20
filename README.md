# JabulStory.space - JABUL Casino Demo

Polished multi-page casino demo for `jabulstory.space`.

## Features

- Multi-page layout:
  - `/index.html` - Live Crash
  - `/games.html` - Full games lobby
  - `/chat.html` - Live chat
  - `/auth.html` - Sign up and sign in
- Persistent frontend account system (username, email, password, wallet) in local browser storage
- JABUL token wallet shared across pages
- Animated live crash simulation with:
  - queued bets
  - auto cashout + manual cashout
  - fake live feed + history trail
- Expanded game catalog with category filters, search, and playable demo rounds
- Live chat with real user messages + simulated bot activity
- Vercel-ready build configuration

## Important

This project is **demo-only entertainment software**.

- No real money
- No real deposits or withdrawals
- No production-grade authentication backend
- Data persists locally in browser storage for demo purposes

## Local development

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
```

## Deploy to Vercel

1. Push repository changes to GitHub.
2. Import the repo in Vercel.
3. Framework preset: **Vite**
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy.

`vercel.json` already includes build/output settings and rewrites for clean multi-page routes.
