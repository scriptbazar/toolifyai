'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Sparkles, CaseUpper, Hash, QrCode, Copy, Check } from 'lucide-react';
import QRCode from 'react-qr-code';

export function HomeLiveSandbox() {
  const [activeTab, setActiveTab] = useState<'case' | 'counter' | 'qr'>('case');
  const [inputText, setInputText] = useState('Welcome to ToolifyAI! Experience next-level smart utility tools.');
  const [qrText, setQrText] = useState('https://toolifyai.vercel.app/');
  const [copied, setCopied] = useState(false);

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const charCount = inputText.length;
  const sentenceCount = inputText.split(/[.!?]+/).filter(Boolean).length;

  const handleCaseChange = (type: 'upper' | 'lower' | 'title') => {
    if (type === 'upper') setInputText(prev => prev.toUpperCase());
    if (type === 'lower') setInputText(prev => prev.toLowerCase());
    if (type === 'title') setInputText(prev => prev.replace(/\b\w/g, c => c.toUpperCase()));
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="py-10 sm:py-16 md:py-24 relative overflow-hidden bg-muted/20 border-y border-border/60">
      <div className="container mx-auto px-3 sm:px-4 max-w-5xl">
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-12 space-y-2.5">
          <Badge className="bg-primary/10 text-primary border-primary/20 px-3 py-1 font-medium text-xs sm:text-sm">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-amber-500 animate-spin-slow" /> Live Playground
          </Badge>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
            Try Our Smart Utilities <span className="bg-gradient-to-r from-violet-500 via-purple-400 to-indigo-500 bg-clip-text text-transparent">Instantly</span>
          </h2>
          <p className="text-muted-foreground text-xs sm:text-base leading-relaxed max-w-lg mx-auto">
            No signup or page navigation required. Test our high-speed processing right here on the homepage.
          </p>
        </div>

        <Card className="shadow-2xl border border-border/80 bg-card/80 backdrop-blur-xl overflow-hidden rounded-2xl sm:rounded-3xl">
          {/* Mobile-Optimized Tab Header */}
          <CardHeader className="border-b bg-muted/30 p-3 sm:p-5 flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-1 p-1 bg-muted/60 rounded-xl w-full">
              <Button
                variant={activeTab === 'case' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('case')}
                className="gap-1.5 px-2 text-xs sm:text-sm font-semibold h-9 rounded-lg shrink-0"
              >
                <CaseUpper className="h-4 w-4 shrink-0" />
                <span className="truncate">Case</span>
              </Button>
              <Button
                variant={activeTab === 'counter' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('counter')}
                className="gap-1.5 px-2 text-xs sm:text-sm font-semibold h-9 rounded-lg shrink-0"
              >
                <Hash className="h-4 w-4 shrink-0" />
                <span className="truncate">Counter</span>
              </Button>
              <Button
                variant={activeTab === 'qr' ? 'default' : 'ghost'}
                size="sm"
                onClick={() => setActiveTab('qr')}
                className="gap-1.5 px-2 text-xs sm:text-sm font-semibold h-9 rounded-lg shrink-0"
              >
                <QrCode className="h-4 w-4 shrink-0" />
                <span className="truncate">QR Code</span>
              </Button>
            </div>
            <div className="text-[11px] text-muted-foreground font-mono flex items-center justify-center sm:justify-end gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              Real-time In-Browser Processing
            </div>
          </CardHeader>

          <CardContent className="p-4 sm:p-6">
            {/* Case Converter Tab */}
            {activeTab === 'case' && (
              <div className="space-y-4">
                <Textarea
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  className="min-h-[120px] sm:min-h-[140px] text-sm sm:text-base p-3 sm:p-4 rounded-xl"
                  placeholder="Type or paste text here to convert cases in real-time..."
                />
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2 border-t">
                  <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap">
                    <Button variant="outline" size="sm" className="text-xs h-8 px-2.5" onClick={() => handleCaseChange('upper')}>UPPERCASE</Button>
                    <Button variant="outline" size="sm" className="text-xs h-8 px-2.5" onClick={() => handleCaseChange('lower')}>lowercase</Button>
                    <Button variant="outline" size="sm" className="text-xs h-8 px-2.5" onClick={() => handleCaseChange('title')}>Title Case</Button>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => handleCopy(inputText)} className="gap-2 h-8 text-xs font-semibold">
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied' : 'Copy Text'}
                  </Button>
                </div>
              </div>
            )}

            {/* Word Counter Tab */}
            {activeTab === 'counter' && (
              <div className="space-y-4">
                <Textarea
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  className="min-h-[120px] sm:min-h-[140px] text-sm sm:text-base p-3 sm:p-4 rounded-xl"
                  placeholder="Type or paste content to get live word, character, and sentence counts..."
                />
                <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center pt-2">
                  <div className="p-2.5 sm:p-3 bg-muted/60 rounded-xl border">
                    <div className="text-lg sm:text-2xl font-black text-primary">{wordCount}</div>
                    <div className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase">Words</div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-muted/60 rounded-xl border">
                    <div className="text-lg sm:text-2xl font-black text-indigo-500">{charCount}</div>
                    <div className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase">Characters</div>
                  </div>
                  <div className="p-2.5 sm:p-3 bg-muted/60 rounded-xl border">
                    <div className="text-lg sm:text-2xl font-black text-emerald-500">{sentenceCount}</div>
                    <div className="text-[10px] sm:text-xs font-semibold text-muted-foreground uppercase">Sentences</div>
                  </div>
                </div>
              </div>
            )}

            {/* QR Code Tab */}
            {activeTab === 'qr' && (
              <div className="flex flex-col md:flex-row items-center gap-6 justify-between">
                <div className="space-y-2.5 flex-1 w-full text-left">
                  <label className="text-xs sm:text-sm font-semibold">Enter URL or Content for QR Code</label>
                  <Input
                    value={qrText}
                    onChange={e => setQrText(e.target.value)}
                    placeholder="https://example.com"
                    className="h-10 text-sm"
                  />
                  <p className="text-[11px] text-muted-foreground">QR code updates live as you type!</p>
                </div>
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div className="p-3 sm:p-4 bg-white rounded-xl border border-gray-200 shadow-md flex items-center justify-center w-[140px] h-[140px] sm:w-[160px] sm:h-[160px]">
                    <QRCode
                      value={qrText.trim() || 'https://toolifyai.vercel.app/'}
                      size={120}
                      level="M"
                      fgColor="#000000"
                      bgColor="#ffffff"
                      style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                    />
                  </div>
                  <span className="text-[10px] sm:text-[11px] font-semibold text-muted-foreground">Scan with phone camera</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
