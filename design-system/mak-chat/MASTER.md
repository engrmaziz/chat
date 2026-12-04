# MAK Chat — Design System Master

Source of truth for every UI in this repo. Extracted from [maziz.me](https://maziz.me) on 2026-12-04.
When building a page, read this file first. Page files in `pages/` override it.

**Personality:** Dark-ops constellation / liquid-glass engineer. Cool teal, antique gold CTA, near-black navy, HUD terminals, corner-bracket cards. Premium and technical. Not neon cyberpunk. Not purple-AI SaaS.

Dark (`html.dark`) is the default product look. Light is the same system on ice-blue paper (`#F3F6FB`).

---

## Do / Don't

**Do**
- Syne for display, Inter for body, JetBrains Mono for logs, chips, traces
- Gold fill pills for the single primary action (send, hire, confirm)
- Teal for status, links, icons, live pips, secondary buttons
- Glass + 1px accent-tinted border + 18px blur
- Corner brackets instead of boxing everything
- Direct, concrete copy. Numbers, stacks, failure modes
- `min-h-11` pill buttons, `cubic-bezier(0.16,1,0.3,1)` motion

**Don't**
- Pure `#000` / `#FFF` as canvas
- Purple, neon outer glows, gradient headline fills
- Inter as the display face
- A third accent color
- Emoji as icons
- Generic 3-equal feature cards
- Soft startup copy (“seamless”, “unleash”, “elevate”)
- Fake US office, Map Pack, or invented phone numbers

---

## Tokens

Import `assets/design-tokens.css` and `assets/brand.css`. Toggle `.dark` on `<html>`.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--color-bg-base` | `#F3F6FB` | `#06090F` | Canvas |
| `--color-bg-elevated` | `#FFFFFF` | `#0C121C` | Cards, composer |
| `--color-text-primary` | `#0B1220` | `#E8EEF7` | Headings, body |
| `--color-text-secondary` | `#4A5A70` | `#8B9BB4` | Captions |
| `--color-accent` | `#0E8F86` | `#2EE6D6` | Links, status, icons |
| `--color-accent-hover` | `#0B736C` | `#7AFFF3` | Hover |
| `--color-gold` | `#B8860B` | `#E8B86D` | Primary CTA only |
| `--color-gold-hover` | `#9A7009` | `#F3CC8A` | CTA hover |
| `--color-border-default` | `#D5DEEA` | `rgba(46,230,214,.16)` | Hairlines |
| `--surface-glass-bg` | `hsla(0,0%,100%,.72)` | `rgba(8,14,24,.62)` | Nav, overlays |
| `--surface-glass-border` | `rgba(14,143,134,.18)` | `rgba(46,230,214,.18)` | Glass edge |

Shared: radius sm/md/lg/full `0.35 / 0.75 / 1.25 / 9999rem`, blur `18px`, container `1200px`, nav `4.5rem`, section `7rem`, motion `180 / 320 / 700ms`.

---

## Type

- **H1** Syne 36→60px, 700, leading 1.08, tracking -0.03em
- **H2** Syne 30→48px, 700
- **H3** Syne 24px, 700
- **Body** Inter 16–18px, leading ~1.55, secondary color for supporting copy
- **Eyebrow** 11px uppercase, 0.18em tracking, accent
- **HUD / chips** JetBrains Mono, 11–13px, uppercase for stack pills

---

## Components (product)

| Primitive | Class | Notes |
|---|---|---|
| Primary button | `.btn.btn-primary` | Gold fill, ink = `--color-bg-base`, rounded-full |
| Secondary | `.btn.btn-secondary` | Teal text, 50% accent border, transparent |
| Ghost | `.btn.btn-ghost` | Elevated/80 + default border |
| Card | `.card-bracket` | L ticks TL/BR; add `.is-featured` for gold→teal edge |
| Glass | `.surface-glass` | Nav, menus, composer |
| Pill / chip | `.pill` | Mono, uppercase, accent |
| Live pill | `.pill.pill-live` + `.dot` | Availability |
| HUD log | `.hud` / `.hud-ok` | `> retrieval · hybrid + pgvector` |
| Composer | `.composer` | Chat input chrome |
| Assistant msg | `.msg.msg-assistant` | Elevated + hairline |
| User msg | `.msg.msg-user` | Accent-tinted |
| Direct answer | `.msg.msg-direct` | Accent border, eyebrow “Direct answer” |
| Dock icon | `.icon-btn` / `.is-gold` | RAGX mic is gold on near-black |

Chat-specific mapping:
- Send = gold primary
- Voice = gold mic dock
- Knowledge / RAG widget = teal circular icon + live pip
- Tool traces and citations = JetBrains Mono, accent status words (`READY`, `LIVE`, `OK`)
- Thread titles = Syne
- Message body = Inter

---

## Motion & chrome

- Hover lift `-2px` on buttons; press `translateY(1px) scale(0.98)`
- Constellation graph (teal + gold nodes) over a faint 48px grid
- Optional pointer-follow glow via `--pointer-x` / `--pointer-y`
- Scroll progress = 2px accent bar
- Page transitions may use a large fading Syne word; respect `prefers-reduced-motion`
- Logo: `assets/logos/mak-dark.webp` on dark, `mak-light.webp` on light. Do not recolor.

---

## Voice (if UI copy)

Named engineer brand: Musharraf Aziz / MAK. Direct, fail-closed, backend-first.
Signature: “Software is not just written. It is architected.”
Never invent a US address. Home is Lahore; markets are California and Florida.

---

## Files

- Tokens: `assets/design-tokens.css`, `assets/design-tokens.json`
- Utilities: `assets/brand.css`
- Human guide: `docs/brand-guidelines.md`
- Preview: `preview/index.html`
- Logos: `assets/logos/`
