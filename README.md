# Her Birthday Wish 🦢💫

A personalized, interactive birthday web experience — built with Next.js,
Framer Motion, and a canvas particle finale.

## The Flow

1. **Loader** — "compiling love" terminal-style intro
2. **Intro** — glowing heart, tap to begin
3. **Birthday Reveal** — animated cake, blow out the candle
4. **Rose Bloom** — a rose grows as a transition into the memories
5. **Memory Timeline** — swipeable cards of your real memories
6. **Time Together** — a live-ticking counter visualized as a growing tree
7. **Little Things I Adore** — floating hearts, tap to reveal messages
8. **Hidden Surprises** — tap glowing objects hidden in the night sky
9. **The Letter** — an envelope that opens into a typed love letter
10. **Finale** — a heart made of stardust (drag to rotate) + closing message

## 1. Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## 2. Add your real content (all placeholders right now)

Everything personal lives in `data/` — you never need to touch component code:

| File | What it controls |
|---|---|
| `data/config.ts` | Her name, nickname, birthday, **relationship start date** (powers the tree), ending message, background music path |
| `data/memories.ts` | The memory timeline cards — title, date, message, photo |
| `data/hearts.ts` | The floating one-line "little things I adore" messages |
| `data/surprises.ts` | The 4 hidden surprises (moon / gift / star / teddy) |
| `data/letter.ts` | The full typed love letter |

### Adding real photos
Drop images into `public/assets/photos/` and reference them in `data/memories.ts`
or `data/surprises.ts` as `/assets/photos/your-file.jpg`. Until you do, a soft
placeholder card renders automatically — nothing breaks.

### Adding music
Drop an mp3 into `public/assets/music/` and set `backgroundMusic` in
`data/config.ts` to `/assets/music/your-file.mp3`.

## 3. Deploy

Push to GitHub and import into [Vercel](https://vercel.com/new) — zero config
needed. Or run:

```bash
npx vercel
```

## Notes

- Fonts (Great Vibes + Poppins) load from Google Fonts via a `<link>` tag —
  requires internet at build/runtime (works automatically on Vercel).
- All animations respect `prefers-reduced-motion`.
- The finale heart (`components/StardustHeart.tsx`) is a canvas — drag or
  swipe to rotate it.
