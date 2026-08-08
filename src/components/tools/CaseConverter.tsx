
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, Download, Pilcrow, CaseUpper, CaseLower, CaseSensitive, FlipHorizontal, Baseline } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

import { VoiceInputButton } from '@/components/common/VoiceInputButton';

export function CaseConverter() {
  const [text, setText] = useState('');
  const { toast } = useToast();

  const handleVoiceTranscript = (speechText: string) => {
    setText(prev => (prev ? `${prev} ${speechText}` : speechText));
  };

  const toSentenceCase = () => {
    if (!text) return;
    const newText = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    setText(newText);
  };

  const toLowerCase = () => setText(text.toLowerCase());
  const toUpperCase = () => setText(text.toUpperCase());

  const toTitleCase = () => {
    if (!text) return;
    const newText = text.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    setText(newText);
  };

  const toAlternatingCase = () => {
    if (!text) return;
    const newText = text.split('').map((char, index) => 
        index % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
    ).join('');
    setText(newText);
  };

  const toInverseCase = () => {
    if (!text) return;
    const newText = text.split('').map(char => 
      char === char.toUpperCase() ? char.toLowerCase() : char.toUpperCase()
    ).join('');
    setText(newText);
  };


  const toCamelCase = () => {
    if (!text) return;
    const words = text.replace(/[^\w\s-]/g, '').split(/[\s_-]+/);
    const camel = words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    setText(camel);
  };

  const toSnakeCase = () => {
    if (!text) return;
    const words = text.replace(/[^\w\s-]/g, '').split(/[\s_-]+/);
    setText(words.map(w => w.toLowerCase()).join('_'));
  };

  const toKebabCase = () => {
    if (!text) return;
    const words = text.replace(/[^\w\s-]/g, '').split(/[\s_-]+/);
    setText(words.map(w => w.toLowerCase()).join('-'));
  };

  const toPascalCase = () => {
    if (!text) return;
    const words = text.replace(/[^\w\s-]/g, '').split(/[\s_-]+/);
    setText(words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(''));
  };

  const toConstantCase = () => {
    if (!text) return;
    const words = text.replace(/[^\w\s-]/g, '').split(/[\s_-]+/);
    setText(words.map(w => w.toUpperCase()).join('_'));
  };

  const toSlugify = () => {
    if (!text) return;
    setText(text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, ''));
  };

  const handleCopy = () => {
    if (!text) {
      toast({ title: 'Nothing to copy!', description: 'The text area is empty.', variant: 'destructive' });
      return;
    }
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied to clipboard!' });
  };
  
  const handleDownload = () => {
    if (!text) {
      toast({ title: 'Nothing to download!', description: 'The text area is empty.', variant: 'destructive' });
      return;
    }
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'converted-text.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    setText('');
    toast({ title: 'Text cleared!' });
  };

  const words = text.match(/\b[\w'-]+\b/g) || [];
  const wordCount = words.length;
  const charCount = text.length;
  const sentenceCount = text.trim() === '' ? 0 : (text.match(/[^.!?]+[.!?]+/g) || [text]).length;
  const paragraphCount = text.split(/\n+/).filter(p => p.trim() !== '').length;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="text-input" className="font-bold">Your Text</Label>
          <VoiceInputButton onTranscript={handleVoiceTranscript} size="sm" />
        </div>
        <Textarea
          id="text-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type, paste, or click 'Voice Input' to speak your text..."
          className="min-h-[200px] resize-y text-base p-4 rounded-xl border-2 focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-3 border-2 rounded-xl text-center bg-card shadow-sm">
            <span className="font-black text-xl text-primary">{wordCount}</span>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Words</p>
        </div>
        <div className="p-3 border-2 rounded-xl text-center bg-card shadow-sm">
            <span className="font-black text-xl text-primary">{charCount}</span>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Characters</p>
        </div>
        <div className="p-3 border-2 rounded-xl text-center bg-card shadow-sm">
            <span className="font-black text-xl text-primary">{sentenceCount}</span>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Sentences</p>
        </div>
        <div className="p-3 border-2 rounded-xl text-center bg-card shadow-sm">
            <span className="font-black text-xl text-primary">{paragraphCount}</span>
            <p className="text-xs font-semibold text-muted-foreground uppercase">Paragraphs</p>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase text-muted-foreground">Standard Case Conversions</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          <Button onClick={toSentenceCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><CaseSensitive className="mr-1.5 h-4 w-4" />Sentence case</Button>
          <Button onClick={toLowerCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><CaseLower className="mr-1.5 h-4 w-4" />lowercase</Button>
          <Button onClick={toUpperCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><CaseUpper className="mr-1.5 h-4 w-4" />UPPERCASE</Button>
          <Button onClick={toTitleCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><Baseline className="mr-1.5 h-4 w-4" />Title Case</Button>
          <Button onClick={toAlternatingCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><Pilcrow className="mr-1.5 h-4 w-4" />aLtErNaTiNg</Button>
          <Button onClick={toInverseCase} variant="outline" size="sm" className="rounded-xl font-bold text-xs"><FlipHorizontal className="mr-1.5 h-4 w-4" />iNVERSE cASE</Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase text-primary">Developer Code Cases</Label>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          <Button onClick={toCamelCase} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">camelCase</Button>
          <Button onClick={toSnakeCase} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">snake_case</Button>
          <Button onClick={toKebabCase} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">kebab-case</Button>
          <Button onClick={toPascalCase} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">PascalCase</Button>
          <Button onClick={toConstantCase} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">CONSTANT_CASE</Button>
          <Button onClick={toSlugify} variant="secondary" size="sm" className="rounded-xl font-bold text-xs">slugify-url</Button>
        </div>
      </div>
       <div className="flex flex-wrap items-center justify-end gap-2 pt-4 border-t">
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={handleDownload} title="Download as .txt">
            <Download className="h-4 w-4" />
            <span className="sr-only">Download</span>
          </Button>
          <Button variant="outline" size="icon" onClick={handleCopy} title="Copy to clipboard">
            <Copy className="h-4 w-4" />
            <span className="sr-only">Copy</span>
          </Button>
          <Button variant="destructive" size="icon" onClick={handleClear} title="Clear text">
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">Clear</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
