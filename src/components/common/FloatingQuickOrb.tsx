'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Search, ArrowUp, Moon, Sun, Sparkles, X, Command } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

interface QuickToolItem {
  name: string;
  slug: string;
  description: string;
  category: string;
}

const QUICK_TOOLS: QuickToolItem[] = [
  { name: 'Case Converter', slug: 'case-converter', description: 'Convert text to UPPERCASE, lowercase, and Title Case.', category: 'Text' },
  { name: 'AI Image Generator', slug: 'ai-image-generator', description: 'Generate AI images using text prompts.', category: 'AI' },
  { name: 'PDF Merger', slug: 'pdf-merger', description: 'Combine multiple PDF files into one document.', category: 'PDF' },
  { name: 'QR Code Generator', slug: 'qr-code-generator', description: 'Create custom QR codes instantly.', category: 'Dev' },
  { name: 'Text to Speech', slug: 'text-to-speech', description: 'Convert text into realistic AI audio.', category: 'AI' },
  { name: 'Word Counter', slug: 'word-counter', description: 'Count words, characters, and sentences in real-time.', category: 'Text' },
];

export function FloatingQuickOrb() {
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredTools = query.trim()
    ? QUICK_TOOLS.filter((t: QuickToolItem) =>
        t.name.toLowerCase().includes(query.toLowerCase()) ||
        t.description.toLowerCase().includes(query.toLowerCase()) ||
        t.category.toLowerCase().includes(query.toLowerCase())
      )
    : QUICK_TOOLS;

  return (
    <>
      {/* ── Spotlight Quick Search Modal ────────────────────────────────────── */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 sm:pt-28 px-4 bg-background/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl bg-card border border-border/80 rounded-2xl shadow-2xl overflow-hidden p-4 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-muted-foreground w-full">
                <Search className="h-5 w-5 text-primary" />
                <Input
                  placeholder="Type to search tools... (Press Esc to close)"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  autoFocus
                  className="border-none shadow-none focus-visible:ring-0 text-base"
                />
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSearchOpen(false)} className="shrink-0">
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-2">
                {query ? 'Search Results' : 'Popular Utilities'}
              </div>
              <div className="grid grid-cols-1 gap-1 max-h-[300px] overflow-y-auto pr-1">
                {filteredTools.map((tool: QuickToolItem) => (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors group"
                  >
                    <div>
                      <div className="font-semibold text-sm group-hover:text-primary transition-colors">{tool.name}</div>
                      <div className="text-xs text-muted-foreground line-clamp-1">{tool.description}</div>
                    </div>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 shrink-0">
                      {tool.category}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t text-[11px] text-muted-foreground">
              <span>Press <kbd className="px-1.5 py-0.5 rounded bg-muted font-mono border">Esc</kbd> to exit</span>
              <span className="flex items-center gap-1"><Command className="h-3 w-3" /> Quick Launcher</span>
            </div>
          </div>
        </div>
      )}

      {/* ── Floating Quick Orb Button ──────────────────────────────────────── */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-2">
        {isOpen && (
          <div className="flex flex-col items-end gap-2 animate-in slide-in-from-bottom-4 duration-200">
            {showScrollTop && (
              <Button
                variant="secondary"
                size="icon"
                onClick={scrollToTop}
                className="h-10 w-10 rounded-full shadow-lg border border-border/60 hover:scale-105 transition-transform"
                title="Scroll to Top"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="secondary"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="h-10 w-10 rounded-full shadow-lg border border-border/60 hover:scale-105 transition-transform"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-500" /> : <Moon className="h-4 w-4 text-indigo-500" />}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => setSearchOpen(true)}
              className="gap-2 h-10 px-4 rounded-full shadow-lg border border-primary/30 hover:scale-105 transition-transform bg-primary text-primary-foreground font-semibold"
            >
              <Search className="h-4 w-4" />
              Quick Tool Search
              <span className="hidden sm:inline text-[10px] bg-primary-foreground/20 px-1.5 py-0.5 rounded font-mono">⌘K</span>
            </Button>
          </div>
        )}

        <Button
          onClick={() => setIsOpen(!isOpen)}
          size="icon"
          className="h-12 w-12 rounded-full shadow-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white border border-white/20 hover:scale-110 active:scale-95 transition-all duration-300 relative group"
        >
          <span className="absolute inset-0 rounded-full bg-primary/40 animate-ping opacity-75 pointer-events-none" />
          {isOpen ? <X className="h-5 w-5" /> : <Sparkles className="h-5 w-5 animate-pulse" />}
        </Button>
      </div>
    </>
  );
}
