"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Bot, Settings, History, Info, Shield, Link as LinkIcon, FileCheck, Search, Send } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  type?: 'analysis' | 'text';
  data?: any;
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'AsliCheck is ready. Submit a claim, headline, or URL and I will cross-reference it against verified fact-check databases and news records.',
      timestamp: '10:10 AM',
    }
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Simulate AI response
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I found 3 reputable sources that support this headline, but 1 major news outlet has raised concerns about the source\'s data collection methods.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'analysis',
        data: {
          tag: 'Cautionary',
          details: 'The "Eastern Journal" is currently flagged for **low transparency** regarding its funding sources, although its primary reporting on grain logistics aligns with official UN data.'
        }
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] max-w-5xl mx-auto bg-white dark:bg-zinc-900 border-x border-zinc-100 dark:border-zinc-800">
      <header className="px-8 py-6 flex items-center justify-between bg-white/50 dark:bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-30 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shadow-sm">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">AsliCheck Assistant</h1>
            <p className="text-sm text-zinc-500 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Fact-verification engine • Live
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-500">
            <Settings className="w-5 h-5" />
          </button>
          <button className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-500">
            <History className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-8 py-8 space-y-8 scroll-smooth">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex flex-col space-y-2",
              msg.role === 'user' ? "items-end" : "items-start"
            )}
          >
            {msg.role === 'assistant' && (
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center">
                  <Shield className="w-3 h-3 text-emerald-600" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600">
                  {msg.type === 'analysis' ? 'Analysis Complete' : 'Assistant'}
                </span>
              </div>
            )}
            
            <div className={cn(
              "px-5 py-4 rounded-lg max-w-[80%] shadow-sm",
              msg.role === 'user' 
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-tr-sm" 
                : "bg-zinc-50 dark:bg-zinc-800/50 text-zinc-900 dark:text-zinc-100 rounded-tl-sm border border-zinc-200 dark:border-zinc-800"
            )}>
              <p className="text-base leading-relaxed font-body whitespace-pre-wrap">
                {msg.content}
              </p>

              {msg.type === 'analysis' && msg.data && (
                <div className="mt-4 bg-white dark:bg-zinc-900 p-4 rounded border-l-4 border-zinc-900 dark:border-zinc-400 shadow-sm">
                  <div className="flex items-center gap-2 mb-2">
                    <Info className="w-4 h-4 text-amber-500" />
                    <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-500 tracking-tight">
                      Trust Tag: {msg.data.tag}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-wrap">
                    {msg.data.details}
                  </p>
                  <div className="flex gap-2 mt-4">
                    <button className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-1.5 rounded text-xs font-bold hover:opacity-80 transition-opacity">
                      View Sources
                    </button>
                    <button className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 px-4 py-1.5 rounded text-xs font-bold hover:opacity-80 transition-opacity">
                      Compare
                    </button>
                  </div>
                </div>
              )}
            </div>
            <span className="text-[10px] text-zinc-400 px-2 uppercase tracking-tighter">
              {msg.role === 'user' ? 'Sent' : 'Assistant'} • {msg.timestamp}
            </span>
          </motion.div>
        ))}
      </div>

      <footer className="p-6 space-y-4 bg-zinc-50/50 dark:bg-zinc-900/50 backdrop-blur-md border-t border-zinc-100 dark:border-zinc-800">
        <div className="flex flex-wrap gap-2 justify-center max-w-4xl mx-auto mb-2">
          <button className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 py-2 rounded text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2">
            <LinkIcon className="w-3 h-3" />
            Verify a Link
          </button>
          <button className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 py-2 rounded text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2">
            <Search className="w-3 h-3" />
            Explain Trust Labels
          </button>
          <button className="bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 py-2 rounded text-xs font-bold hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2">
            <FileCheck className="w-3 h-3" />
            Recent Fact-Checks
          </button>
        </div>

        <div className="max-w-4xl mx-auto relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Enter a claim, headline, or source URL to verify..."
            className="w-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 shadow-sm rounded-lg py-5 pl-6 pr-16 focus:ring-2 focus:ring-zinc-400/20 focus:border-zinc-400 text-base font-body placeholder:text-zinc-300 dark:placeholder:text-zinc-600 outline-none transition-all"
          />
          <button
            onClick={handleSend}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 w-12 h-12 rounded flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-md"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-[10px] text-center text-zinc-400 uppercase tracking-widest pt-2 font-bold">
          AsliCheck • Sources verified against public fact-check databases and newswires
        </p>
      </footer>
    </div>
  );
}
