import { useState, useEffect, useRef } from 'react'
import { chatWithGemini, softenMessageWithGemini } from '../lib/gemini'

const BRIDGE_STORAGE_KEY = 'bridge_current'
const MESSAGE_PREFIX = 'bridge_msg_'

const generateCode = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

const getMySlotKey = (bridgeId, role) => `${MESSAGE_PREFIX}${bridgeId}_from${role}`
const getTheirSlotKey = (bridgeId, role) => `${MESSAGE_PREFIX}${bridgeId}_from${role === 'A' ? 'B' : 'A'}`

const loadMessage = (bridgeId, role, slot) => {
  try {
    const key = slot === 'mine' ? getMySlotKey(bridgeId, role) : getTheirSlotKey(bridgeId, role)
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

const saveMessage = (bridgeId, role, text) => {
  try {
    localStorage.setItem(getMySlotKey(bridgeId, role), text)
  } catch {}
}

const OPENING_FROM_AI =
  "We can take this slowly. Tell me what's been sitting heavy in your chest lately — even if it's messy or hard to explain.\n\nWhat happened, and what part of it hurts the most right now? I'll stay with you and help you sort it out. No one else will see this."

const Bridge = ({ navigate }) => {
  const [bridgeId, setBridgeId] = useState(null)
  const [role, setRole] = useState(null)
  const [joinInput, setJoinInput] = useState('')
  const [messageFromThem, setMessageFromThem] = useState('')
  const [messageToThem, setMessageToThem] = useState('')
  const [leftForThem, setLeftForThem] = useState(false)
  const [showFromThem, setShowFromThem] = useState(false)
  const [showToThem, setShowToThem] = useState(false)

  // Conversational Phase 1
  const [chatMessages, setChatMessages] = useState(() => [
    { role: 'model', text: OPENING_FROM_AI },
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatError, setChatError] = useState(null)
  const chatEndRef = useRef(null)

  // Phase 2: soften
  const [softenedVersion, setSoftenedVersion] = useState('')
  const [softenLoading, setSoftenLoading] = useState(false)
  const [softenError, setSoftenError] = useState(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, chatLoading])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BRIDGE_STORAGE_KEY)
      if (raw) {
        const { id, role: r } = JSON.parse(raw)
        if (id && (r === 'A' || r === 'B')) {
          setBridgeId(id)
          setRole(r)
          setMessageToThem(loadMessage(id, r, 'mine'))
          setMessageFromThem(loadMessage(id, r, 'theirs'))
        }
      }
    } catch {}
  }, [])

  useEffect(() => {
    if (!bridgeId || !role) return
    const theirMsg = loadMessage(bridgeId, role, 'theirs')
    setMessageFromThem(theirMsg)
    if (theirMsg) setShowFromThem(true)
    setMessageToThem((prev) => (prev === '' ? loadMessage(bridgeId, role, 'mine') : prev))
  }, [bridgeId, role])

  const handleCreateBridge = () => {
    const id = generateCode()
    setBridgeId(id)
    setRole('A')
    const theirMsg = loadMessage(id, 'A', 'theirs')
    setMessageFromThem(theirMsg)
    setShowFromThem(!!theirMsg)
    setMessageToThem('')
    try {
      localStorage.setItem(BRIDGE_STORAGE_KEY, JSON.stringify({ id, role: 'A' }))
    } catch {}
  }

  const handleJoinBridge = () => {
    const id = joinInput.trim().toUpperCase().replace(/\s/g, '')
    if (!id || id.length < 4) return
    setBridgeId(id)
    setRole('B')
    const theirMsg = loadMessage(id, 'B', 'theirs')
    setMessageFromThem(theirMsg)
    setShowFromThem(!!theirMsg)
    setMessageToThem(loadMessage(id, 'B', 'mine'))
    setJoinInput('')
    try {
      localStorage.setItem(BRIDGE_STORAGE_KEY, JSON.stringify({ id, role: 'B' }))
    } catch {}
  }

  const handleLeaveBridge = () => {
    setBridgeId(null)
    setRole(null)
    setMessageFromThem('')
    setMessageToThem('')
    setJoinInput('')
    setLeftForThem(false)
    setShowFromThem(false)
    setShowToThem(false)
    setChatMessages([{ role: 'model', text: OPENING_FROM_AI }])
    setChatError(null)
    setSoftenedVersion('')
    setSoftenError(null)
    try {
      localStorage.removeItem(BRIDGE_STORAGE_KEY)
    } catch {}
  }

  const handleSendChat = async () => {
    const text = chatInput.trim()
    if (!text || chatLoading) return
    setChatInput('')
    setChatError(null)
    const newUser = { role: 'user', text }
    setChatMessages((prev) => [...prev, newUser])
    setChatLoading(true)
    try {
      const history = chatMessages.map((m) => ({ role: m.role, text: m.text }))
      const reply = await chatWithGemini(history, text)
      setChatMessages((prev) => [...prev, { role: 'model', text: reply }])
    } catch (e) {
      setChatError(e.message || 'Something went wrong.')
    } finally {
      setChatLoading(false)
    }
  }

  const handleSoftenMessage = async () => {
    const draft = messageToThem.trim()
    if (!draft || softenLoading) return
    setSoftenError(null)
    setSoftenLoading(true)
    try {
      const softer = await softenMessageWithGemini(draft)
      setSoftenedVersion(softer)
    } catch (e) {
      setSoftenError(e.message || 'Something went wrong.')
    } finally {
      setSoftenLoading(false)
    }
  }

  const handleUseSoften = () => {
    if (softenedVersion) setMessageToThem(softenedVersion)
  }

  const handleLeaveMessageForThem = () => {
    if (!bridgeId || !role || !messageToThem.trim()) return
    saveMessage(bridgeId, role, messageToThem.trim())
    setLeftForThem(true)
  }

  const refreshMessageFromThem = () => {
    if (!bridgeId || !role) return
    const theirMsg = loadMessage(bridgeId, role, 'theirs')
    setMessageFromThem(theirMsg)
    if (theirMsg) setShowFromThem(true)
  }

  const hasApiKey = !!import.meta.env.VITE_GEMINI_API_KEY?.trim()

  // —— Entry: no bridge yet ——
  if (!bridgeId || !role) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 py-12 bg-paper">
        <button
          onClick={() => navigate('home')}
          className="absolute top-6 left-6 text-ink-muted text-sm hover:text-ink-soft transition-colors"
        >
          ← Back
        </button>

        <div className="w-full max-w-md text-center">
          <span className="text-3xl opacity-70" aria-hidden>〜</span>
          <h1 className="font-serif text-4xl font-semibold text-ink-soft mt-2 mb-2">
            The Shared Bridge
          </h1>
          <p className="font-sans text-sm text-ink-muted italic font-light mb-10">
            Words softened before they land.
          </p>

          <div className="paper-surface no-overlay border border-paper-shadow/40 px-6 py-6 mb-6">
            <h2 className="font-serif text-lg text-ink-soft font-semibold mb-2">
              Create a bridge
            </h2>
            <p className="font-sans text-sm text-ink-muted mb-4">
              Get a code to share with the other person. They'll use it to join the same bridge.
            </p>
            <button
              onClick={handleCreateBridge}
              className="w-full font-sans text-sm px-6 py-3 rounded-paper border border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow hover:shadow-paper transition-all"
            >
              Create bridge
            </button>
          </div>

          <div className="paper-surface no-overlay border border-paper-shadow/40 px-6 py-6">
            <h2 className="font-serif text-lg text-ink-soft font-semibold mb-2">
              Join with a code
            </h2>
            <p className="font-sans text-sm text-ink-muted mb-4">
              Enter the code they shared with you.
            </p>
            <input
              type="text"
              value={joinInput}
              onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
              placeholder="e.g. ABC123"
              maxLength={8}
              className="w-full font-sans text-sm text-ink-soft placeholder:text-ink-muted/40 bg-transparent border border-paper-shadow/40 rounded-paper px-4 py-3 mb-4 tracking-widest text-center focus:border-paper-shadow/70 outline-none"
            />
            <button
              onClick={handleJoinBridge}
              disabled={!joinInput.trim()}
              className={`
                w-full font-sans text-sm px-6 py-3 rounded-paper border transition-all
                ${joinInput.trim() ? 'border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow hover:shadow-paper' : 'border-paper-shadow/20 text-ink-muted/30 cursor-default'}
              `}
            >
              Join bridge
            </button>
          </div>
        </div>
      </div>
    )
  }

  // —— On a bridge ——
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <header className="flex-shrink-0 px-6 py-4 border-b border-paper-shadow/20">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <button
            onClick={() => navigate('home')}
            className="text-ink-muted text-sm hover:text-ink-soft transition-colors"
          >
            ← Back
          </button>
          <p className="font-sans text-sm text-ink-muted">
            Bridge: <span className="font-medium text-ink-soft tracking-wider">{bridgeId}</span>
          </p>
          <button
            onClick={handleLeaveBridge}
            className="font-sans text-xs text-ink-muted/60 hover:text-ink-muted underline underline-offset-2"
          >
            Leave bridge
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-auto px-6 py-6 pb-8">
        <div className="max-w-2xl mx-auto space-y-8">
          {/* Message from them */}
          <div className="paper-surface no-overlay border border-paper-shadow/40 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowFromThem((v) => !v)}
              className="w-full px-6 py-5 flex items-center justify-between gap-3 text-left"
            >
              <div>
                <span className="block font-sans text-xs text-ink-muted/50 uppercase tracking-widest">
                  Message from them
                </span>
                <span className="block font-serif text-base text-ink-soft font-semibold mt-0.5">
                  What they want to say to you
                </span>
              </div>
              <span className="font-sans text-xs text-ink-muted/60">
                {showFromThem ? 'Hide' : 'Show'}
              </span>
            </button>
            {showFromThem && (
              <div className="px-6 pb-5">
                <div className="flex items-center justify-end mb-3">
                  <button
                    onClick={refreshMessageFromThem}
                    className="font-sans text-xs text-ink-muted/50 hover:text-ink-muted"
                  >
                    Refresh
                  </button>
                </div>
                {messageFromThem ? (
                  <p className="font-sans text-sm text-ink-soft leading-relaxed whitespace-pre-wrap">
                    {messageFromThem}
                  </p>
                ) : (
                  <p className="font-sans text-sm text-ink-muted/60 italic">
                    When they leave you a message, it will appear here.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Talk with AI — conversational */}
          <div className="paper-surface no-overlay border border-paper-shadow/40 overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-paper-shadow/20">
              <p className="font-sans text-xs text-ink-muted/50 uppercase tracking-widest">
                Just for you — no one else sees this
              </p>
              <h2 className="font-serif text-lg text-ink-soft font-semibold mt-0.5">
                Talk it out
              </h2>
            </div>
            <div className="flex-1 min-h-[280px] max-h-[420px] overflow-y-auto px-4 py-4 space-y-4">
              {chatMessages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`
                      max-w-[85%] rounded-paper px-4 py-2.5
                      font-sans text-sm leading-relaxed
                      ${m.role === 'user'
                        ? 'bg-paper-shadow/20 text-ink-soft'
                        : 'bg-paper-warm/60 text-ink-muted border border-paper-shadow/20'}
                    `}
                  >
                    <span className="whitespace-pre-wrap">{m.text}</span>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="rounded-paper px-4 py-2.5 bg-paper-warm/60 border border-paper-shadow/20 text-ink-muted/60 text-sm italic">
                    …
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            {chatError && (
              <p className="px-4 pb-2 font-sans text-xs text-red-600/90">{chatError}</p>
            )}
            {!hasApiKey && (
              <p className="px-4 pb-2 font-sans text-xs text-ink-muted/70">
                Add VITE_GEMINI_API_KEY in .env.local to talk with AI (see .env.example).
              </p>
            )}
            <div className="p-4 border-t border-paper-shadow/20 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendChat()}
                placeholder="Say what's on your mind…"
                disabled={chatLoading || !hasApiKey}
                className="flex-1 bg-transparent border border-paper-shadow/40 rounded-paper px-4 py-2.5 font-sans text-sm text-ink-soft placeholder:text-ink-muted/40 outline-none focus:border-paper-shadow/70 disabled:opacity-50"
              />
              <button
                onClick={handleSendChat}
                disabled={!chatInput.trim() || chatLoading || !hasApiKey}
                className="font-sans text-sm px-4 py-2.5 rounded-paper border border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow disabled:opacity-50 disabled:cursor-default transition-colors"
              >
                Send
              </button>
            </div>
          </div>

          {/* What you want to say to them */}
          <div className="paper-surface no-overlay border border-paper-shadow/40 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowToThem((v) => !v)}
              className="w-full px-6 py-6 flex items-center justify-between gap-3 text-left"
            >
              <div>
                <span className="block font-sans text-xs text-ink-muted/50 uppercase tracking-widest">
                  When you're ready
                </span>
                <span className="block font-serif text-base text-ink-soft font-semibold mt-0.5">
                  What you want to say to them
                </span>
              </div>
              <span className="font-sans text-xs text-ink-muted/60">
                {showToThem ? 'Hide' : 'Show'}
              </span>
            </button>
            {showToThem && (
              <div className="px-6 pb-6">
                <p className="font-sans text-sm text-ink-muted mb-4">
                  You can build on what you talked through above. Optionally soften the wording with AI, then leave it here for them.
                </p>
                <textarea
                  value={messageToThem}
                  onChange={(e) => setMessageToThem(e.target.value)}
                  placeholder="Write what you'd like them to hear…"
                  rows={4}
                  className="w-full bg-transparent resize-none outline-none font-sans text-sm text-ink-soft placeholder:text-ink-muted/40 leading-relaxed border border-paper-shadow/40 rounded-paper px-4 py-3 mb-4 focus:border-paper-shadow/70"
                />
                <div className="flex flex-wrap gap-3 items-center">
                  <button
                    onClick={handleSoftenMessage}
                    disabled={!messageToThem.trim() || softenLoading || !hasApiKey}
                    className={`
                      font-sans text-sm px-5 py-2.5 rounded-paper border transition-all
                      ${messageToThem.trim() && hasApiKey && !softenLoading
                        ? 'border-paper-shadow/60 text-ink-muted hover:text-ink-soft hover:border-paper-shadow cursor-pointer'
                        : 'border-paper-shadow/20 text-ink-muted/40 cursor-default'}
                    `}
                  >
                    {softenLoading ? '…' : 'Soften with AI'}
                  </button>
                  <button
                    onClick={handleLeaveMessageForThem}
                    disabled={!messageToThem.trim()}
                    className={`
                      font-sans text-sm px-5 py-2.5 rounded-paper border transition-all
                      ${messageToThem.trim()
                        ? 'border-paper-shadow/60 text-ink-soft hover:border-paper-shadow hover:shadow-paper cursor-pointer'
                        : 'border-paper-shadow/20 text-ink-muted/40 cursor-default'}
                    `}
                  >
                    {leftForThem ? 'Update message for them' : 'Leave this message for them'}
                  </button>
                </div>
                {softenError && (
                  <p className="mt-2 font-sans text-xs text-red-600/90">{softenError}</p>
                )}
                {softenedVersion && (
                  <div className="mt-4 pt-4 border-t border-paper-shadow/20">
                    <p className="font-sans text-xs text-ink-muted/50 uppercase tracking-widest mb-2">
                      Softer version
                    </p>
                    <div className="bg-paper-warm/50 rounded-paper px-4 py-3 border border-paper-shadow/20 font-sans text-sm text-ink-muted leading-relaxed whitespace-pre-wrap mb-2">
                      {softenedVersion}
                    </div>
                    <button
                      onClick={handleUseSoften}
                      className="font-sans text-xs text-ink-muted hover:text-ink-soft underline underline-offset-2"
                    >
                      Use this version
                    </button>
                  </div>
                )}
                {leftForThem && (
                  <p className="mt-3 font-sans text-xs text-ink-muted/60 italic">
                    They'll see this when they open the bridge.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Bridge
