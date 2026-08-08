'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, MicOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface VoiceInputButtonProps {
  onTranscript: (text: string) => void;
  className?: string;
  size?: 'sm' | 'default' | 'icon';
}

export function VoiceInputButton({ onTranscript, className, size = 'sm' }: VoiceInputButtonProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
    }
  }, []);

  const toggleListening = () => {
    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      toast({
        title: 'Voice Input Not Supported',
        description: 'Your browser does not support Speech Recognition. Please try Chrome or Edge.',
        variant: 'destructive'
      });
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        toast({ title: 'Listening...', description: 'Speak clearly into your microphone.' });
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          onTranscript(transcript);
          toast({ title: 'Voice Input Captured!', description: `"${transcript}"` });
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        toast({ title: 'Speech Recognition Error', description: event.error, variant: 'destructive' });
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  if (!isSupported) return null;

  return (
    <Button
      type="button"
      variant={isListening ? 'destructive' : 'outline'}
      size={size}
      onClick={toggleListening}
      className={cn('gap-1.5 font-medium transition-all', isListening && 'animate-pulse', className)}
      title={isListening ? 'Stop Listening' : 'Voice Input (Dictate Text)'}
    >
      {isListening ? <MicOff className="h-4 w-4 text-white" /> : <Mic className="h-4 w-4 text-primary" />}
      {size !== 'icon' && (isListening ? 'Listening...' : 'Voice Input')}
    </Button>
  );
}
