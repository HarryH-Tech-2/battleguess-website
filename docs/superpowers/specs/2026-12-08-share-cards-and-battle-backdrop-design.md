# Share cards and battle backdrop: design

Date: 2026-12-08
Repo: BattleGuess-Web-app (battleguess.app, Vite + React, deployed on Vercel)

## Why

battleguess.app gets a growing stream of new players from Google (clicks roughly tripled on
2026-12-06/07, nearly all new users). Two things should turn those visitors into players who
bring more players:

1. **Share cards** that people *want* to post, and that make whoever sees them want to visit
   the site and play. That covers both cards: the image a player saves or shares, and the
   preview that chat apps and social sites show for a `/s/<code>` challenge link.
2. **A page background** that looks cool and makes the site feel like a war game, replacing
   today's faint grid and drifting contour lines ("wavy lines").

## Goals

- Both share cards use one look: movie-poster style (a painting fills the card) combined with
  a curiosity hook ("I named this battle from the painting alone. Can you?").
- **All writing on both cards is easy to read**, including when a chat app shrinks the
  card to a thumbnail. The owner asked for this specifically.
- The top of the site shows new, purpose-made battle scenes that crossfade through four eras,
  with slow motion (push-in, drifting smoke, embers), fading into the existing paper colour
  so content stays readable.
- Use the site's own brand: dark green `#10261a`/`#143323`, gold `#e3bd4f`, cream text
  `#f5efe0`, Barlow Condensed.

## Non-goals

- No change to what gets shared or where. Share codes, `/s/<code>` links, the share text and
  the share modal flow stay as they are; only the two images change.
- No new game modes and no changes to the Android app repo (`C:\dev\battleguess-app`).
- No video backgrounds.

## Anti-goals (a failure even if it technically works)

- Text on either card that is hard to read over a busy painting.
- A link preview that WhatsApp silently drops because the image is too heavy (it drops
  previews much over ~300 KB). That is why today's preview is a flat colour.
- A background that competes with the battle painting players are trying to identify on the
  game screen.
- A background that hurts load speed or Core Web Vitals (organic search is the main growth
  channel).
- Phone backdrops made by cover-cropping a wide painting. In the app the owner rejected these
  as low quality; phone versions are generated in their own shape.

## Approaches considered

**Background art and motion**
- *Chosen:* new still paintings generated with Higgsfield `z_image` (the same model and
  workflow as the app art, ~0.15 credits per image), animated in CSS: a slow push-in,
  crossfades between eras, and smoke and embers drawn over the top. Light (about 150 KB per
  image) and fast.
- *Rejected:* image-to-video loops. They have real motion, but several MB per loop hurts
  first load, Core Web Vitals and mobile data.

**Phones**
- *Chosen:* two versions of each era scene, wide for desktop and a taller one for phones.
- *Rejected:* one wide image cropped on phones (the subject gets cut off; the owner has
  rejected this before).

**Link preview weight**
- *Chosen:* keep drawing the card with `@vercel/og`, then convert the PNG to a JPEG (target
  ≤150 KB, hard cap 250 KB) on the server with `sharp` before responding, so the painting can
  fill half the card.
- *Rejected:* keep it a PNG with only a small painting (less striking).

**Background layout** (owner chose from three moving mockups)
- *Chosen: C, rotating eras.* A scene at the top of the page, crossfading between eras.
- *Rejected:* A, one fixed scene at the top (less variety), and B, a darkened scene behind
  the whole site with content on cards (long guides feel heavy, and every text block needs
  its own card).

**Share card style** (owner chose from three mockups)
- *Chosen: A, movie poster,* combined with B's hook ("mystery battle").
- *Rejected:* C, the parchment "war dispatch" (most character, but hardest to read small).

## Design

### 1. Saved share image (`src/utils/shareCard.ts`, canvas, 1080×1350 JPEG)

Rewrite `generateShareCard` to this layout, top to bottom:

```
┌──────────────────────────┐
│      B A T T L E G U E S S     │  gold wordmark on a dark scrim
│                                │
│   [ full-bleed painting of the ]│  "mystery battle", unnamed,
│   [ hero battle            (?) ]│  gold "?" badge bottom-right
│                                │
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│  solid dark-green band
│ I named this battle from the   │  (the hook)
│ painting alone. Can you?       │
│ 8/10  ·  DAILY #214 · GENERAL  │  big gold score + context
│ ■■■■■■■■■■                     │  result squares (g/y/r)
│ [ Beat me at battleguess.app ] │  gold pill button
└──────────────────────────┘
```

- **Hero battle (the "mystery" painting):** the first battle the player named correctly with
  no hints; otherwise the first correct one; otherwise the first battle played. Its name never
  appears on the card.
- The painting covers roughly the top 55–60% of the card. A gradient fades it into the band.
- **Readability rules:** every line of text sits on solid or ≥85%-opaque dark green, never
  directly on the painting (the wordmark gets its own top scrim). Body text is at least 40px
  and the score at least 150px on the 1080px canvas, so the card is still readable when shown
  at ~300px wide.
- **Font:** load Barlow Condensed 600/700 from `/fonts/` with the `FontFace` API before
  drawing, falling back to system fonts if it fails. Today's card uses system fonts.
- **Mode-aware copy:** `ShareCardData` gains a `mode` field. Classic, campaign, daily and
  challenge use the naming hook. Reverse-year uses a dating hook ("I dated this battle from the
  painting alone. Can you?"). *(Builder check; my call.)*
- **Map mode** has no naming: its hook reads "Where was this fought? I scored N pinning
  battles on the map." and its score shows points.
- Remove today's blue, orange and green glows and the contour lines.

### 2. Link preview (`api/og.ts`, 1200×630)

```
┌───────────────────┬─────────────────┐
│ BATTLEGUESS        │                 │
│ Sam challenges you │ [ hero painting ]│
│ Which battle is    │ [  fills right   ]│
│ this?              │ [  half      (?) ]│
│ 8/10  ■■■■■■■■■■   │                 │
│ [Can you beat it?] │                 │
└───────────────────┴─────────────────┘
```

- Left half: solid `#143323`, with the same hierarchy as the saved card (wordmark, kicker,
  hook, big score, marks, gold pill). Right half: the hero battle's painting, edge to edge,
  with the "?" badge. A short gradient at the seam blends it into the left half.
- Same hero-battle rule as the saved card, applied to the share code: the first `g` mark in
  `m` picks the battle from `b`, then the first `y`, then the first battle. Both cards must
  pick the same painting. *(Builder check; my call.)*
- The no-code fallback (a plain `/api/og`) keeps the same layout with the generic copy it
  has today.
- **Painting source:** `@vercel/og` cannot read WebP. Extend
  `scripts/generate-og-thumbs.mjs` to also write a larger JPEG per battle (about 640×630,
  for example `public/og-thumbs/battle-<id>-lg.jpg`, quality ~70) next to the existing
  200×150 thumbs.
- **Weight:** move `api/og.ts` to the Node runtime, render with `ImageResponse`, and pipe
  the PNG through `sharp` to a JPEG (mozjpeg, quality ~75; target ≤150 KB, cap 250 KB).
  Respond with `Content-Type: image/jpeg`. `sharp` moves from devDependencies to
  dependencies. Keep the long immutable cache header.
- **Cache busting:** `share-page.ts` appends `&v=2` to the og:image URL, so links shared
  before the change pick up the new card where chat apps re-fetch. This is the only change
  to the share flow. *(Builder check; my call.)*
- Font sizes have the same intent as the saved card: readable at ~400px wide.

### 3. Battle backdrop (replaces `.bg-field`)

**Art.** Four eras, each generated twice in the house style (cinematic matte painting,
dramatic light, smoke, no text, no letters, no frame):

| Era | Scene idea (builder may refine) |
|---|---|
| Ancient | Roman legion shield wall facing a charge under a stormy sky |
| Medieval | knights charging across a field, banners, castle on a ridge |
| Gunpowder / Napoleonic | lines of infantry in smoke, cannon fire, sunset |
| WWII | tanks and infantry advancing past ruins, fire glow |

- Desktop: 21:9 (about 2400×1030). Phone: 4:5 (about 1080×1350). The composition is the
  same: action and sky in the upper two thirds, quieter ground at the bottom so the fade into
  paper looks natural.
- Generate a few candidates per era and pick the best with a contact sheet (z_image
  sometimes returns a flat grey lower third). Export WebP: desktop ≤180 KB, phone ≤110 KB.
  Store in `public/backdrops/era-<name>-{wide,tall}.webp`.

**Component.** A new `BattleBackdrop` component replaces the `bg-field` div in both
`Layout.tsx` (game) and `ContentLayout.tsx` (guides, battles, collections and so on):

- **Banner layout (owner's decision):** the painting is a banner at the top of the page and
  the content starts below it, where the band has faded to paper. Page text stays dark on
  paper, and none of the 13 page templates change. Band height: about 40vh on content pages
  (`ContentLayout`) and about 25vh on the game (`Layout`), so the puzzle stays near the top.
  The layouts add the matching top spacing; only the navbar sits on the painting, with its
  scrim.
- The band is pinned to the top of the document (absolute, not fixed): it scrolls away with
  the page, and below it the page is plain paper. *(Builder check; my call: this matches the
  mockup and keeps clear of rejected option B.)*
- The scenes stack and crossfade: each holds about 8s, with a 2s fade, order
  ancient → medieval → gunpowder → WWII. Each scene has a slow push-in (scale 1 → 1.08).
- Overlays: drifting smoke (soft radial gradients moving sideways) and 8–12 rising embers.
  Animate only `transform` and `opacity`, as `.bg-field` does today, so the work stays on the
  compositor.
- A gradient from the band's lower half into the paper colour `#eef0e6`. Below the band the
  page is plain paper (no grid and no contour lines).
- A top scrim, so the navbar and hero text stay readable over bright skies.
- Measure LCP on a prerendered guide page before and after; the first scene will probably
  become the LCP element.
- `<picture>`/`srcset` picks wide or tall. Only the first scene loads eagerly; the others
  load after `window.onload`, so the first paint isn't delayed.
- `prefers-reduced-motion`: shows the first scene only, still, with no embers or smoke.
- **Quiet mode on game screens:** `Layout` takes a `quiet` prop. App sets it while a round
  is being played. In quiet mode the crossfade pauses, embers and smoke hide, and the band is
  dimmed and desaturated (for example brightness .6, saturate .5), so the puzzle painting is
  the clear focal point.
- The footer's `bg-field-dark` loses its inverted contour sheet and becomes plain dark green.
  `public/topo-map.svg` is deleted once nothing references it.

## Constraints

- The Content-Security-Policy in `vercel.json` allows images only from `'self'`, so every new
  image is served from `public/`.
- Pages are prerendered (`scripts/prerender.mjs`). The backdrop must render sensibly with no
  JS (the first scene, static).
- Use `@vercel/og` as today (Satori, flexbox only, `display: flex` on every div).
- Do not push or deploy. The owner pushes to main, and pushing deploys.

## Left to the builder

- Exact copy wording for each mode (run, daily, challenge, map), keeping the hook idea.
- Precise sizes, gradients and timings within the stated intent.
- Final art prompts, and the choice of best candidates (show the owner the contact sheet
  before wiring the art in).
