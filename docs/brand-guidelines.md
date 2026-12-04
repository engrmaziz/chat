# MAK Brand Guidelines

> Last updated: 2026-12-04
> Status: Source of truth — matched to [maziz.me](https://maziz.me)
> Implementation: `assets/design-tokens.css` + `assets/brand.css`

## Quick reference

| Element | Value |
|---|---|
| Mark | MAK geometric A-frame / twin peaks |
| Display font | Syne |
| Body font | Inter |
| Mono | JetBrains Mono |
| Accent | Teal `#2EE6D6` dark / `#0E8F86` light |
| CTA | Gold `#E8B86D` dark / `#B8860B` light |
| Dark canvas | `#06090F` |
| Light canvas | `#F3F6FB` |
| Voice | Direct, backend-first, anti-hype |

---

## 1. Brand

**MAK** is the personal engineering mark of Musharraf Aziz — senior AI engineer. The site and this chat product are one visual system: production systems, not demo theater.

- Email: io@maziz.me
- GitHub: engrmaziz
- LinkedIn: musharrafazizq
- Home: Lahore, Pakistan (remote). California and Florida are served markets, not offices.
- Do not invent a US street address, phone, LLC, or review count.

### Logo

| File | Use |
|---|---|
| `assets/logos/mak-dark.webp` | Dark backgrounds |
| `assets/logos/mak-light.webp` | Light backgrounds |
| `assets/logos/icon.png` | App icon / favicon 32 |
| `assets/logos/favicon.ico` | Favicon |
| `assets/logos/og.webp` | Open Graph 1200×630 |

The webp files from maziz.me ship with solid fields (black on `mak-dark`, light on `mak-light`). In UI, knock the field out: `mix-blend-mode: screen` on dark, `multiply` on light. Prefer a cropped transparent SVG/PNG for production.

**Correct:** original colors, clear space ≥ 0.5× mark height, small in the nav pill.  
**Incorrect:** stretch, recolor, glow, drop shadow, place on busy photography.

---

## 2. Color

Gold is the only conversion color. Teal is everything live: links, icons, status, secondary actions. No third accent. No purple.

### Dark (default product)

| Name | Hex | Usage |
|---|---|---|
| Base | `#06090F` | Page / app canvas |
| Elevated | `#0C121C` | Cards, panels, composer |
| Text | `#E8EEF7` | Headings, messages |
| Secondary | `#8B9BB4` | Captions, timestamps |
| Accent | `#2EE6D6` | Links, HUD ok, icons |
| Accent hover | `#7AFFF3` | Hover |
| Gold | `#E8B86D` | Primary buttons, voice mic |
| Gold hover | `#F3CC8A` | CTA hover |
| Border | `rgba(46,230,214,.16)` | Hairlines |
| Glass | `rgba(8,14,24,.62)` @ 18px blur | Nav, menus |

### Light

| Name | Hex | Usage |
|---|---|---|
| Base | `#F3F6FB` | Canvas |
| Elevated | `#FFFFFF` | Cards |
| Text | `#0B1220` | Headings |
| Secondary | `#4A5A70` | Captions |
| Accent | `#0E8F86` | Links, icons |
| Gold | `#B8860B` | Primary buttons |

Selection: accent at 28% opacity; selection text = opposite canvas.

Live pip `#22C55E`. Alert/recording pip `#EF4444`. Danger `#E11D48`.

Contrast: primary text on both canvases is well above 4.5:1. Do not set secondary text as the only copy on a control.

---

## 3. Typography

```css
--font-display: "Syne", "Inter", sans-serif;
--font-body: "Inter", system-ui, sans-serif;
--font-mono: "JetBrains Mono", ui-monospace, monospace;
```

| Role | Face | Size | Weight | Tracking |
|---|---|---|---|---|
| H1 | Syne | 36 / 60px | 700 | -0.03em |
| H2 | Syne | 30 / 48px | 700 | -0.03em |
| H3 | Syne | 24px | 700 | -0.03em |
| Body | Inter | 16–18px | 400 | 0 |
| Eyebrow | Inter | 11px | 600 | 0.18em, uppercase, accent |
| HUD / chips | JetBrains Mono | 11–13px | 500 | slight, often uppercase |

h1/h2 in CSS already use Syne. Never use Inter for a page title.

---

## 4. Layout & shape

- Container `1200px`, section gap `7rem`, nav height `4.5rem`
- Radii: 0.35 / 0.75 / 1.25 / 9999 (pills)
- Buttons are always pills (`rounded-full`), min-height 44px, padding `12px 28px`
- Cards use **corner brackets** (top-left + bottom-right ticks). Featured cards get a gold→teal gradient edge
- Prefer hairlines and negative space over stacked white cards
- Background: faint 48px grid + constellation (teal and gold nodes)

---

## 5. Components

**Buttons**
1. Primary — gold fill, canvas-colored ink, optional arrow
2. Secondary — transparent, teal label, 50% accent border, blur
3. Ghost — elevated surface, default border (Resume, Source, GitHub)

Hover: lift 2px. Press: 1px down, scale 0.98.

**Nav** — floating glass pill. Logo left. Theme + menu right.

**HUD** — `SYSTEM_HEALTH.LOG` pattern: red/live dot, `> key · detail` lines, accent status on the right (`READY`, `24ms`, `OK`, `LIVE`).

**Chat (mak-chat)**
- Composer is glass, large radius, gold send
- Assistant messages: elevated + hairline
- User messages: teal-tinted elevated
- Grounded/direct answers: accent border + “Direct answer” eyebrow
- Citations and tool traces: mono, accent keywords
- Dock: knowledge (teal brain), voice (gold mic), optional robot assistant

---

## 6. Motion

| Token | Value |
|---|---|
| Fast | 180ms |
| Normal | 320ms |
| Slow | 700ms |
| Easing | `cubic-bezier(0.16, 1, 0.3, 1)` |

Animate only `transform` and `opacity`. Count-up stats, marquees, constellation drift are allowed. Honor `prefers-reduced-motion`.

---

## 7. Voice

Write as a named engineer. Short sentences. Specific stacks and numbers. Attack demos and hallucinations.

Signature lines (use sparingly):
- Software is not just written. It is architected.
- Engineering is the art of constraints.
- Need the system — or the engineer?

Banned: seamless, unleash, elevate, next-gen, 99.99% filler, “AI magician”.

---

## 8. Imagery & icons

No stock headshots. Diagrams, node graphs, constellation, the MAK mark.
Icons: consistent outline, ~1.5 stroke, teal. Phosphor or equivalent. No emoji as UI.

---

## 9. Accessibility

- Text contrast ≥ 4.5:1 on both themes
- Icon-only controls need accessible names (`Talk to RAGX`, `Switch to light mode`)
- Color is never the only state (pip + label)
- Focus rings use accent at ~18%
- Reduced motion disables interstitial and marquee
