# 🎬 WatchPick — Backend Template

> **A lightweight, serverless backend template for the *What Should I Watch Tonight?* decision engine.**

This repository contains a Cloudflare Worker–based backend that powers a single-choice recommendation flow for movies and TV shows. Ideal for static frontends (GitHub Pages, Cloudflare Pages) that need a tiny, secure API to call TMDb / OMDb and return a single, explainable recommendation.

---

## 🚀 Quick summary

* **Tech**: Cloudflare Workers (TypeScript / JS), TMDb, OMDb
* **Purpose**: Return **one perfect pick** based on 5 quick user answers (movie or TV flows)
* **Features**: CORS-safe, simple discover logic, trailer lookup, OMDb rating merge, regenerate support placeholder
* **Deploy target**: `workers.dev` (via Wrangler) — no server maintenance

---

## 🔧 What's included

* `worker.ts` — main worker entry that handles `POST /api/recommend` and `OPTIONS` preflights
* `wrangler.toml` — example config (update `account_id` and env/vars before deploy)
* `README.md` — this document (project overview + deployment steps)
* `examples/` (optional) — example payloads & curl commands

---

## 📦 API contract

### Endpoint

* `POST /api/recommend` — returns a single recommendation JSON
* CORS-enabled (allows requests from static frontends)

### Request (JSON)

```json
{
  "mode": "movie" | "tv",
  "answers": { /* 5 key-value pairs from the UI */ },
  "regenerate": false
}
```

### Response (JSON)

```json
{
  "result": {
    "title": "Inception",
    "poster": "https://image.tmdb.org/t/p/w500/...",
    "why": "Short explanation: matches mood & time",
    "trailer": "https://www.youtube.com/watch?v=...",
    "raw": { /* raw TMDb item, optional */ },
    "ratings": [ /* optional OMDb ratings */ ]
  }
}
```

Error responses follow the shape:

```json
{ "error": "message" }
```

---

## 🧰 Development & deployment

### Prereqs

* Node.js (LTS)
* Wrangler CLI (`npm i -g wrangler`)
* Cloudflare account

### 1) Configure your worker (local)

1. Clone this repo:

```bash
git clone https://github.com/Tharindu714/watchpick-Backend-Template.git
cd watchpick-Backend-Template
```

2. Open `wrangler.toml` and set your `account_id` and `name` if desired.

> **Secrets** — DO NOT commit keys. Use Wrangler secrets or environment variables.

### 2) Add secrets

Run from the repo root:

```bash
wrangler secret put TMDB_KEY
wrangler secret put OMDB_KEY
```

Paste your keys when prompted. This stores them securely in Cloudflare.

### 3) Deploy

```bash
wrangler deploy
```

After a successful deploy you will get a `workers.dev` URL. Use it in your static frontend.

---

## 🧠 How recommendations work (short)

1. Worker receives `mode` + `answers`.
2. Builds a TMDb Discover/search query using heuristics (mood → genre mapping, time → runtime filters).
3. Fetches candidates from TMDb (first N results).
4. (Optional) Merges OMDb ratings when IMDB id is available.
5. Applies simple scoring heuristics (popularity + attribute match). Returns top-1 with a short `why` explanation.

> The scoring is intentionally simple in this template to keep the worker fast and predictable. It's easy to upgrade to a weighted scoring engine or cached ML model later.

---

## ♻️ Regenerate strategy (built-in hooks)

The worker supports a `regenerate` flag in the request payload. This template includes placeholders where you can pick the next candidate from top-K or jitter weights to surface different but related picks.

---

## 🔒 Security notes

* **Never** store TMDb / OMDb API keys in frontend code. Always keep them in Cloudflare secrets or another serverless secret store.
* Rate-limit on the worker if you expect heavy traffic (Cloudflare has configurable protections).
* Add caching (Cache API / Cloudflare edge cache) to reduce TMDb calls.

---

## 📈 Tips to improve the engine

* Implement weighted attribute scoring (mood, time, energy, company, rating).
* Personalize weights per user and store them in an external DB or KV.
* Keep a short-term cache (Redis / Cloudflare KV) of popular queries for performance.
* Add telemetry to tune default weights (accept / regenerate / thumbs up).

---

## 🧪 Example curl

```bash
curl -X POST 'https://<your-worker>.workers.dev/api/recommend' \
  -H 'Content-Type: application/json' \
  -d '{"mode":"movie","answers":{"mood":"thrilling","time":"quick","company":"alone","energy":"high","language":"original"}}'
```

---

## 🧾 License & contact

Licensed under the MIT License. ❤️

Built by Tharindu — reach me via GitHub: `Tharindu714`.


