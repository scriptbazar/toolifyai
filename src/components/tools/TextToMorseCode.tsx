'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Copy, Trash2, Volume2, Lightbulb, Pause, Play } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { morseCodeMap } from '@/lib/morse-code';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/card';
import { cn } from '@/lib/utils';
import { Slider } from '../ui/slider';

export function TextToMorseCode() {
  const [textInput, setTextInput] = useState('');
  const [morseOutput, setMorseOutput] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [wpm, setWpm] = useState(20);
  const audioContextRef = useRef<AudioContext | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const playingRef = useRef(false);
  const { toast } = useToast();

  useEffect(() => {
    translateToMorse();
    return () => {
      stopPlayback();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textInput]);

  const translateToMorse = () => {
    const morse = textInput
      .toUpperCase()
      .split('')
      .map(char => {
        if (morseCodeMap[char]) {
          return morseCodeMap[char];
        } else if (char === ' ') {
          return '/';
        }
        return '';
      })
      .join(' ')
      .replace(/ \/ /g, '/');
    setMorseOutput(morse);
  };

  const sleep = (ms: number) => {
    return new Promise<void>(resolve => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(resolve, ms);
    });
  };

  const playToneDirect = (durationInSeconds: number) => {
    return new Promise<void>((resolve) => {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
          audioContextRef.current = new AudioContextClass();
        }
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume();
        }

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, ctx.currentTime);

        const now = ctx.currentTime;
        const attack = 0.005;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.5, now + attack);
        gain.gain.setValueAtTime(0.5, now + durationInSeconds - attack);
        gain.gain.linearRampToValueAtTime(0, now + durationInSeconds);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + durationInSeconds);

        setTimeout(() => {
          resolve();
        }, durationInSeconds * 1000);
      } catch (err) {
        console.error('Audio playback error:', err);
        resolve();
      }
    });
  };

  const playMorseCode = async () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    if (!morseOutput.trim()) {
      toast({ title: 'Enter text to play Morse code audio.', variant: 'destructive' });
      return;
    }

    setIsPlaying(true);
    playingRef.current = true;

    const dotSec = 1.2 / wpm;
    const dashSec = dotSec * 3;
    const symbolGapMs = dotSec * 1000;
    const letterGapMs = dotSec * 3 * 1000;
    const wordGapMs = dotSec * 7 * 1000;

    for (const char of morseOutput) {
      if (!playingRef.current) break;

      if (char === '.') {
        setIsFlashing(true);
        await playToneDirect(dotSec);
        setIsFlashing(false);
      } else if (char === '-') {
        setIsFlashing(true);
        await playToneDirect(dashSec);
        setIsFlashing(false);
      } else if (char === ' ') {
        await sleep(letterGapMs);
      } else if (char === '/') {
        await sleep(wordGapMs);
      }

      await sleep(symbolGapMs);
    }

    stopPlayback();
  };

  const stopPlayback = () => {
    playingRef.current = false;
    setIsPlaying(false);
    setIsFlashing(false);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const handleCopy = () => {
    if (!morseOutput) return;
    navigator.clipboard.writeText(morseOutput);
    toast({ title: 'Copied to clipboard!' });
  };

  const handleClear = () => {
    stopPlayback();
    setTextInput('');
    setMorseOutput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="text-input">Text to Translate</Label>
          <Textarea
            id="text-input"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Enter text here..."
            className="min-h-[250px]"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="destructive" onClick={handleClear} disabled={!textInput}>
            <Trash2 className="mr-2 h-4 w-4" /> Clear
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="morse-output">Morse Code Output</Label>
          <Textarea
            id="morse-output"
            value={morseOutput}
            readOnly
            placeholder=".... . .-.. .-.. --- / .-- --- .-. .-.. -.."
            className="min-h-[250px] bg-muted font-mono"
          />
        </div>
        <div className="flex justify-between items-center gap-4">
          <Button variant="outline" onClick={handleCopy} disabled={!morseOutput} className="flex-1">
            <Copy className="mr-2 h-4 w-4" /> Copy
          </Button>
          <Button onClick={playMorseCode} disabled={!morseOutput} className="flex-1">
            {isPlaying ? <Pause className="mr-2 h-4 w-4" /> : <Volume2 className="mr-2 h-4 w-4" />}
            {isPlaying ? 'Stop' : 'Play Sound'}
          </Button>
        </div>
      </div>

      <div className="lg:col-span-2">
        <Card>
          <CardHeader className="p-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Lightbulb className="h-5 w-5" /> Visual Signal
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="w-full h-16 rounded-md flex items-center justify-center bg-muted">
              <div
                className={cn(
                  "w-12 h-12 rounded-full transition-colors",
                  isFlashing ? 'bg-yellow-300 shadow-[0_0_20px_#fde047]' : 'bg-foreground/20'
                )}
              />
            </div>
            <div className="space-y-2 mt-4">
              <Label>Speed: {wpm} WPM</Label>
              <Slider value={[wpm]} onValueChange={([val]) => setWpm(val)} min={5} max={40} step={1} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
