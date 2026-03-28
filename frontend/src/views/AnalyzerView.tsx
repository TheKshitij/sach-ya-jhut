import React, { useState, useRef } from 'react';
import { Sparkles, CheckCircle2, XCircle, Info, ExternalLink, ShieldCheck, Plus, Image as ImageIcon, Link as LinkIcon, FileText, X, HardDrive } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export default function AnalyzerView() {
  const [input, setInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [attachments, setAttachments] = useState<{ type: 'image' | 'url', value: string, name?: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAnalyze = () => {
    if (!input.trim() && attachments.length === 0) return;
    
    setIsAnalyzing(true);
    setResult(null);
    
    // Simulate analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      setResult({
        status: 'misleading',
        confidence: 87,
        summary: 'This claim contradicts verified data from official health organizations. Multiple independent fact-checkers have flagged it as false and scientifically unsubstantiated.',
        discrepancies: [
          'No peer-reviewed studies support "atmospheric pollutant reversal" via tea.',
          'Biological timeline (48 hours) is inconsistent with respiratory cell regeneration.'
        ],
        sources: [
          { name: 'WHO.INT', title: 'Respiratory Health Guidelines', url: '#' },
          { name: 'FACTCHECK.ORG', title: 'The Lavender Tea Myth Debunked', url: '#' },
          { name: 'PUBMED', title: 'Linguistic Study of Health Scams', url: '#' }
        ]
      });
    }, 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachments(prev => [...prev, { type: 'image', value: reader.result as string, name: file.name }]);
      };
      reader.readAsDataURL(file);
    }
    setShowMenu(false);
  };

  const addUrl = () => {
    const url = prompt('Enter the URL to analyze:');
    if (url) {
      setAttachments(prev => [...prev, { type: 'url', value: url }]);
    }
    setShowMenu(false);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <section className="mb-12">
        <h1 className="font-headline text-5xl font-black text-zinc-900 dark:text-white mb-4">Claim Analyzer</h1>
        <p className="font-body text-lg text-zinc-500 dark:text-zinc-400 max-w-2xl">
          Use our advanced linguistic and factual cross-referencing engine to determine the authenticity of digital information.
        </p>
      </section>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl editorial-shadow p-8 mb-12 border border-zinc-100 dark:border-zinc-800 relative">
        <div className="flex items-center gap-2 mb-4 text-zinc-400">
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] uppercase tracking-widest font-bold">Verification Input</span>
        </div>
        
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full min-h-[120px] bg-transparent border-none focus:ring-0 text-xl font-body leading-relaxed text-zinc-900 dark:text-white placeholder:text-zinc-300 dark:placeholder:text-zinc-700 resize-none"
            placeholder="Paste a claim, social media post, or link here..."
          />

          {/* Attachments Preview */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-4 mb-2">
              {attachments.map((att, i) => (
                <div key={i} className="relative group">
                  {att.type === 'image' ? (
                    <div className="w-24 h-24 rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700">
                      <img src={att.value} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="h-24 w-48 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 p-3 flex flex-col justify-center">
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
              className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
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
                    className="absolute bottom-full left-0 mb-4 w-56 bg-zinc-900 dark:bg-zinc-800 rounded-2xl shadow-2xl border border-zinc-800 dark:border-zinc-700 p-2 z-50"
                  >
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors text-sm font-medium"
                    >
                      <ImageIcon className="w-4 h-4 text-zinc-400" />
                      Upload files
                    </button>
                    <button 
                      onClick={addUrl}
                      className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors text-sm font-medium"
                    >
                      <LinkIcon className="w-4 h-4 text-zinc-400" />
                      Paste URL
                    </button>
                    <button className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors text-sm font-medium opacity-50 cursor-not-allowed">
                      <HardDrive className="w-4 h-4 text-zinc-400" />
                      Add from Drive
                    </button>
                    <div className="h-px bg-zinc-800 dark:bg-zinc-700 my-1 mx-2" />
                    <button className="w-full flex items-center gap-3 p-3 text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 rounded-xl transition-colors text-sm font-medium opacity-50 cursor-not-allowed">
                      <ImageIcon className="w-4 h-4 text-zinc-400" />
                      Photos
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
            className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-8 py-3 rounded-full font-bold flex items-center gap-3 active:scale-95 transition-all disabled:opacity-50"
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
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <div className="md:col-span-2 space-y-8">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl editorial-shadow overflow-hidden border border-zinc-100 dark:border-zinc-800">
                <div className="p-8 border-b border-zinc-100 dark:border-zinc-800">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="inline-flex items-center px-3 py-1 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-100 dark:border-rose-900/50 rounded-md text-[10px] font-bold uppercase tracking-wider mb-3">
                        Likely Misleading
                      </div>
                      <h2 className="font-headline text-3xl font-bold text-zinc-900 dark:text-white">Analysis Result</h2>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest mb-1">Confidence</div>
                      <div className="text-4xl font-black font-headline text-rose-700 dark:text-rose-300">{result.confidence}%</div>
                    </div>
                  </div>
                  <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-body mb-6">
                    {result.summary}
                  </p>
                </div>
                <div className="p-8 bg-zinc-50 dark:bg-zinc-800/50">
                  <h3 className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 mb-4">Key Discrepancies</h3>
                  <ul className="space-y-4">
                    {result.discrepancies.map((d: string, i: number) => (
                      <li key={i} className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="bg-white dark:bg-zinc-900 rounded-2xl editorial-shadow p-6 border border-zinc-100 dark:border-zinc-800">
                <h3 className="font-headline text-xl font-bold mb-4 text-zinc-900 dark:text-white">Trusted Sources</h3>
                <div className="space-y-4">
                  {result.sources.map((source: any, i: number) => (
                    <a key={i} href={source.url} className="block group">
                      <div className="text-[10px] text-emerald-600 font-bold mb-1 uppercase tracking-tight">{source.name}</div>
                      <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 group-hover:underline underline-offset-4 decoration-emerald-500">
                        {source.title}
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              <div className="relative rounded-2xl overflow-hidden aspect-square editorial-shadow group">
                <img
                  src="https://picsum.photos/seed/ai-data/400/400"
                  alt="AI Visualization"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/90 to-transparent p-6 flex flex-col justify-end">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-[0.2em] mb-2">Curator Tip</span>
                  <p className="text-white text-sm font-medium leading-tight">
                    Verified sources often use precise scientific terminology rather than absolute promises of a "cure."
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
