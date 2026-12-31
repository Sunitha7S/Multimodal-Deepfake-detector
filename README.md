# DeepTrust

A web interface for checking whether an image looks manipulated, with the
reasoning shown next to the score instead of a single unexplained number.

## How it works

1. The user uploads an image in the browser.
2. The image is sent to a Supabase Edge Function (`supabase/functions/analyze-media`).
3. The function asks a vision model to inspect the image — face and lighting
   consistency, blending edges, texture, compression patterns — and return a
   structured JSON result: a trust score, findings, and regions worth a
   closer look.
4. The frontend renders the score, the findings, and heatmap-style overlays
   for the flagged regions. A PDF report can be downloaded.

Scores from separate checks are combined in `src/lib/trustScore.ts`. When
checks disagree, the combined score is pulled towards "uncertain" rather
than averaged into a firm verdict.

## What this is not

- There is no trained deepfake model in this repository. The visual
  judgement comes from a general vision model, so treat the output as a
  second opinion, not proof.
- Audio, temporal, and robustness panels are interface visualisations.
  Some of their values are derived from the main score or simulated to
  show the intended layout; they are not independent measurements yet.
- No accuracy figure is claimed. The system has not been evaluated on a
  labelled dataset.

## Running it

```bash
npm install
cp .env.example .env   # fill in your Supabase project values
npm run dev
```

The Edge Function reads its model configuration from Supabase secrets:
`MODEL_API_KEY` (the provider key), `MODEL_API_URL` (an OpenAI-compatible
chat-completions endpoint) and `MODEL_NAME` (the vision model to call).
Set them server-side only, for example
`supabase secrets set MODEL_API_KEY=... MODEL_API_URL=... MODEL_NAME=...`;
never put server keys in `.env` files that ship to the browser. Only the `VITE_`-prefixed values in `.env.example`
belong on the client, and the publishable key is safe there only because
row-level security controls what it can reach.

## Tests

```bash
npm test
```

## Stack

React, TypeScript, Vite, Tailwind CSS, shadcn/ui components, Supabase
(Edge Functions), Vitest.
