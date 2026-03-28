"use client";

import React from 'react';
import { TRENDING_NEWS, TOP_SOURCES } from '../lib/constants';
import { TrendingNews, Source } from '../lib/vite-types';
import { ExternalLink, ShieldCheck, AlertCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import Link from 'next/link';

export default function RightSidebar() {
  return (
    <aside className="hidden xl:block w-72 space-y-6 py-4">
      <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-5 border border-zinc-200 dark:border-zinc-800">
        <h3 className="font-headline text-lg font-bold mb-4">Trending News</h3>
        <div className="space-y-5">
          {TRENDING_NEWS.map((news: TrendingNews) => (
            <div key={news.id} className="group cursor-pointer">
              <span className={cn(
                "text-[9px] font-bold tracking-widest uppercase",
                news.type === 'verification' ? "text-emerald-600" : "text-rose-600"
              )}>
                {news.category}
              </span>
              <h4 className="font-body text-xs font-semibold group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors mt-0.5 leading-tight">
                {news.title}
              </h4>
              <div className="flex items-center gap-1 mt-1.5">
                {news.type === 'verification' ? (
                  <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-2.5 h-2.5 text-rose-400" />
                )}
                <p className="text-zinc-500 text-[9px]">{news.count}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-5 border border-zinc-200 dark:border-zinc-800">
        <h3 className="font-headline text-lg font-bold mb-4">Top Sources</h3>
        <div className="space-y-4">
          {TOP_SOURCES.map((source: Source) => (
            <div key={source.id} className="flex items-center gap-3 group cursor-pointer">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs",
                source.color
              )}>
                {source.initials}
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold group-hover:underline leading-tight">{source.name}</p>
                <p className="text-[9px] text-emerald-600 font-medium italic">
                  {source.reliability}% Reliability Rating
                </p>
              </div>
              <ExternalLink className="w-2.5 h-2.5 text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          ))}
        </div>
      </div>

      <div className="p-4 text-center">
        <p className="text-[9px] text-zinc-400 uppercase tracking-widest font-bold mb-3">
          © 2026 SachYaJhut Intelligence
        </p>
        <div className="flex justify-center gap-3 text-[9px] text-zinc-500 font-medium">
          <a href="#" className="hover:underline">Privacy</a>
          <a href="#" className="hover:underline">Terms</a>
          <a href="#" className="hover:underline">Methodology</a>
        </div>
      </div>
    </aside>
  );
}
