# Chat portal — page override

Route: `/` after Google allowlist. Host: chat.maziz.me.

- Sidebar 272px, glass elevated, New chat = secondary teal pill
- Empty state: Syne “What can I help with?”, composer centered-bottom
- User bubble: `.msg-user`. Assistant: `.msg-assistant.msg-direct`
- Send = gold pill. Stop replaces send while streaming
- API setup is a full-screen gate, not a nested modal, using `.card-bracket.is-featured`
