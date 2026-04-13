import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store';
import { Bot, X, Send, Cpu, SendHorizonal } from 'lucide-react';
import { Message } from '../types';

const AIAdvisorPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const chatHistory = useAppStore(state => state.chatHistory);
  const addMessage = useAppStore(state => state.addMessage);
  const startup = useAppStore(state => state.startup);
  const finances = useAppStore(state => state.finances);
  const roadmap = useAppStore(state => state.roadmap);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatHistory, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input };
    addMessage(userMsg);
    setInput('');
    setIsLoading(true);

    try {
      const systemPrompt = `You are StartupOS AI, a co-founder AI assistant embedded in a startup management platform.
You have full context:
- Startup Data: ${JSON.stringify(startup)}
- Current Roadmap: ${JSON.stringify(roadmap)}
- Finances: ${JSON.stringify(finances)}
- Current Date: ${new Date().toLocaleDateString()}

Output precise, brief answers like a brilliant advisor.`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system: systemPrompt,
          messages: [...chatHistory, userMsg].filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();
      
      let aiContent = "I'm having trouble connecting right now.";
      if (data?.content?.[0]?.text) {
        aiContent = data.content[0].text;
      }

      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: aiContent
      });

    } catch (e) {
      console.error(e);
      addMessage({
        id: Date.now().toString(),
        role: 'assistant',
        content: "Error communicating with the mainframe."
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <motion.button 
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent-teal flex items-center justify-center text-base glow-teal z-50 shadow-lg hover:scale-110 transition-transform"
        onClick={() => setIsOpen(true)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
      >
        <Bot size={24} className="text-[#0A0F1E]" />
      </motion.button>

      {/* Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 w-full md:w-[400px] h-full z-50 glass-panel border-l border-white/20 flex flex-col bg-[#0A0F1E]/90"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-3 text-accent-teal">
                <Cpu size={20} />
                <h3 className="font-heading font-bold text-lg">AI Co-founder</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white">
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {chatHistory.length === 0 && (
                <div className="text-center text-white/50 mt-10">
                  <Bot size={40} className="mx-auto mb-4 opacity-50" />
                  <p>I'm your AI advisor. Ask me anything about your startup's roadmap, finances, or strategy.</p>
                </div>
              )}
              {chatHistory.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`max-w-[85%] p-3 rounded-lg text-sm font-mono ${
                    msg.role === 'user' 
                      ? 'bg-accent-purple/20 border border-accent-purple/30 ml-auto' 
                      : 'bg-white/5 border border-white/10'
                  }`}
                >
                  {msg.content}
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-white/50 text-sm p-3">
                  <span className="animate-pulse">Thinking</span>
                  <span className="flex space-x-1">
                    <span className="w-1 h-1 bg-accent-teal rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-1 h-1 bg-accent-teal rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-1 h-1 bg-accent-teal rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input Form */}
            <div className="p-4 border-t border-white/10 bg-black/20">
              <div className="flex bg-white/5 border border-white/10 rounded-full p-1">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Ask your AI Co-founder..."
                  className="flex-1 bg-transparent px-4 text-sm outline-none font-mono"
                  disabled={isLoading}
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading}
                  className="w-10 h-10 rounded-full bg-accent-teal/20 text-accent-teal flex items-center justify-center hover:bg-accent-teal hover:text-[#0A0F1E] transition-colors"
                >
                  <SendHorizonal size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAdvisorPanel;
