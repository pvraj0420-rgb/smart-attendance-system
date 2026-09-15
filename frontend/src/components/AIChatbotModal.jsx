import React, { useState, useRef, useEffect, useContext } from 'react';
import { Bot, Send, X, Sparkles, User, RefreshCw, MessageSquare } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { sendAIChatQuery } from '../services/admin/adminService';

const AIChatbotModal = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'ai',
      text: `Hello ${user?.name || 'there'}! 👋 I am your Smart HRM AI Assistant. How can I help you today? You can ask about attendance metrics, leave balances, upcoming holidays, late arrival trends, or HR policies.`,
      time: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    const queryText = input;
    setInput('');
    setLoading(true);

    try {
      const res = await sendAIChatQuery(queryText);
      const aiReply = res?.data?.reply || 'I processed your request. Let me know if you need more assistance!';

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: aiReply,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        text: 'Sorry, I encountered an issue retrieving data. Please ensure the backend server is running.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = [
    "How many leaves do I have?",
    "Show today's absent employees",
    "When is the next holiday?",
    "Show late arrivals this week"
  ];

  return (
    <div className="ai-modal-backdrop" onClick={onClose}>
      <div className="ai-chat-drawer" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="ai-drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="ai-bot-avatar">
              <Bot size={22} color="#ffffff" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0 }}>Smart HRM AI Assistant</h3>
              <span style={{ fontSize: '0.75rem', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981' }}></span> Online & Ready
              </span>
            </div>
          </div>
          <button className="btn-icon-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Quick Suggestion Chips */}
        <div className="ai-quick-chips">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              className="quick-chip-btn"
              onClick={() => {
                setInput(p);
              }}
            >
              <Sparkles size={12} /> {p}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="ai-messages-container">
          {messages.map((m) => (
            <div key={m.id} className={`chat-bubble-row ${m.sender === 'user' ? 'user-side' : 'ai-side'}`}>
              {m.sender === 'ai' && (
                <div className="bubble-avatar-ai">
                  <Bot size={15} />
                </div>
              )}
              <div className={`chat-bubble ${m.sender === 'user' ? 'bubble-user' : 'bubble-ai'}`}>
                <div style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
                <div className="bubble-time">{m.time}</div>
              </div>
              {m.sender === 'user' && (
                <div className="bubble-avatar-user">
                  <User size={15} />
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="chat-bubble-row ai-side">
              <div className="bubble-avatar-ai">
                <Bot size={15} />
              </div>
              <div className="bubble-ai typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Footer */}
        <form className="ai-drawer-footer" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Ask anything about attendance, leaves, payroll..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={!input.trim() || loading} className="btn-ai-send">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIChatbotModal;
