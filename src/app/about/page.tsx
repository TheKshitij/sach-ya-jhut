"use client";

import React from 'react';

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <h1 className="font-headline text-5xl font-black text-zinc-900 dark:text-white mb-6">About AsliCheck</h1>
      <div className="bg-white dark:bg-zinc-900 rounded-2xl editorial-shadow p-8 border border-zinc-100 dark:border-zinc-800">
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-body mb-6">
          AsliCheck is an AI-powered informed curator, dedicated to fighting misinformation on the digital frontier. Our advanced linguistic and factual cross-referencing engine runs instantly against global knowledge bases to determine the authenticity of digital information.
        </p>
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 font-body">
          We aggregate reliable sources to provide you with a comprehensive fact-check report, empowering you to browse social media and news feeds safely.
        </p>
      </div>
    </div>
  );
}
