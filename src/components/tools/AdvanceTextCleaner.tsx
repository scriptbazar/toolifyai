
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function AdvanceTextCleaner() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const { toast } = useToast();

  const handleCleanText = () => {
    if (!inputText.trim()) {
      toast({ title: "Input is empty!", description: "Please enter some text to clean.", variant: "destructive" });
      return;
    }

    let cleanedText = inputText;

    // LaTeX commands
    cleanedText = cleanedText.replace(/\\text\{[^\}]*\}/g, '');
    cleanedText = cleanedText.replace(/\\[a-zA-Z]+(\s|{.*})?/g, '');
    
    // Math symbols
    cleanedText = cleanedText.replace(/\$\$|\$/g, '');

    // Formatting markers like **
    cleanedText = cleanedText.replace(/\*\*/g, '');
    
    // Unnecessary brackets
    cleanedText = cleanedText.replace(/\{|\}/g, '');

    // Whitespace optimization
    cleanedText = cleanedText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');
      
    cleanedText = cleanedText.replace(/\s+/g, ' ');
    cleanedText = cleanedText.replace(/\s+([.,;:—])/g, '$1');

    setOutputText(cleanedText);
    toast({ title: 'Text Cleaned!', description: 'Unnecessary code and formatting have been removed.' });
  };

  const handleRemoveDuplicates = () => {
    const source = outputText || inputText;
    if (!source.trim()) return;
    const lines = source.split('\n');
    const uniqueLines = Array.from(new Set(lines));
    setOutputText(uniqueLines.join('\n'));
    toast({ title: 'Duplicates Removed!', description: `Reduced from ${lines.length} to ${uniqueLines.length} unique lines.` });
  };

  const handleSortAlphabetically = () => {
    const source = outputText || inputText;
    if (!source.trim()) return;
    const sorted = source.split('\n').filter(l => l.trim().length > 0).sort((a, b) => a.localeCompare(b));
    setOutputText(sorted.join('\n'));
    toast({ title: 'Sorted Alphabetically!', description: 'Lines sorted A to Z.' });
  };

  const handleStripHtml = () => {
    const source = outputText || inputText;
    if (!source.trim()) return;
    const stripped = source.replace(/<[^>]*>/g, '');
    setOutputText(stripped);
    toast({ title: 'HTML Stripped!', description: 'All HTML tags have been removed.' });
  };

  const handleCopy = () => {
    if (!outputText) {
      toast({ title: 'Nothing to copy!', variant: 'destructive' });
      return;
    }
    navigator.clipboard.writeText(outputText);
    toast({ title: 'Clean text copied to clipboard!' });
  };

  const handleClear = () => {
    setInputText('');
    setOutputText('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <Card className="border-2 shadow-md">
        <CardHeader>
            <CardTitle>Paste Formatted / Coded Text</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <Textarea
              id="input-text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your formatted text, code, or list here..."
              className="min-h-[280px] resize-y text-base p-4 rounded-xl border-2 focus:border-primary"
            />
            <Button onClick={handleCleanText} size="lg" className="w-full font-bold rounded-xl shadow-md">
                <Wand2 className="mr-2 h-4 w-4" /> Auto Clean &amp; Format Text
            </Button>
        </CardContent>
      </Card>
      
      <Card className="border-2 shadow-md">
         <CardHeader>
            <CardTitle>Clean Output &amp; Tools</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
            <Textarea
                id="output-text"
                value={outputText}
                readOnly
                placeholder="Cleaned text will appear here..."
                className="min-h-[280px] resize-y bg-muted/60 text-base p-4 rounded-xl border-2"
            />

             {/* Power Clean Action Buttons */}
             <div className="grid grid-cols-3 gap-2">
                <Button onClick={handleRemoveDuplicates} variant="outline" size="sm" className="rounded-xl text-xs font-bold">
                  Remove Dupes
                </Button>
                <Button onClick={handleSortAlphabetically} variant="outline" size="sm" className="rounded-xl text-xs font-bold">
                  Sort A-Z
                </Button>
                <Button onClick={handleStripHtml} variant="outline" size="sm" className="rounded-xl text-xs font-bold">
                  Strip HTML
                </Button>
             </div>

             <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t">
                <Button onClick={handleCopy} disabled={!outputText} className="w-full rounded-xl font-bold">
                    <Copy className="mr-2 h-4 w-4" /> Copy Clean Text
                </Button>
                <Button variant="destructive" onClick={handleClear} disabled={!inputText && !outputText} className="w-full rounded-xl font-bold">
                    <Trash2 className="mr-2 h-4 w-4" /> Clear All
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default AdvanceTextCleaner;
