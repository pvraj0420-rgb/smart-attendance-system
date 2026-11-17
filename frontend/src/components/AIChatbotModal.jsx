import React, { useState, useRef, useEffect, useContext } from 'react';
import { LuBot, LuSend, LuX, LuSparkles, LuUser, LuTrash2, LuMaximize2, LuMinimize2, LuCopy, LuCheck, LuCircleHelp as LuHelpCircle, LuClock, LuCalendar, LuShieldCheck, LuDollarSign, LuCircleAlert as LuAlertCircle } from 'react-icons/lu';
import { AuthContext } from '../context/AuthContext';
import { sendAIChatQuery } from '../services/admin/adminService';

const AIChatbotModal = ({ isOpen, onClose }) => {
  const { user } = useContext(AuthContext);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const initialWelcomeMessage = {
    id: 'welcome-1',
    sender: 'ai',
    text: `Hello **${user?.name || 'there'}**! 👋 I am your **Smart HRM AI Copilot**.\n\nI have direct real-time access to attendance metrics, shift policies, leave balances, upcoming holidays, and overtime analytics.\n\nHow can I help you today?`,
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    category: 'WELCOME',
  };

  const [messages, setMessages] = useState([initialWelcomeMessage]);

  const scrollToBottom = (behavior = 'smooth') => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        scrollToBottom('auto');
        inputRef.current?.focus();
      }, 150);
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom('smooth');
    }
  }, [messages, loading, isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSend = async (queryTextOverride) => {
    const textToSend = typeof queryTextOverride === 'string' ? queryTextOverride : input;
    if (!textToSend || !textToSend.trim() || loading) return;

    const trimmed = textToSend.trim();
    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await sendAIChatQuery(trimmed);
      const aiReply =
        res?.data?.reply || res?.reply || 'I analyzed the system data and updated your query.';
      const category = res?.data?.category || res?.category || 'GENERAL';

      const aiMsg = {
        id: `ai-${Date.now() + 1}`,
        sender: 'ai',
        text: aiReply,
        category,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('AI Chat error:', err);
      const errorMsg = {
        id: `ai-${Date.now() + 1}`,
        sender: 'ai',
        text: '⚠️ I encountered an issue retrieving real-time data from the server. Please check your backend connection or try asking again.',
        category: 'ERROR',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: `Chat cleared! What else would you like to explore, **${user?.name || 'User'}**?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: 'WELCOME',
      },
    ]);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    { text: 'How to apply leave from employee side and approve from admin side?', icon: LuCalendar, label: 'Leave Guide' },
    { text: 'Show my leave balance & pending leaves', icon: LuCalendar, label: 'My Leaves' },
    { text: 'Who is absent today?', icon: LuAlertCircle, label: 'Absentees' },
    { text: 'When is the next holiday?', icon: LuClock, label: 'Next Holiday' },
    { text: 'What is the GPS Geofence radius?', icon: LuShieldCheck, label: 'GPS Policy' },
    { text: 'How is overtime calculated?', icon: LuDollarSign, label: 'Overtime' },
  ];

  return (
    <>
      {/* Backdrop for click outside */}
      <div
        className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-50 transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Floating Popup Screen / Modal */}
      <div
        className={`fixed z-50 flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl transition-all duration-300 ease-out overflow-hidden ${
          isExpanded
            ? 'inset-3 sm:inset-10 max-w-4xl max-h-[88vh] m-auto rounded-3xl'
            : 'bottom-0 right-0 sm:bottom-12 sm:right-8 w-full sm:w-[460px] h-[92vh] sm:h-[620px] max-h-[92vh] sm:rounded-3xl rounded-t-3xl'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white shadow-md select-none shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-inner">
                <LuBot size={22} className="animate-pulse" />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-indigo-700"></span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base tracking-tight leading-none text-white">
                  Smart HRM AI Copilot
                </h3>
                <span className="px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider uppercase bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 rounded-full">
                  Live
                </span>
              </div>
              <p className="text-[11px] text-blue-200/90 font-medium mt-0.5">
                Real-time Attendance, Policy & HR Intelligence
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-white/80">
            {/* Clear conversation */}
            <button
              onClick={handleClearChat}
              title="Clear Conversation"
              className="p-2 hover:bg-white/10 hover:text-white rounded-xl transition"
            >
              <LuTrash2 size={16} />
            </button>

            {/* Expand / Minimize Toggle (Desktop) */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Collapse view' : 'Expand view'}
              className="hidden sm:flex p-2 hover:bg-white/10 hover:text-white rounded-xl transition"
            >
              {isExpanded ? <LuMinimize2 size={16} /> : <LuMaximize2 size={16} />}
            </button>

            {/* Close Popup */}
            <button
              onClick={onClose}
              title="Close Chat"
              className="p-2 hover:bg-white/20 hover:text-white rounded-xl transition ml-1"
            >
              <LuX size={18} />
            </button>
          </div>
        </div>

        {/* Quick Suggestion Chips (Horizontally Scrollable) */}
        <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto scrollbar-none shrink-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 dark:text-slate-400 shrink-0 pr-1">
            <LuSparkles size={13} className="text-amber-500" />
            <span>Ask:</span>
          </div>
          {quickPrompts.map((p, idx) => {
            const Icon = p.icon;
            return (
              <button
                key={idx}
                onClick={() => handleSend(p.text)}
                disabled={loading}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 text-xs font-semibold rounded-full whitespace-nowrap shadow-2xs transition-all active:scale-95 disabled:opacity-50"
              >
                <Icon size={12} className="text-blue-500" />
                <span>{p.label}</span>
              </button>
            );
          })}
        </div>

        {/* Message Thread (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-gradient-to-b from-slate-50/50 to-slate-100/30 dark:from-slate-900/50 dark:to-slate-950/30">
          {messages.map((m) => {
            const isUser = m.sender === 'user';
            const isCopied = copiedId === m.id;

            return (
              <div
                key={m.id}
                className={`flex gap-3 items-start animate-pop-in ${
                  isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-xs ${
                    isUser
                      ? 'bg-gradient-to-tr from-blue-600 to-indigo-600 text-white ring-2 ring-blue-500/20'
                      : 'bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 ring-2 ring-slate-200/50 dark:ring-slate-700/50'
                  }`}
                >
                  {isUser ? (
                    user?.photo ? (
                      <img
                        src={user.photo}
                        alt=""
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <LuUser size={16} />
                    )
                  ) : (
                    <LuBot size={17} />
                  )}
                </div>

                {/* Bubble Container */}
                <div
                  className={`group relative max-w-[82%] sm:max-w-[76%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none font-medium'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 rounded-tl-none'
                  }`}
                >
                  {/* Message Content */}
                  <div className="whitespace-pre-wrap break-words selection:bg-blue-200 selection:text-blue-900">
                    {/* Render bold tags simply */}
                    {m.text.split('\n').map((line, lIdx) => (
                      <p key={lIdx} className={lIdx > 0 ? 'mt-2' : ''}>
                        {line.split('**').map((chunk, cIdx) =>
                          cIdx % 2 === 1 ? (
                            <strong
                              key={cIdx}
                              className={
                                isUser
                                  ? 'text-white underline decoration-white/40'
                                  : 'text-blue-600 dark:text-blue-400 font-extrabold'
                              }
                            >
                              {chunk}
                            </strong>
                          ) : (
                            chunk
                          )
                        )}
                      </p>
                    ))}
                  </div>

                  {/* Bubble Footer & Actions */}
                  <div
                    className={`flex items-center justify-between gap-2 mt-2 pt-1 border-t ${
                      isUser
                        ? 'border-white/20 text-blue-100 text-[10px]'
                        : 'border-slate-100 dark:border-slate-700/60 text-slate-400 text-[10px]'
                    }`}
                  >
                    <span>{m.time}</span>

                    {!isUser && (
                      <button
                        onClick={() => handleCopy(m.id, m.text)}
                        title="Copy message"
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded text-slate-500 dark:text-slate-400 flex items-center gap-1"
                      >
                        {isCopied ? (
                          <>
                            <LuCheck size={11} className="text-emerald-500" />
                            <span className="text-[10px] text-emerald-500">Copied</span>
                          </>
                        ) : (
                          <>
                            <LuCopy size={11} />
                            <span className="text-[10px]">Copy</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing / Loading Indicator */}
          {loading && (
            <div className="flex gap-3 items-start animate-pop-in">
              <div className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 shadow-xs">
                <LuBot size={17} className="animate-spin" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl rounded-tl-none p-3.5 shadow-xs flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full bg-blue-600 animate-bounce"
                  style={{ animationDelay: '0ms' }}
                ></span>
                <span
                  className="w-2 h-2 rounded-full bg-indigo-600 animate-bounce"
                  style={{ animationDelay: '150ms' }}
                ></span>
                <span
                  className="w-2 h-2 rounded-full bg-purple-600 animate-bounce"
                  style={{ animationDelay: '300ms' }}
                ></span>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium ml-1">
                  AI is analyzing records...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form Toolbar */}
        <div className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 relative"
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="Ask anything about attendance, leaves, payroll, policies..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-xs sm:text-sm rounded-2xl px-4 py-3 border border-transparent focus:border-blue-500 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition shadow-inner"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-11 h-11 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white flex items-center justify-center shadow-md hover:shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 shrink-0"
              title="Send Message"
            >
              <LuSend size={16} />
            </button>
          </form>

          <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-1">
            <span>Powered by Smart HRM Real-Time Engine</span>
            <span className="hidden sm:inline">
              Press <strong>Enter ↵</strong> to send
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIChatbotModal;
