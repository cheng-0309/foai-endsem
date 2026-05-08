import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, ChevronDown, Send, Trash2, Bot, User } from 'lucide-react';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-8b-instant';
const CHAT_KEY = 'iss_dashboard_chat';
const MAX_MESSAGES = 30;

function buildSystemPrompt(issData, articles) {
  const newsContext = articles
    .slice(0, 6)
    .map(a => `- [${a.category}] ${a.title}: ${a.description}`)
    .join('\n');

  return `You are an ISS and Space News assistant. You ONLY answer questions based on the context provided below. If the information is not in the context, respond with exactly: "I don't know."

=== ISS LIVE DATA ===
Latitude: ${issData?.lat?.toFixed(4) ?? 'N/A'}°
Longitude: ${issData?.lng?.toFixed(4) ?? 'N/A'}°
Current Speed: ~${issData?.speed ?? 0} km/h
Orbital Altitude: ~408 km

=== LATEST NEWS ARTICLES ===
${newsContext || 'No articles loaded yet.'}
===
Do not make up information. If asked about anything outside this context, say "I don't know."`;
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: '6px', padding: '12px 16px', alignItems: 'center' }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
      }}>
        <Bot size={14} color="white" />
      </div>
      <div style={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border)',
        borderRadius: '12px 12px 12px 2px', padding: '10px 14px',
        display: 'flex', gap: '4px', alignItems: 'center',
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}

export default function Chatbot({ issData, articles }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CHAT_KEY) || '[]'); }
    catch { return []; }
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-MAX_MESSAGES)));
    } catch {}
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem(CHAT_KEY);
  };

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMsg = { role: 'user', content: input.trim(), ts: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const systemPrompt = buildSystemPrompt(issData, articles);
      const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));

      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: input.trim() },
          ],
          max_tokens: 512,
          temperature: 0.3,
          stream: false,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err?.error?.message || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content?.trim() || "I don't know.";
      setMessages(prev => [...prev, { role: 'assistant', content: reply, ts: Date.now() }]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ ${err.message || 'Connection error. Check your VITE_GROQ_API_KEY in .env'}`,
          ts: Date.now(),
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKey = e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(prev => !prev)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        style={{
          position: 'fixed', bottom: '1.5rem', right: '1.5rem',
          width: 56, height: 56, borderRadius: '50%', border: 'none',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 30px rgba(99,102,241,0.5)',
          zIndex: 1000,
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={isOpen ? 'close' : 'open'}
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ duration: 0.15 }}
          >
            {isOpen ? <ChevronDown size={22} color="white" /> : <MessageSquare size={22} color="white" />}
          </motion.div>
        </AnimatePresence>
        {!isOpen && messages.length > 0 && (
          <div style={{
            position: 'absolute', top: 0, right: 0, width: 18, height: 18,
            borderRadius: '50%', background: '#ef4444', color: 'white',
            fontSize: '0.6rem', fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid var(--bg-primary)',
          }}>
            {Math.min(messages.length, 9)}
          </div>
        )}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            style={{
              position: 'fixed', bottom: '5rem', right: '1.5rem',
              width: 380, height: 520,
              background: 'var(--bg-secondary)', border: '1px solid var(--border)',
              borderRadius: '20px', display: 'flex', flexDirection: 'column',
              boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
              zIndex: 999, overflow: 'hidden',
            }}
          >
            <div style={{
              padding: '1rem 1.25rem',
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bot size={18} color="white" />
                <div>
                  <p style={{ fontSize: '0.85rem', fontWeight: 700, color: 'white', lineHeight: 1.2 }}>
                    ISS AI Assistant
                  </p>
                  <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.75)' }}>
                    Powered by Groq · Llama 3
                  </p>
                </div>
              </div>
              <button
                onClick={clearChat}
                title="Clear chat"
                style={{
                  background: 'rgba(255,255,255,0.15)', border: 'none',
                  borderRadius: '8px', padding: '6px', cursor: 'pointer', color: 'white',
                }}
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
              {messages.length === 0 && (
                <div style={{ padding: '2rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Bot size={32} style={{ margin: '0 auto 0.75rem', opacity: 0.4 }} />
                  <p style={{ fontSize: '0.8rem', lineHeight: 1.6 }}>
                    Ask me about the ISS location, speed, crew, or today's news!
                  </p>
                  <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {['Where is the ISS right now?', 'How fast is the ISS moving?', 'Any science news today?'].map(q => (
                      <button
                        key={q}
                        onClick={() => { setInput(q); }}
                        style={{
                          background: 'var(--bg-card)', border: '1px solid var(--border)',
                          borderRadius: '8px', padding: '6px 10px', fontSize: '0.72rem',
                          color: 'var(--text-secondary)', cursor: 'pointer', textAlign: 'left',
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className="chat-bubble-enter"
                  style={{
                    display: 'flex', gap: '8px', padding: '6px 12px',
                    flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                    alignItems: 'flex-end',
                  }}
                >
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%', flexShrink: 0,
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #06b6d4, #0ea5e9)'
                      : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {msg.role === 'user' ? <User size={13} color="white" /> : <Bot size={13} color="white" />}
                  </div>
                  <div style={{
                    maxWidth: '75%', padding: '9px 12px', fontSize: '0.78rem', lineHeight: 1.55,
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                      : 'var(--bg-card)',
                    color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                    border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                    borderRadius: msg.role === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}

              {isTyping && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>

            <div style={{
              padding: '12px', borderTop: '1px solid var(--border)',
              display: 'flex', gap: '8px', alignItems: 'flex-end',
            }}>
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Ask about ISS or news… (Enter to send)"
                rows={1}
                style={{
                  flex: 1, border: '1px solid var(--border)', borderRadius: '10px',
                  padding: '9px 12px', background: 'var(--bg-card)', color: 'var(--text-primary)',
                  fontSize: '0.8rem', outline: 'none', resize: 'none',
                  lineHeight: 1.5, maxHeight: '80px', overflowY: 'auto',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isTyping}
                style={{
                  width: 38, height: 38, borderRadius: '10px', border: 'none',
                  background: input.trim() && !isTyping
                    ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                    : 'var(--border)',
                  color: 'white', cursor: input.trim() && !isTyping ? 'pointer' : 'default',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all 0.2s', flexShrink: 0,
                }}
              >
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
