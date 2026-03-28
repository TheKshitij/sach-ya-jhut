"use client";

import React from 'react';
import { MOCK_POSTS } from '../lib/constants';
import { Post } from '../lib/vite-types';
import PostCard from '../components/PostCard';

export default function FeedView() {
  return (
    <div className="flex flex-col gap-8 pb-20">
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-headline text-3xl font-black text-zinc-900 dark:text-white">Latest Insights</h1>
        <div className="flex gap-2">
          <button className="px-4 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-xs font-bold text-zinc-900 dark:text-white">All</button>
          <button className="px-4 py-1.5 rounded-full text-xs font-bold text-zinc-400 hover:text-zinc-900 dark:hover:text-white">Verified</button>
          <button className="px-4 py-1.5 rounded-full text-xs font-bold text-zinc-400 hover:text-zinc-900 dark:hover:text-white">Trending</button>
        </div>
      </div>
      
      {MOCK_POSTS.map((post: Post, index: number) => (
        <PostCard key={post.id} post={post} index={index} />
      ))}
    </div>
  );
}
