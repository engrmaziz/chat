# MAK Chat · chat.maziz.me

ChatGPT-style portal in the maziz.me visual system. Google sign-in is allowlisted to **one** account. After that, the operator pastes an OpenAI-compatible endpoint and Bearer key.

## Auth

Only `engrahmedrehan@gmail.com` can sign in with Google. Every other Google account is refused in the Auth.js `signIn` callback. There is no password path and no guest mode.

## After Google

1. **Base URL** — default `https://api.maziz.me`
2. **Completions URL** — default `https://api.maziz.me/v1/chat/completions`
3. **API key** — sent as `Authorization: Bearer <key>`

The key is stored in `localStorage` on this browser only. The Next.js `/api/chat` route requires a valid Google session, then forwards the stream to the completions URL.

## Local run

```bash
cp .env.example .env.local
# fill AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
npm install
npm run dev
```

Google Cloud OAuth client:

- Authorized JavaScript origins: `http://localhost:3000`, `https://chat.maziz.me`
- Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`, `https://chat.maziz.me/api/auth/callback/google`

`AUTH_SECRET` can be any long random string. Generate with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Brand

See `design-system/mak-chat/MASTER.md`. Chat UI structure adapted from [Agent Chat on 21st.dev](https://21st.dev) (serafimcloud), restyled to MAK tokens.
