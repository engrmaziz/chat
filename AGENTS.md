# MAK Chat

Private ChatGPT-style portal at chat.maziz.me. Visual and voice system is locked to [maziz.me](https://maziz.me).

Google allowlist is `engrahmedrehan@gmail.com` only (`auth.ts` signIn callback). After login, `/` shows the API gate (base URL, completions URL, Bearer key) then the chat shell. Completions are proxied through `POST /api/chat`.

## Before any UI

1. Read `design-system/mak-chat/MASTER.md`
2. Use `assets/design-tokens.css` + `assets/brand.css`
3. Check `preview/index.html` if a component already exists in the style guide

Page-specific overrides (when they exist) live in `design-system/mak-chat/pages/`.
