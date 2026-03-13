# The Shared Bridge — Product Spec

**Tagline:** Words softened before they land.

---

## 1. Overview

The Shared Bridge is a space where **either party can enter alone** and:

- Have a **conversational** (倾诉式) exchange with AI about their worries and discomfort — not a form, but back-and-forth dialogue.
- When ready, compose **what they want to say to the other person**, optionally soften it with AI, and leave it on the bridge.
- See **what the other person left for them** in a dedicated “Message from them” area.

AI is used **only** here (not in The Private Inkwell). It never reveals one side’s words to the other.

---

## 2. Entry & Bridge

- **Create a bridge** → get a 6-character code to share. You are “side A”.
- **Join with a code** → enter their code. You are “side B”.
- Same code = same bridge. Each side’s “message for the other” is stored under that bridge (e.g. in localStorage or later backend). Refreshing or leaving and re-joining preserves the bridge.

---

## 3. Logic (where Gemini is used)

| Part | What happens | Gemini? |
|------|----------------|--------|
| **Message from them** | Read-only. Shows the other person’s saved message. Refresh to re-fetch. | No |
| **Talk with AI (Phase 1)** | User sends messages in a chat; AI replies with psychological lens, summary, and gentle softening. Multi-turn, 倾诉式. | Yes — `generateContent` with chat history + system instruction |
| **What you want to say to them (Phase 2)** | User writes a draft. “Soften with AI” → Gemini rewrites it to land more gently; user can edit and “Leave this message for them”. | Yes — single call to soften the draft |
| **Leave / Update message for them** | Saves the current draft to this bridge (so the other person sees it in “Message from them”). | No |

---

## 4. Phase 1: Talk with AI (倾诉式)

- **UX:** One conversation thread. User types in an input at the bottom and sends; AI replies above. No big “Step 1” form or single “Get clarity” button. User can send many messages (“and also…”, “what I mean is…”); AI responds each time with support, reflection, and optional summary/softening.
- **AI role (system prompt):** Supportive listener. Use a psychological perspective. Summarize and clarify when helpful. Soften harsh self-talk. Keep tone warm and non-judgmental. Do not give unsolicited advice; focus on understanding and reflection.
- **Data:** Conversation is private (only this user and AI). Not sent to the other person. Can be kept in React state for the session (or optionally persisted per bridge).

---

## 5. Phase 2: Message to the other person

- When the user feels ready, they write **what they want to say to them** (can be inspired by the conversation).
- **Soften with AI:** Send the draft to Gemini; get back a gentler version. User can use it as-is or edit again.
- **Leave this message for them:** Save the current text to the bridge. The other person sees it in “Message from them”.

---

## 6. Privacy

- Phase 1: Only current user + AI. No leak.
- Phase 2: If we later add “AI knows the other’s themes”, we only feed **summaries** to the model and never show the other’s raw words to the user.

---

## 7. Tech: Gemini integration

- **API key:** Set `VITE_GEMINI_API_KEY` in `.env.local` (see `.env.example`). For production, use a backend proxy so the key is not in the client.
- **Phase 1 (chat):** `POST` to Gemini `generateContent` with:
  - `contents`: array of `{ role: 'user'|'model', parts: [{ text }] }` (full history + new user message).
  - `systemInstruction`: supportive listener, psychological lens, summarize/soften, 倾诉式.
- **Phase 2 (soften):** One-shot `generateContent` with the user’s draft and an instruction to rewrite it in a softer way for the recipient, preserving meaning.
