# The Buffer

A safe harbor for the unsaid words.

A React + Tailwind CSS web app with a warm, paper-like aesthetic — soft yellow background (#FDF6E3), serif typography, and entry points for **The Private Inkwell** (tree hole) and **The Shared Bridge** (AI dialogue).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### The Shared Bridge (Gemini)

To use the AI in **The Shared Bridge**, add a Gemini API key:

1. Copy `.env.example` to `.env.local`.
2. Set `VITE_GEMINI_API_KEY` to your key from [Google AI Studio](https://aistudio.google.com/apikey).
3. Restart the dev server. Do not commit `.env.local`.

## Build

```bash
npm run build
npm run preview
```

## Tech

- **React 18** + **Vite**
- **Tailwind CSS 3** with custom theme (paper colors, serif font, soft shadows)
- **Fonts**: Cormorant Garamond (serif), Source Sans 3 (sans)

---

## Paper-burning animation — implementation notes

If you want to add a “纸张焚烧” (paper burning) effect (e.g. when sending a private note or sealing a message), here are practical options that fit the current stack:

### 1. **CSS + SVG mask (recommended for “edge burn”)**

- Use a **single full-screen or card-sized div** with the paper background.
- An **SVG mask** (or `clip-path`) that shrinks from the edges inward, with an irregular “burn” edge (e.g. hand-drawn path or Perlin-like wobble).
- Animate the mask so the paper “disappears” from the edges while **particle or ember effects** (see below) run.
- **Pros**: No extra libs, works with your existing Tailwind/React setup.  
- **Cons**: Truly organic burn edges need a good SVG path or multiple keyframes.

### 2. **Canvas 2D (organic burn + embers)**

- Draw the “paper” (e.g. rounded rect or custom shape) on `<canvas>`.
- Use **perlin/simplex noise** (or a simple noise function) to drive an irregular “burn front” that moves inward over time.
- Behind the burn front, draw **orange/red glow** and small **particle “embers”** (circles with fade-out and slight drift).
- Optionally add a **smoke/fade** layer (semi-transparent gray/brown) that expands as the paper vanishes.
- **Pros**: Full control over edge shape and particles; feels very “paper burn”.  
- **Cons**: More code; you’d wrap it in a React component and possibly use `requestAnimationFrame` or a small animation lib.

### 3. **Particle / ember layer only (simplest)**

- Keep the current paper card as-is.
- On “burn” action, render a **div overlay** on top of the card with many small divs or SVG circles (or a particle lib like **particles.js** / **tsParticles**) as **embers** (orange/red, fading and drifting up).
- The card itself can **fade out** (opacity) or **scale down** while the embers animate.
- **Pros**: Easiest to add; works with your existing layout.  
- **Cons**: No real “burning edge”; it’s more of a “disappear with embers” effect.

### 4. **Lottie / After Effects**

- Design the burn (paper curling, edge burn, embers) in **After Effects**, export as **Lottie**.
- Use **lottie-react** or **@lottiefiles/react-lottie-player** to play it on the card or full screen.
- **Pros**: Highest visual polish and control in design.  
- **Cons**: Design and export step; bundle size.

### Suggested path for “The Buffer”

- **Quick win**: Option 3 — overlay ember particles + card fade/scale. Fits the “soft” vibe and is easy to maintain.
- **Richer effect**: Option 2 — small Canvas component that only runs during the “burn” transition (e.g. when user confirms “seal & burn” in The Private Inkwell). You can still keep the rest of the UI in React/Tailwind.

If you tell me which route you prefer (e.g. “Canvas burn” or “particles + fade”), I can outline concrete component structure and code steps next.
