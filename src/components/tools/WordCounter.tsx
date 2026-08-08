
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, Clock, Mic, BarChart2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';

export function WordCounter() {
  const [text, setText] = useState('');
  const { toast } = useToast();

  const handleCopy = () => {
    if (!text) {
      toast({
        title: 'Nothing to copy!',
        description: 'The text area is empty.',
        variant: 'destructive',
      });
      return;
    }
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied to clipboard!',
      description: 'The text has been copied successfully.',
    });
  };

  const handleClear = () => {
    setText('');
    toast({
      title: 'Text cleared!',
    });
  };

  const words = useMemo(() => text.toLowerCase().match(/\b[\w'-]+\b/g) || [], [text]);
  const wordCount = words.length;
  const charCount = text.length;
  const charNoSpaceCount = text.replace(/\s+/g, '').length;
  const sentenceCount = text.trim() === '' ? 0 : (text.match(/[^.!?]+[.!?]+/g) || [text]).length;
  const paragraphCount = text.split(/\n+/).filter(p => p.trim() !== '').length;

  const readingTime = wordCount === 0 ? '0 min' : `${Math.max(1, Math.ceil(wordCount / 200))} min`;
  const speakingTime = wordCount === 0 ? '0 min' : `${Math.max(1, Math.ceil(wordCount / 130))} min`;

  const topKeywords = useMemo(() => {
    if (words.length === 0) return [];
    const freq: Record<string, number> = {};
    const stopWords = new Set(['the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'is', 'was', 'are', 'an', 'or']);
    words.forEach(w => {
      if (w.length > 2 && !stopWords.has(w)) {
        freq[w] = (freq[w] || 0) + 1;
      }
    });
    return Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [words]);

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="text-input">Your Text</Label>
        <Textarea
          id="text-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste your text here to count words, characters, reading time, and keyword density..."
          className="min-h-[220px] resize-y text-base p-4 rounded-xl border-2 focus:border-primary"
        />
      </div>

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm">
          <p className="text-2xl font-black text-primary">{wordCount}</p>
          <p className="text-xs font-semibold text-muted-foreground uppercase">Words</p>
        </div>
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm">
          <p className="text-2xl font-black text-primary">{charCount}</p>
          <p className="text-xs font-semibold text-muted-foreground uppercase">Chars (With Spaces)</p>
        </div>
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm">
          <p className="text-2xl font-black text-primary">{charNoSpaceCount}</p>
          <p className="text-xs font-semibold text-muted-foreground uppercase">Chars (No Spaces)</p>
        </div>
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm">
          <p className="text-2xl font-black text-primary">{sentenceCount}</p>
          <p className="text-xs font-semibold text-muted-foreground uppercase">Sentences</p>
        </div>
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm flex flex-col justify-center items-center">
          <div className="flex items-center gap-1 text-amber-500 font-black text-lg">
            <Clock className="h-4 w-4" />
            <span>{readingTime}</span>
          </div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase">Reading Time</p>
        </div>
        <div className="p-3.5 border-2 rounded-xl text-center bg-card shadow-sm flex flex-col justify-center items-center">
          <div className="flex items-center gap-1 text-emerald-500 font-black text-lg">
            <Mic className="h-4 w-4" />
            <span>{speakingTime}</span>
          </div>
          <p className="text-[11px] font-semibold text-muted-foreground uppercase">Speaking Time</p>
        </div>
      </div>

      {/* Keyword Density Table */}
      {topKeywords.length > 0 && (
        <div className="p-4 border-2 rounded-xl bg-card space-y-3 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-muted-foreground">
            <BarChart2 className="h-4 w-4 text-primary" />
            <span>Top Keyword Density (Frequency)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {topKeywords.map(([kw, count]) => {
              const pct = ((count / wordCount) * 100).toFixed(1);
              return (
                <Badge key={kw} variant="secondary" className="px-3 py-1.5 rounded-lg text-xs font-semibold flex gap-2">
                  <span className="capitalize">{kw}</span>
                  <span className="bg-primary/20 text-primary px-1.5 py-0.5 rounded font-black">{count} ({pct}%)</span>
                </Badge>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCopy} title="Copy to clipboard" className="rounded-xl font-bold">
            <Copy className="mr-2 h-4 w-4" /> Copy Text
          </Button>
          <Button variant="destructive" size="sm" onClick={handleClear} title="Clear text" className="rounded-xl font-bold">
            <Trash2 className="mr-2 h-4 w-4" /> Clear
          </Button>
        </div>
      </div>
    </div>
  );
}
