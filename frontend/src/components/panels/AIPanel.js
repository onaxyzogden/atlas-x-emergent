import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Loader2, Sparkles } from 'lucide-react';
import { api } from '../../lib/api';

const QUICK_PROMPTS = [
  "What water systems would work best for this land?",
  "Suggest an optimal zone layout for our vision",
  "What livestock species would suit this property?",
  "How do I phase this development over 5 years?",
  "What are the highest-leverage interventions for Year 1?",
  "Explain the keyline water design principle",
];

export default function AIPanel({ project }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => `session-${project?.id}-${Date.now()}`);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(text) {
    if (!text.trim() || loading) return;
    const userMsg = { id: Date.now(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.ai.chat({ session_id: sessionId, project_id: project.id, message: text });
      setMessages(prev => [...prev, { id: res.id, role: 'assistant', content: res.content }]);
    } catch (e) {
      setMessages(prev => [...prev, { id: Date.now(), role: 'assistant', content: 'Connection error. Please try again.' }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full" style={{ height: 'calc(100vh - 48px)' }}>
      {/* Header */}
      <div className="px-5 py-4 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(75,127,129,0.15)', border: '1px solid rgba(75,127,129,0.3)' }}>
            <Bot size={14} strokeWidth={1.5} style={{ color: '#4B7F81' }} />
          </div>
          <div>
            <h2 className="font-cinzel text-xs tracking-widest" style={{ color: 'var(--accent-gold)', letterSpacing: '0.15em' }}>ATLAS AI</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Claude Sonnet · Land Design Intelligence</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <div className="w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center" style={{ background: 'rgba(75,127,129,0.1)', border: '1px solid rgba(75,127,129,0.2)' }}>
              <Sparkles size={20} strokeWidth={1.5} style={{ color: '#4B7F81' }} />
            </div>
            <p className="text-sm mb-1" style={{ fontFamily: 'Cormorant Garamond, serif', color: 'var(--text)', fontSize: '15px' }}>Your Land Design Companion</p>
            <p className="text-xs leading-relaxed mb-5" style={{ color: 'var(--text-muted)' }}>
              Ask about water systems, zone placement, livestock, phasing, economics, or any aspect of your land.
            </p>
            <div className="space-y-1.5">
              {QUICK_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  data-testid={`quick-prompt-${i}`}
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs transition-all"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(201,166,107,0.3)'; e.currentTarget.style.color = 'var(--text)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
            {msg.role === 'assistant' && (
              <div className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mr-2 mt-0.5" style={{ background: 'rgba(75,127,129,0.2)', border: '1px solid rgba(75,127,129,0.3)' }}>
                <Bot size={11} strokeWidth={1.5} style={{ color: '#4B7F81' }} />
              </div>
            )}
            <div
              className="max-w-[85%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
              style={{
                background: msg.role === 'user' ? 'rgba(201,166,107,0.15)' : 'rgba(255,255,255,0.04)',
                border: msg.role === 'user' ? '1px solid rgba(201,166,107,0.25)' : '1px solid var(--border)',
                color: 'var(--text-secondary)',
                fontFamily: msg.role === 'assistant' ? 'Cormorant Garamond, serif' : 'Manrope, sans-serif',
                fontSize: msg.role === 'assistant' ? '14px' : '13px',
                whiteSpace: 'pre-wrap',
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(75,127,129,0.2)' }}>
              <Bot size={11} strokeWidth={1.5} style={{ color: '#4B7F81' }} />
            </div>
            <div className="flex gap-1 px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)' }}>
              {[0, 1, 2].map(i => (
                <div key={i} className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ background: 'var(--text-muted)', animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-4 py-3 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex gap-2">
          <textarea
            data-testid="ai-chat-input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
            placeholder="Ask about your land..."
            rows={2}
            className="flex-1 rounded-xl px-3.5 py-2.5 text-xs resize-none outline-none"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text)', lineHeight: '1.5' }}
          />
          <button
            data-testid="ai-send-btn"
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center self-end transition-all"
            style={{
              background: input.trim() && !loading ? 'var(--accent-gold)' : 'rgba(255,255,255,0.05)',
              color: input.trim() && !loading ? '#1C1B1A' : 'var(--text-muted)',
            }}
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} strokeWidth={1.5} />}
          </button>
        </div>
        <p className="text-xs mt-1.5" style={{ color: 'var(--text-muted)' }}>Enter to send · Shift+Enter for newline</p>
      </div>
    </div>
  );
}
