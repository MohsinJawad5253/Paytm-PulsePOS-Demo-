# Paytm PulsePOS — Hackathon Prototype `https://paytmpulse.vercel.app`

Client-side-only React prototype for "Win the Merchant's Payment Mix," built by Team PayPro
(Mohsin Shabbir Jawadwala — Lead, Atharva Sunil Gurav, Prit Jain).

No backend, no API keys, no paid services. All state lives in React + `localStorage`.

## Run it with Bun

```bash
bun install
bun run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

Then open the Deployed App on Browser: `https://paytmpulse.vercel.app`.

## Build a static production bundle

```bash
bun run build
bun run preview
```

## What to try

1. Toggle **Before PulsePOS** vs **After PulsePOS** in the top bar.
2. Pick a merchant category and a preset bill amount (or enter a custom one).
3. Click **Simulate UPI Failure** in both modes to see the dead-end vs the Split-Pay rescue.
4. Watch the dashboard on the right update live: payment mix chart, KPIs, Active Rules toggles,
   AI Revenue Advisor suggestions, and the transaction feed.
5. Use **Reset Demo Data** to restore the seeded baseline at any time.

Click the "?" icon in the header for an in-app 60-second demo script, and the "i" icon for project/team info.
