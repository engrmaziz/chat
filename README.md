# MAK Chat

**Production host:** [chat.maziz.me](https://chat.maziz.me)  
**Repository:** [github.com/engrmaziz/chat](https://github.com/engrmaziz/chat)  
**Upstream API:** `https://api.maziz.me/v1/chat/completions`

Private ChatGPT-style operator console for Musharraf Aziz / MAK. Visual system is locked to [maziz.me](https://maziz.me). Access is Google OAuth with a **single-email allowlist**. Completions are proxied to an OpenAI-compatible endpoint with `Authorization: Bearer <API_KEY>`.

There is no public signup, no password path, and no guest mode.

---

## Contents

- [What this is](#what-this-is)
- [Architecture](#architecture)
- [Security model](#security-model)
- [Operator flow](#operator-flow)
- [Stack](#stack)
- [Repository layout](#repository-layout)
- [Environment](#environment)
- [Local development](#local-development)
- [Google OAuth](#google-oauth)
- [Production deploy](#production-deploy)
- [HTTP API](#http-api)
- [Data handling](#data-handling)
- [Brand system](#brand-system)
- [Operations](#operations)
- [Threat notes](#threat-notes)

---

## What this is

MAK Chat is a thin, authenticated UI in front of an OpenAI-compatible chat completions service.

| Layer | Responsibility |
|---|---|
| Google identity | Prove the operator is the allowlisted Gmail account |
| Browser vault | Hold base URL, completions URL, and API key (`localStorage`) |
| Next.js proxy | Require a live session, validate the upstream URL, forward the Bearer token, stream tokens back |
| Upstream (`api.maziz.me`) | Model inference |

The portal does **not** store API keys, conversation history, or model output on the server. Threads live in the operator’s browser. Keys never land in the Git repo (`.env.local` and `localStorage` only).

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Chat UI]
    LS[(localStorage<br/>API config + threads)]
  end

  subgraph "chat.maziz.me"
    MW[Auth middleware]
    AUTH["/api/auth/*"]
    CHAT["POST /api/chat"]
  end

  Google[Google OAuth]
  API["api.maziz.me<br/>/v1/chat/completions"]

  UI -->|unauthenticated| MW
  MW --> AUTH
  AUTH --> Google
  Google -->|only allowlisted email| AUTH
  UI -->|Bearer API_KEY + messages| CHAT
  CHAT -->|session check + URL sanitize| API
  API -->|SSE stream| CHAT
  CHAT --> UI
  UI --- LS
```

**Default endpoints**

| Field | Default |
|---|---|
| Base URL | `https://api.maziz.me` |
| Completions URL | `https://api.maziz.me/v1/chat/completions` |
| Model | `qwen3-coder` |

The operator can change base URL and completions URL after login. Changing the base URL rewrites the completions path to `{base}/v1/chat/completions` unless the completions field is edited independently.

---

## Security model

### Identity

- Provider: Google (Auth.js / NextAuth v5).
- Allowlist: `ALLOWED_EMAIL` (default `engrahmedrehan@gmail.com`).
- Enforcement: `auth.ts` `signIn` callback returns `false` for any other email. Middleware blocks every page except `/login` and `/api/auth/*` without a session. `POST /api/chat` re-checks the session email and returns `403` if it is not the allowlisted address.
- Failed logins land on `/login?error=AccessDenied`.

### Transport to the model

1. Browser sends `Authorization: Bearer <key>` to **this** origin (`/api/chat`), never directly to a third-party origin from an unauthenticated context.
2. The proxy refuses the request without a valid Google session.
3. Completions URL is parsed and sanitized (`lib/completions-url.ts`):
   - HTTPS required in production.
   - Private IPv4 ranges, link-local, and loopback hosts are rejected in production (SSRF control).
   - `http://localhost` is permitted only when `NODE_ENV !== "production"`.
4. The proxy forwards the Bearer header as-is. It does not log the key.

### What is not in scope

- Multi-tenant IAM, RBAC, or org SSO.
- Server-side key vault / KMS.
- Durable conversation store.
- Rate limiting at this edge (upstream must enforce its own quotas).

Treat this as a **single-operator console**, not a customer-facing SaaS.

---

## Operator flow

1. Open `https://chat.maziz.me` (or `http://localhost:3000`).
2. Sign in with Google. Only the allowlisted account proceeds.
3. Endpoint gate:
   - Base URL
   - Completions URL
   - API key (password field; stored locally)
4. ChatGPT-style shell: sidebar threads, streaming assistant, gold Send control.
5. **API** in the sidebar re-opens the endpoint gate. **Sign out** ends the Google session.

---

## Stack

| Piece | Version / choice |
|---|---|
| Runtime | Node.js (Next.js App Router, `nodejs` for `/api/chat`) |
| Framework | Next.js 15 (Turbopack in `dev`) |
| UI | React 19 |
| Auth | `next-auth` 5 (Auth.js) + Google provider |
| Styling | Tailwind CSS 4 + MAK tokens (`assets/design-tokens.css`, `assets/brand.css`) |
| Types | TypeScript 5 (strict) |

---

## Repository layout

```
app/
  layout.tsx                 # metadata, favicons, OG, theme-color
  page.tsx                   # authenticated chat shell
  login/page.tsx             # Google gate
  api/auth/[...nextauth]/    # Auth.js handlers
  api/chat/route.ts          # session + stream proxy
auth.ts                      # Google provider + email allowlist
middleware.ts                # route protection
lib/
  constants.ts               # allowlist, default URLs, storage keys
  completions-url.ts         # SSRF-safe URL checks
  api-config.ts              # localStorage endpoint vault
  threads.ts                 # localStorage conversation store
components/                  # login, API setup, chat shell
assets/                      # design tokens, logos
public/                      # favicon set (same as maziz.me)
design-system/mak-chat/      # MASTER brand rules
docs/brand-guidelines.md
preview/index.html           # static brand style guide
```

---

## Environment

Copy `.env.example` to `.env.local` (never commit secrets).

| Variable | Required | Purpose |
|---|---|---|
| `AUTH_SECRET` | yes | Auth.js session signing key. Long random string. |
| `AUTH_URL` | local only | Canonical origin. `http://localhost:3000` on your machine. **On Vercel leave this unset**, or set `https://chat.maziz.me`. Copying localhost into Vercel makes Google send the browser to `localhost:3000`. |
| `GOOGLE_CLIENT_ID` | yes | OAuth 2.0 Web client ID |
| `GOOGLE_CLIENT_SECRET` | yes | OAuth 2.0 Web client secret |
| `ALLOWED_EMAIL` | no | Defaults to `engrahmedrehan@gmail.com` |

Generate `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

`.gitignore` excludes `.env`, `.env.local`, `.env*.local`, `node_modules`, and `.next`.

---

## Local development

**Requirements:** Node.js 20+, npm 10+.

```bash
git clone https://github.com/engrmaziz/chat.git
cd chat
cp .env.example .env.local
# fill AUTH_SECRET, AUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
npm install
npm run dev
```

App: [http://localhost:3000](http://localhost:3000)

| Script | Command |
|---|---|
| Dev (Turbopack) | `npm run dev` |
| Production build | `npm run build` |
| Serve build | `npm start` |

Static brand preview (no auth): open `preview/index.html`.

---

## Google OAuth

Create credentials in [Google Cloud Console](https://console.cloud.google.com/):

1. **APIs & Services → OAuth consent screen**
   - User type: External
   - Add `engrahmedrehan@gmail.com` as a **test user** while the app is in Testing
2. **Credentials → Create credentials → OAuth client ID**
   - Type: **Web application**

**Authorized JavaScript origins**

- `http://localhost:3000`
- `https://chat.maziz.me`

**Authorized redirect URIs**

- `http://localhost:3000/api/auth/callback/google`
- `https://chat.maziz.me/api/auth/callback/google`

Until the consent screen is published, Google only issues tokens to listed test users. Combined with the app allowlist, that is two independent gates on the same email.

Restart `npm run dev` after changing `.env.local`.

---

## Production deploy

Intended host: **chat.maziz.me** (DNS CNAME / A to the Next.js host, typically Vercel).

1. Import `engrmaziz/chat`.
2. Set production env: `AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ALLOWED_EMAIL`.
3. **Do not set `AUTH_URL=http://localhost:3000` on Vercel.** Omit `AUTH_URL` (Auth.js detects Vercel) or set `AUTH_URL=https://chat.maziz.me`. Then **Redeploy**.
4. Confirm Google redirect URI includes `https://chat.maziz.me/api/auth/callback/google`.
5. TLS is required. Completions URLs that are not HTTPS are rejected at the proxy.
6. Point `chat.maziz.me` at the deployment. Do not expose preview URLs as the Auth.js canonical origin unless they are also listed in Google OAuth.

**Favicons / OG** match maziz.me: `favicon.ico`, `icon.png`, `icon-192.png`, `icon-512.png`, `icon-light.png`, `icon-dark.png`, `apple-touch-icon.png`, `/images/og.webp`. Theme color is `#F3F6FB` (light) / `#06090F` (dark).

---

## HTTP API

### `GET|POST /api/auth/*`

Auth.js routes. Do not call these except through the login form.

### `POST /api/chat`

Requires a valid Google session for the allowlisted email.

**Headers**

```
Authorization: Bearer <API_KEY>
Content-Type: application/json
```

**Body**

```json
{
  "model": "qwen3-coder",
  "stream": true,
  "completionsUrl": "https://api.maziz.me/v1/chat/completions",
  "messages": [
    { "role": "user", "content": "Status of retrieval." }
  ]
}
```

**Upstream request** (built by the proxy)

```http
POST https://api.maziz.me/v1/chat/completions
Authorization: Bearer <API_KEY>
Content-Type: application/json
Accept: text/event-stream

{
  "model": "qwen3-coder",
  "stream": true,
  "messages": [{ "role": "user", "content": "Status of retrieval." }]
}
```

**Responses**

| Status | Meaning |
|---|---|
| 200 | SSE (`text/event-stream`) or JSON if `stream: false` |
| 400 | Invalid JSON, missing `messages`, or illegal completions URL |
| 401 | No session, or missing Bearer key |
| 403 | Session email is not allowlisted |
| 4xx/5xx | Passed through from upstream |

---

## Data handling

| Data | Where | Lifetime |
|---|---|---|
| Google session cookie | HttpOnly, Auth.js | Until sign-out / expiry |
| API key, base URL, completions URL | `localStorage` key `mak.chat.endpoint` | Until the operator clears it |
| Threads / messages | `localStorage` key `mak.chat.threads` | Until the operator deletes them |
| Model traffic | Memory on the proxy; streamed; not persisted | Request scoped |

Clearing site data in the browser wipes keys and history. Signing out does **not** wipe `localStorage`.

---

## Brand system

Source of truth: `design-system/mak-chat/MASTER.md`. Human guide: `docs/brand-guidelines.md`. Cursor rule: `.cursor/rules/maziz-brand.mdc`.

| Token | Dark (default) | Light |
|---|---|---|
| Canvas | `#06090F` | `#F3F6FB` |
| Accent | `#2EE6D6` | `#0E8F86` |
| CTA gold | `#E8B86D` | `#B8860B` |
| Display | Syne | Syne |
| Body | Inter | Inter |
| HUD / chips | JetBrains Mono | JetBrains Mono |

Gold is the single primary action (Send, Continue with Google). Teal is status, links, and secondary controls. Chat chrome is adapted from [Agent Chat (21st.dev / serafimcloud)](https://21st.dev), restyled to MAK tokens — not the original visual skin.

---

## Operations

| Symptom | Check |
|---|---|
| Production redirects to `localhost:3000` | Vercel `AUTH_URL` is still `http://localhost:3000`. Delete it or set `https://chat.maziz.me`, then Redeploy. |
| Login loops to `/login` | Production `AUTH_URL` (if set) must be `https://chat.maziz.me`, not localhost |
| `AccessDenied` | Account is not `ALLOWED_EMAIL`, or it is not a Google test user |
| `Configuration` on login | Missing/invalid `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `AUTH_SECRET` |
| Redirect URI mismatch | Google client is missing `/api/auth/callback/google` for this host |
| Completions URL rejected | Must be HTTPS in production; no RFC1918 / loopback hosts |
| Empty assistant reply | Upstream returned no `delta.content`; inspect network on `/api/chat` |
| Stale favicon | Hard-refresh; icons are the maziz.me set in `public/` |

Health of **this** app is “process up + Auth.js can mint a session.” Model health is `api.maziz.me`.

---

## Threat notes

- **Stolen Google session:** an attacker with the allowlisted Google account can open the UI; they still need the API key from that browser’s `localStorage`, or a key they already hold.
- **XSS:** a script on this origin could read `localStorage` keys. Keep dependencies minimal; do not inject untrusted HTML into the message pane.
- **SSRF:** production blocks private hosts; do not relax `sanitizeCompletionsUrl` without an allowlist of hostnames (prefer `api.maziz.me` only if the product hardens further).
- **Key in transit:** TLS to `chat.maziz.me` and to `api.maziz.me` is mandatory. The Bearer token is visible to the operator in DevTools by design (they typed it).

Report issues in this repository. Do not file secrets in issues.
