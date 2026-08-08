'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Download, Loader2, Image as ImageIcon, Copy, RefreshCw, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { generateImage } from '@/ai/flows/media-management';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const samplePrompts = [
  "A futuristic cyberpunk city with glowing neon lights and flying cars at night",
  "A cute majestic golden retriever puppy wearing an astronaut suit on Mars",
  "Photorealistic portrait of an ancient fantasy wizard holding a glowing crystal orb",
  "Serene Japanese garden in spring with cherry blossom trees and a koi fish pond",
];

const artStyles = [
  { id: 'photorealistic', label: 'Photorealistic', icon: '📷' },
  { id: 'anime', label: 'Anime / Digital Art', icon: '🎨' },
  { id: '3d-render', label: '3D Render', icon: '🧊' },
  { id: 'cyberpunk', label: 'Cyberpunk', icon: '🌃' },
  { id: 'cinematic', label: 'Cinematic', icon: '🎬' },
];

const aspectRatios = [
  { id: '1:1', label: '1:1 Square', desc: 'Instagram Post', icon: '⏹️' },
  { id: '16:9', label: '16:9 Landscape', desc: 'YouTube / Banner', icon: '🖼️' },
  { id: '9:16', label: '9:16 Portrait', desc: 'Mobile / Story', icon: '📱' },
  { id: '4:3', label: '4:3 Standard', desc: 'Presentation', icon: '📺' },
];

export function AiImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('photorealistic');
  const [selectedRatio, setSelectedRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast({
        title: 'Prompt Required',
        description: 'Please enter a description for the image you want to generate.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);
    try {
      const fullPrompt = `${prompt}, ${selectedStyle} style, high quality, 8k resolution, detailed`;
      const result = await generateImage({
        promptText: fullPrompt,
        userId: user?.uid || 'guest',
        aspectRatio: selectedRatio,
      });

      if (result?.imageDataUri) {
        setGeneratedImageUrl(result.imageDataUri);
        toast({
          title: 'Image Generated!',
          description: 'Your AI image has been created successfully.',
        });
      } else {
        throw new Error('Image URI not returned');
      }
    } catch (error: any) {
      console.error('Image generation error:', error);
      toast({
        title: 'Generation Failed',
        description: error?.message || 'Could not generate image. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedImageUrl) return;
    const link = document.createElement('a');
    link.href = generatedImageUrl;
    link.download = `ai-generated-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Top Header Card */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-semibold">
          <Sparkles className="h-4 w-4 animate-pulse text-amber-500" />
          <span>Powered by Gemini AI Engine</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">AI Image Generator</h1>
        <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto">
          Turn your imagination into stunning visual artwork in seconds. Just type what you want to see!
        </p>
      </div>

      <div className="flex flex-col space-y-8 max-w-3xl mx-auto">
        {/* Top Control Panel */}
        <Card className="border-2 shadow-md w-full">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              Prompt &amp; Settings
            </CardTitle>
            <CardDescription>Describe your image in detail and choose your preferred aspect ratio.</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Prompt Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Describe Your Image</label>
              <Textarea
                placeholder="e.g. A majestic golden lion with glowing blue eyes wearing a royal crown..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={4}
                className="resize-none text-sm p-4 rounded-xl border-2 focus:border-primary"
              />
            </div>

            {/* Quick Sample Prompts */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Try Sample Prompts</label>
              <div className="flex flex-wrap gap-2">
                {samplePrompts.map((sample, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    onClick={() => setPrompt(sample)}
                    className="cursor-pointer hover:bg-primary/10 hover:text-primary transition-colors text-[11px] py-1 px-2.5 rounded-lg border-muted"
                  >
                    + {sample.substring(0, 32)}...
                  </Badge>
                ))}
              </div>
            </div>

            {/* Aspect Ratio Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Aspect Ratio</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {aspectRatios.map((ratio) => (
                  <button
                    key={ratio.id}
                    type="button"
                    onClick={() => setSelectedRatio(ratio.id)}
                    className={cn(
                      "flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-semibold transition-all text-center gap-1",
                      selectedRatio === ratio.id
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-card text-muted-foreground border-muted hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <span className="text-base">{ratio.icon}</span>
                    <span className="font-bold">{ratio.label}</span>
                    <span className="text-[10px] opacity-80">{ratio.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Art Style Presets */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-muted-foreground">Choose Art Style</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {artStyles.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    onClick={() => setSelectedStyle(style.id)}
                    className={cn(
                      "flex items-center gap-2 p-2.5 rounded-xl border text-xs font-semibold transition-all text-left",
                      selectedStyle === style.id
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-card text-muted-foreground border-muted hover:border-primary/40 hover:text-foreground"
                    )}
                  >
                    <span>{style.icon}</span>
                    <span className="truncate">{style.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Generate Button */}
            <Button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              size="lg"
              className="w-full h-12 rounded-xl font-bold text-base shadow-lg shadow-primary/25 active:scale-[0.98] transition-all"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating AI Image...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5 text-amber-400" />
                  Generate Image Now
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Bottom Output Preview - SHOWN DIRECTLY BELOW WHEN GENERATING OR GENERATED */}
        {(isGenerating || generatedImageUrl) && (
          <Card className="w-full border-2 shadow-md flex flex-col justify-between animate-in fade-in slide-in-from-bottom-4 duration-300">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-primary" />
                Generated Result
              </CardTitle>
              <CardDescription>Your high-resolution AI generated artwork is ready below.</CardDescription>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 min-h-[350px]">
              {isGenerating ? (
                <div className="text-center space-y-4 my-auto">
                  <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                  <p className="text-sm font-semibold text-muted-foreground animate-pulse">
                    Creating artwork with AI...
                  </p>
                </div>
              ) : generatedImageUrl ? (
                <div className="w-full space-y-4 my-auto text-center">
                  <div className="relative rounded-2xl overflow-hidden border-2 border-muted shadow-xl bg-card max-h-[500px] flex items-center justify-center">
                    <img
                      src={generatedImageUrl}
                      alt="AI Generated Artwork"
                      className="max-h-[480px] w-full object-contain rounded-xl"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <Button onClick={handleDownload} variant="default" className="rounded-xl font-bold">
                      <Download className="mr-2 h-4 w-4" />
                      Download PNG
                    </Button>
                    <Button onClick={handleGenerate} variant="outline" className="rounded-xl font-bold">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Regenerate
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
