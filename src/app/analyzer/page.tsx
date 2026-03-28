"use client";

import React, { useState, useRef } from 'react';
import { Sparkles, CheckCircle2, XCircle, Info, ExternalLink, ShieldCheck, Plus, Image as ImageIcon, Link as LinkIcon, FileText, X, HardDrive } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../lib/utils';
import { CheckResponse } from '../../../lib/types';

export default function AnalyzerPage() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<CheckResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [showMenu, setShowMenu] = useState(false);
  const [attachments, setAttachments] = useState<{ type: 'image' | 'url', value: string, name?: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = async () => {
    if (!input.trim() && attachments.length === 0) return;
    
    setIsAnalyzing(true);
    setResult(null);
    setError(null);

    // Prepare payload. Send 'text', 'url', or 'image' based on what we have.
    const urlAttachment = attachments.find(a => a.type === 'url');
    const imageAttachment = attachments.find(a => a.type === 'image');

    const data: { text?: string; url?: string; image?: string } = {};
    if (input.trim()) data.text = input;
    if (urlAttachment) data.url = urlAttachment.value;
    if (imageAttachment) data.image = imageAttachment.value.split(',')[1]; // assuming base64 without prefix if API expects that, else send raw. Actually Next.js old code just sent `data.image` directly. Let's provide the full base64 string because preview needs it.

    if (imageAttachment && !data.image) {
       data.image = imageAttachment.value;
    }

    try {
      const res = await fetch("/api/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Something went wrong");
      }

      setResult(json as CheckResponse);
    } catch (err: any) {
      setError(err.message || "Failed to check claim");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachments(prev => [...prev.filter(a => a.type !== 'image'), { type: 'image', value: reader.result as string, name: file.name }]);
      };
      reader.readAsDataURL(file);
    }
    setShowMenu(false);
  };

  const addUrl = () => {
    const url = prompt('Enter the URL to analyze:');
    if (url) {
      setAttachments(prev => [...prev.filter(a => a.type !== 'url'), { type: 'url', value: url }]);
    }
    setShowMenu(false);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <section className="mb-12">
        <h1 className="font-headline text-5xl font-black text-zinc-900 dark:text-white mb-4">Claim Analysis</h1>
        <p className="font-body text-base text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
          Cross-reference any claim, headline, or forwarded message against verified sources. Results cite named publications and fact-check databases.
        </p>
      </section>

      <div className="bg-white dark:bg-zinc-900 rounded-lg editorial-shadow p-8 mb-12 border border-zinc-200 dark:border-zinc-800 relative">
        <div className="flex items-center gap-2 mb-4 text-zinc-400">
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Verification Input</span>
        </div>
        
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full min-h-[120px] bg-transparent border-none focus:ring-0 text-xl font-body leading-relaxed text-zinc-900 dark:text-white placeholder:text-zinc-300 dark:placeholder:text-zinc-700 resize-none outline-none"
            placeholder="Paste a claim, social media post, or link here..."
          />

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4 mb-2">
              {attachments.map((att, i) => (
                <div key={i} className="relative group">
                  {att.type === 'image' ? (
                    <div className="w-24 h-24 rounded overflow-hidden border border-zinc-200 dark:border-zinc-700">
                      <img src={att.value} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-24 w-48 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 p-3 flex flex-col justify-center">
                      <LinkIcon className="w-4 h-4 text-emerald-600 mb-2" />
                      <p className="text-[10px] font-mono truncate text-zinc-500">{att.value}</p>
                    </div>
                  )}
                  <button 
                    onClick={() => removeAttachment(i)}
                    className="absolute -top-2 -right-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="flex justify-between items-center mt-6">
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-10 h-10 rounded flex items-center justify-center text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
            >
              <Plus className={cn("w-5 h-5 transition-transform", showMenu && "rotate-45")} />
            </button>

            <AnimatePresence>
              {showMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setShowMenu(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="absolute bottom-full left-0 mb-4 w-56 bg-zinc-900 dark:bg-zinc-800 rounded-lg shadow-2xl border border-zinc-800 dark:border-zinc-700 p-2 z-50"
                  >
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded transition-colors text-sm font-medium"
                    >
                      <ImageIcon className="w-4 h-4 text-zinc-400" />
                      Upload image
                    </button>
                    <button 
                      onClick={addUrl}
                      className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded transition-colors text-sm font-medium"
                    >
                      <LinkIcon className="w-4 h-4 text-zinc-400" />
                      Paste URL
                    </button>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileUpload}
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || (!input.trim() && attachments.length === 0)}
            className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-3 rounded font-bold flex items-center gap-3 active:scale-95 transition-all disabled:opacity-40"
          >
            {isAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-zinc-400 border-t-transparent rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Verify Now
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 rounded bg-rose-50 border border-rose-200 text-rose-800 text-sm">
            {error}
          </div>
        )}
      </div>

      <AnimatePresence>
        {result && result.verdicts && result.verdicts.map((verdict, vIdx) => (
          <motion.div
            key={vIdx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12"
          >
            <div className="md:col-span-2 space-y-8">
              <div className="bg-white dark:bg-zinc-900 rounded-lg editorial-shadow overflow-hidden border border-zinc-200 dark:border-zinc-800">
                <div className="p-8 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className={cn(
                        "inline-flex items-center px-3 py-1 border rounded-md text-[10px] font-bold uppercase tracking-wider mb-3",
                        verdict.verdict === 'FALSE' ? "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border-rose-100 dark:border-rose-900/50" :
                        verdict.verdict === 'TRUE' ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-900/50" :
                        "bg-zinc-50 text-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700/50"
                      )}>
                        {verdict.verdict}
                      </div>
                      <h2 className="font-headline text-3xl font-bold text-zinc-900 dark:text-white">Analysis Result</h2>
                      <p className="mt-2 text-zinc-500 text-sm font-semibold max-w-sm italic">"{result.claims[vIdx]}"</p>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Confidence</div>
                      <div className="text-4xl font-black font-headline text-zinc-700 dark:text-zinc-300">{verdict.confidence}%</div>
                    </div>
                  </div>
                  <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-body mb-6">
                    {verdict.explanation}
                  </p>
                  
                  {verdict.correction && (
                     <p className="text-sm font-semibold leading-relaxed text-amber-700 dark:text-amber-500 font-body mb-6 p-4 rounded bg-amber-50 dark:bg-amber-900/10 border border-l-4 border-amber-400 dark:border-amber-700">
                       <span className="font-bold flex items-center gap-1.5 mb-1 text-xs uppercase tracking-wider"><ShieldCheck className="w-3 h-3"/> Correction</span>
                       {verdict.correction}
                     </p>
                  )}
                </div>
                
                <div className="p-8 bg-zinc-50 dark:bg-zinc-800/50">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-4">Underlying Pattern</h3>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                      <div>
                        <strong className="block mb-1 text-zinc-900 dark:text-zinc-100 capitalize">{verdict.pattern.replace(/_/g, ' ')}</strong>
                        {verdict.pattern_explanation}
                      </div>
                    </li>
                  </ul>
                  
                  {verdict.unverified_reason && (
                    <div className="mt-6 pt-6 border-t border-zinc-200 dark:border-zinc-700">
                       <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-2">Unverified Reason</h3>
                       <p className="text-sm text-zinc-600 dark:text-zinc-400">{verdict.unverified_reason}</p>
                       {verdict.manual_tip && <p className="text-xs text-emerald-600 dark:text-emerald-500 italic mt-2">Curator Tip: {verdict.manual_tip}</p>}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white dark:bg-zinc-900 rounded-lg editorial-shadow p-6 border border-zinc-200 dark:border-zinc-800">
                <h3 className="font-headline text-xl font-bold mb-4 text-zinc-900 dark:text-white">Source References</h3>
                <div className="space-y-4">
                  {result.sources.factChecks.map((fc: any, idx: number) => (
                    <a key={idx} href={fc.url} target="_blank" className="block group border border-zinc-200 p-3 rounded hover:border-zinc-400 transition-colors">
                      <div className="text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-tight">{fc.publisher}</div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4 decoration-zinc-400 leading-tight">
                        {fc.claimReviewed}
                      </div>
                    </a>
                  ))}
                  {result.sources.news.slice(0, 3).map((news: any, idx: number) => (
                    <a key={idx} href={news.url} target="_blank" className="block group border border-zinc-200 p-3 rounded hover:border-zinc-400 transition-colors">
                      <div className="text-[10px] text-zinc-500 font-bold mb-1 uppercase tracking-tight">{news.source}</div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4 decoration-zinc-400 leading-tight">
                        {news.title}
                      </div>
                    </a>
                  ))}
                  {result.sources.factChecks.length === 0 && result.sources.news.length === 0 && (
                     <div className="text-sm text-zinc-400 text-center py-4">No verified sources found in the evidence set.</div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
