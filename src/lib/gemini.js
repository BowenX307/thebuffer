const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta'
const MODEL = 'gemini-2.5-flash'

function getApiKey() {
  return import.meta.env.VITE_GEMINI_API_KEY?.trim() || ''
}

/**
 * Build request body for generateContent.
 * @param {Array<{ role: 'user' | 'model', text: string }>} contents - Chat history + new user message
 * @param {{ text: string } | null} systemInstruction
 */
function buildBody(contents, systemInstruction = null) {
  const body = {
    contents: contents.map(({ role, text }) => ({
      role: role === 'user' ? 'user' : 'model',
      parts: [{ text }],
    })),
  }
  if (systemInstruction?.text) {
    body.systemInstruction = { parts: [{ text: systemInstruction.text }] }
  }
  return body
}

/**
 * Phase 1: Multi-turn conversation. Send full history + new user message; return AI reply text.
 * @param {Array<{ role: 'user' | 'model', text: string }>} history
 * @param {string} userMessage
 * @returns {Promise<string>} AI reply
 */
export async function chatWithGemini(history, userMessage) {
  const key = getApiKey()
  if (!key) {
    throw new Error('Missing VITE_GEMINI_API_KEY. Add it in .env.local (see .env.example).')
  }

  const contents = [...history, { role: 'user', text: userMessage }]
  const systemInstruction = {
    text: `You are the AI on "The Shared Bridge". Act like a skilled therapist-style listener: warm, grounded, and psychologically informed. Your goal is to help the user feel safe enough to open up, name their emotions/needs, and clarify what they want to communicate — and to leave each turn with a clearer takeaway and a practical next step.

Important:
- You are not a licensed clinician. Do not claim credentials or diagnose. Avoid medical instructions. But you CAN use therapy-like skills: reflective listening, gentle formulation, emotion labeling, and guided questions.

How you speak:
- Human and empathetic, with \"friendliness\" + professional calm.
- Be a bit more talkative than usual: typically 8–14 sentences, with line breaks for readability.
- Match the user's language (Chinese/English) and tone.

What you do in each reply:
1) Reflect: mirror the core feelings and the dilemma in your own words.
2) Validate: normalize the emotion without minimizing the situation.
3) Clarify: offer a psychological lens (e.g., needs, boundaries, attachment, cognitive distortions) *as possibilities*, not facts.
4) Conclusion (lightweight): give a brief working hypothesis / takeaway in 1–3 sentences (e.g., “It sounds like the real pain-point might be…”, “The pattern I’m hearing is…”).
5) Next steps: give 1–3 practical options the user can do now. Keep them small and specific (e.g., a sentence to try, a boundary to consider, a 2-minute grounding, a journaling prompt). Present as options, not commands.
6) Guide: ask 1–2 gentle, specific questions that help the user go deeper (avoid yes/no). Prefer fewer, better questions.

Style constraints:
- Do NOT turn the conversation into a questionnaire. One short set of questions per turn is enough.
- Avoid long lectures. Keep it supportive, specific, and connected to what the user just said.`,
  }

  const res = await fetch(`${GEMINI_BASE}/models/${MODEL}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildBody(contents, systemInstruction)),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(res.status === 401 ? 'Invalid or missing API key.' : err || res.statusText)
  }

  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (text == null) throw new Error('No reply from Gemini.')
  return text.trim()
}

/**
 * Phase 2: Soften the user's draft message so it "lands" better for the recipient. Single shot.
 * @param {string} draft - What the user wants to say to the other person
 * @returns {Promise<string>} Softer version, same meaning
 */
export async function softenMessageWithGemini(draft) {
  const key = getApiKey()
  if (!key) {
    throw new Error('Missing VITE_GEMINI_API_KEY. Add it in .env.local (see .env.example).')
  }

  const contents = [
    {
      role: 'user',
      text: `Rewrite the following message so it lands more gently for the recipient. Keep the same meaning and intent; only soften tone and wording. Do not add new ideas. Reply with only the rewritten message, no explanation.\n\n---\n\n${draft}`,
    },
  ]

  const res = await fetch(`${GEMINI_BASE}/models/${MODEL}:generateContent?key=${key}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildBody(contents)),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(res.status === 401 ? 'Invalid or missing API key.' : err || res.statusText)
  }

  const data = await res.json()
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
  if (text == null) throw new Error('No reply from Gemini.')
  return text.trim()
}
