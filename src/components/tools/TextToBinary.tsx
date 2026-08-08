'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, ArrowRightLeft, Check, Binary } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function TextToBinary({ initialMode = 'textToBinary' }: { initialMode?: 'textToBinary' | 'binaryToText' }) {
  const [mode, setMode] = useState<'textToBinary' | 'binaryToText'>(initialMode);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      return;
    }

    try {
      if (mode === 'textToBinary') {
        const binary = input
          .split('')
          .map(char => char.charCodeAt(0).toString(2).padStart(8, '0'))
          .join(' ');
        setOutput(binary);
      } else {
        const text = input
          .trim()
          .split(/\s+/)
          .map(bin => {
            const num = parseInt(bin, 2);
            return isNaN(num) ? '' : String.fromCharCode(num);
          })
          .join('');
        setOutput(text);
      }
    } catch (e) {
      setOutput('Invalid input format');
    }
  }, [input, mode]);

  const handleSwap = () => {
    const nextMode = mode === 'textToBinary' ? 'binaryToText' : 'textToBinary';
    setMode(nextMode);
    setInput(output);
    setOutput('');
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    toast({ title: 'Copied to clipboard!' });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
  };

  return (
    <div className="space-y-6">
      {/* Mode Selector Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-muted/60 border border-border">
        <div className="flex items-center gap-2">
          <Binary className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">Mode:</span>
          <span className="text-sm font-bold text-primary">
            {mode === 'textToBinary' ? 'Text ➔ Binary' : 'Binary ➔ Text'}
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSwap}
          className="font-medium gap-2 hover:bg-primary/10 transition-colors"
        >
          <ArrowRightLeft className="h-4 w-4" />
          Swap Conversion Direction
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-2">
          <Label htmlFor="input-box" className="font-semibold">
            {mode === 'textToBinary' ? 'Text Input' : 'Binary Input (separated by spaces)'}
          </Label>
          <Textarea
            id="input-box"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'textToBinary'
                ? 'Type or paste plain text here...'
                : 'e.g., 01001000 01100101 01101100 01101100 01101111'
            }
            className="min-h-[220px] font-mono text-sm"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="output-box" className="font-semibold">
            {mode === 'textToBinary' ? 'Binary Output' : 'Text Output'}
          </Label>
          <Textarea
            id="output-box"
            value={output}
            readOnly
            placeholder="Converted result will automatically appear here..."
            className="min-h-[220px] font-mono text-sm bg-muted/70"
          />
          <div className="flex justify-end gap-2 pt-1">
            <Button variant="outline" size="sm" onClick={handleCopy} disabled={!output}>
              {copied ? <Check className="mr-2 h-4 w-4 text-emerald-500" /> : <Copy className="mr-2 h-4 w-4" />}
              {copied ? 'Copied' : 'Copy Result'}
            </Button>
            <Button variant="destructive" size="sm" onClick={handleClear} disabled={!input && !output}>
              <Trash2 className="mr-2 h-4 w-4" /> Clear
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
