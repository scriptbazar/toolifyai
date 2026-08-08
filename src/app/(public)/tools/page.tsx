import { getTools } from '@/ai/flows/tool-management';
import { ToolsPageClient } from './_components/ToolsPageClient';
import type { Metadata } from 'next';
import { Sparkles, Zap, Wrench, Layers } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata: Metadata = {
  title: 'Explore 100+ AI & Web Tools | ToolifyAI',
  description: 'Discover our comprehensive suite of 100+ powerful and easy-to-use tools for AI generation, text, images, development, PDF, and more.',
};

export default async function ToolsDashboardPage({
  searchParams,
}: {
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const allTools = await getTools();

  return (
    <div className="relative min-h-screen bg-background pb-6">
      {/* Background Decorative Glow */}
      <div className="absolute inset-x-0 top-0 h-[450px] bg-gradient-to-b from-primary/10 via-primary/5 to-transparent pointer-events-none -z-10" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-primary/15 blur-[120px] rounded-full pointer-events-none -z-10" />

      {/* Hero Header Section */}
      <div className="container mx-auto px-4 pt-12 md:pt-16 pb-6">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs md:text-sm font-semibold tracking-wide shadow-sm">
            <Sparkles className="h-4 w-4 animate-pulse text-amber-500" />
            <span>100+ Next-Gen AI & Web Utilities</span>
          </div>

          <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">
            <span className="bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent">
              Supercharge Your
            </span>
            <br />
            <span className="bg-gradient-to-r from-violet-600 via-primary to-indigo-500 bg-clip-text text-transparent">
              Productivity
            </span>
            <span className="bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent">
              {' '}With Smart Tools
            </span>
          </h1>

          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            From cutting-edge Gemini AI generators to everyday image, PDF, and developer utilities — everything you need in one place.
          </p>
        </div>

        {/* Client Interactive Filter & Tool Grid */}
        <ToolsPageClient allTools={allTools} />
      </div>
    </div>
  );
}
