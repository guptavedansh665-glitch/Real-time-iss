import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessageToAI } from '../../services/aiService';

const Chatbot = ({ dashboardData }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('chat_history');
    return saved ? JSON.parse(saved) : [{ role: 'assistant', content: 'SYSTEM READY. STATE YOUR QUERY.', timestamp: Date.now() }];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
    localStorage.setItem('chat_history', JSON.stringify(messages.slice(-30)));
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    const userMsg = { role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    try {
      const response = await sendMessageToAI(input, dashboardData);
      const aiMsg = { role: 'assistant', content: response, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'UPLINK ERROR. RETRY.', timestamp: Date.now() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chat-fab"
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="panel-chat"
          >
            <div className="chat-head">
              <h3 className="text-sm font-black uppercase tracking-wider">Mission Assistant</h3>
              <button
                onClick={() => setMessages([{ role: 'assistant', content: 'LOGS PURGED.', timestamp: Date.now() }])}
                className="opacity-30 hover:opacity-80 transition-opacity"
                aria-label="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <div className="chat-body">
              {messages.map((msg, i) => (
                <div key={i} className={`chat-bubble ${msg.role}`}> {msg.content} </div>
              ))}
              {isLoading && (
                <div className="chat-bubble assistant opacity-50">Processing…</div>
              )}
              <div ref={messagesEndRef} />
            </div>
            <form className="chat-input" onSubmit={handleSend}>
              <input
                type="text"
                placeholder="Enter query…"
                value={input}
                onChange={e => setInput(e.target.value)}
                className="bg-transparent outline-none"
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading} className="bg-accent-soft hover:bg-accent rounded-full p-1">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
