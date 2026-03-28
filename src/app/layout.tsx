import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import "./globals.css";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import RightSidebar from "../components/RightSidebar";
import { ThemeProvider } from "../components/ThemeProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: "SachYaJhut — AI Fact Checker",
  description:
    "Verify any claim, headline, or WhatsApp forward instantly with AI-powered fact-checking. Supports text, URLs, and image screenshots in multiple languages.",
  keywords: ["fact check", "misinformation", "fake news", "AI", "verification"],
};

function BotIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M12 8V4H8"/>
      <rect width="16" height="12" x="4" y="8" rx="2"/>
      <path d="M2 14h2"/>
      <path d="M20 14h2"/>
      <path d="M15 13v2"/>
      <path d="M9 13v2"/>
    </svg>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${newsreader.variable}`} suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <div className="min-h-screen bg-surface dark:bg-surface-dark transition-colors duration-300">
          <Navbar />
          
          <div className="flex pt-14 max-w-[1400px] mx-auto px-4 gap-6">
            <Sidebar />
            
            <main className="flex-1 min-w-0 py-4">
              {children}
            </main>
            
            <RightSidebar />
          </div>

          <div className="fixed bottom-8 right-8 z-[60]">
            <button className="bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all group overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-300 to-amber-500 opacity-0 group-hover:opacity-20 transition-opacity"></div>
              <BotIcon className="w-7 h-7" />
              
              <div className="absolute bottom-full right-0 mb-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 text-[10px] font-bold py-1.5 px-4 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none uppercase tracking-widest shadow-xl border border-zinc-800 dark:border-zinc-200">
                Ask the Curator
              </div>
            </button>
          </div>
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
