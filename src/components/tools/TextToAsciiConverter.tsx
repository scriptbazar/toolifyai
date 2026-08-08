
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, ArrowRightLeft, Check, Code } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function TextToAsciiConverter({ initialMode = 'textToAscii' }: { initialMode?: 'textToAscii' | 'asciiToText' }) {
  const [mode, setMode] = useState<'textToAscii' | 'asciiToText'>(initialMode);
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [separator, setSeparator] = useState(' ');
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!input.trim()) {
      setOutput('');
      return;
    }

    try {
      if (mode === 'textToAscii') {
        const ascii = input
          .split('')
          .map(char => char.charCodeAt(0))
          .join(separator);
        setOutput(ascii);
      } else {
        const text = input
          .trim()
          .split(/[\s,;]+/)
          .filter(code => code !== '')
          .map(code => {
            const num = parseInt(code, 10);
            return isNaN(num) ? '' : String.fromCharCode(num);
          })
          .join('');
        setOutput(text);
      }
    } catch (e) {
      setOutput('Invalid input format');
    }
  }, [input, mode, separator]);

  const handleSwap = () => {
    const nextMode = mode === 'textToAscii' ? 'asciiToText' : 'textToAscii';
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
          <Code className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">Mode:</span>
          <span className="text-sm font-bold text-primary">
            {mode === 'textToAscii' ? 'Text ➔ ASCII' : 'ASCII ➔ Text'}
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
          <Label htmlFor="ascii-input-box" className="font-semibold">
            {mode === 'textToAscii' ? 'Text Input' : 'ASCII Code Input (numbers)'}
          </Label>
          <Textarea
            id="ascii-input-box"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'textToAscii'
                ? 'Type or paste plain text here...'
                : 'e.g., 72 101 108 108 111'
            }
            className="min-h-[220px] font-mono text-sm"
          />

          {mode === 'textToAscii' && (
            <div className="flex items-center gap-2 pt-2">
              <Label htmlFor="separator-select" className="text-sm font-medium">
                Separator:
              </Label>
              <select
                id="separator-select"
                value={separator}
                onChange={(e) => setSeparator(e.target.value)}
                className="p-1.5 text-sm border rounded-md bg-background"
              >
                <option value=" ">Space</option>
                <option value=",">Comma</option>
                <option value=";">Semicolon</option>
              </select>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="ascii-output-box" className="font-semibold">
            {mode === 'textToAscii' ? 'ASCII Output' : 'Text Output'}
          </Label>
          <Textarea
            id="ascii-output-box"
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

    