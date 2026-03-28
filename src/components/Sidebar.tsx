"use client";

import React from 'react';
import { TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { cn } from '../lib/utils';
import Link from 'next/link';

export default function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col w-60 h-[calc(100vh-56px)] sticky top-14 p-4 space-y-6 bg-zinc-50 dark:bg-zinc-900/50 border-r border-zinc-200 dark:border-zinc-800">
      <div>
        <h2 className="text-emerald-700 dark:text-emerald-500 text-lg font-bold">Intelligence Briefing</h2>
        <p className="text-zinc-500 text-[10px] uppercase tracking-widest mt-0.5 font-semibold">Curated news insights</p>
      </div>

      <nav className="space-y-1.5">
        <button className="w-full flex items-center gap-2.5 p-2.5 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white rounded-lg shadow-sm font-semibold text-xs transition-transform duration-200 hover:translate-x-1">
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          Trending Topics
        </button>
        <button className="w-full flex items-center gap-2.5 p-2.5 text-zinc-500 dark:text-zinc-400 rounded-lg font-semibold text-xs transition-transform duration-200 hover:translate-x-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          Top Sources
        </button>
      </nav>

      <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-xl border border-amber-100 dark:border-amber-900/30">
        <div className="flex items-center gap-1.5 mb-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-600" />
          <span className="text-[10px] font-bold uppercase tracking-tight text-amber-800 dark:text-amber-400">Pro Tip</span>
        </div>
        <p className="text-[10px] text-amber-900/70 dark:text-amber-400/70 leading-relaxed">
          Enable the browser extension to verify claims directly on social media platforms.
        </p>
      </div>

      <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-zinc-800">
        <Link href="/analyzer" className="block text-center w-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-2 rounded-full font-bold text-xs hover:opacity-90 transition-opacity active:scale-95">
          Verify Now
        </Link>
      </div>
    </aside>
  );
}
