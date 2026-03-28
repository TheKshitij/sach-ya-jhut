import React, { useState, useEffect } from 'react';
import { Search, User, Moon, Sun, Menu } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const navLinks = [
    { name: 'Feed', path: '/' },
    { name: 'Analyzer', path: '/analyzer' },
    { name: 'Assistant', path: '/assistant' },
    { name: 'About', path: '/about' },
  ];

  return (
    <nav className="fixed top-0 z-50 w-full h-14 bg-surface/80 dark:bg-surface-dark/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 px-6 flex justify-between items-center">
      <div className="flex items-center gap-8">
        <Link to="/" className="font-headline text-xl font-black italic tracking-tight text-zinc-900 dark:text-white">
          VeriFeed
        </Link>
        <div className="hidden md:flex gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={cn(
                "font-headline text-base tracking-tight transition-all duration-200 pb-0.5",
                location.pathname === link.path
                  ? "text-zinc-900 dark:text-white border-b-2 border-amber-300 font-bold"
                  : "text-zinc-500 dark:text-zinc-400 font-medium hover:text-zinc-900 dark:hover:text-white"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input
            type="text"
            placeholder="Search insights..."
            className="bg-zinc-100 dark:bg-zinc-800 border-none rounded-full py-1.5 pl-9 pr-4 w-56 text-xs focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-700 outline-none"
          />
        </div>
        
        <button
          onClick={() => setIsDark(!isDark)}
          className="p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        <button className="p-0.5 rounded-full border-2 border-zinc-200 dark:border-zinc-700">
          <User className="w-5 h-5" />
        </button>
        
        <button className="md:hidden p-1.5">
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
}
