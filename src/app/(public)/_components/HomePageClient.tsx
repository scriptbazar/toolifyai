'use client';

import { Button } from '@/components/ui/button';
import { toolCategories } from '@/lib/constants';
import {
  ArrowRight, Sparkles, Zap, ShieldCheck, Star, CheckCircle2,
  TrendingUp, Users, Wrench, Gem, Bot, Wand2, LifeBuoy,
  MousePointerClick, Layers, Play, ChevronRight
} from 'lucide-react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { BlogPostCard } from '@/components/common/BlogPostCard';
import * as Icons from 'lucide-react';
import { CategoryCard } from '@/components/tools/CategoryCard';
import { type Post } from '@/ai/flows/blog-management.types';
import { type Review } from '@/ai/flows/review-management.types';
import { type HomepageSettings } from '@/ai/flows/settings-management.types';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

import { HomeLiveSandbox } from '@/components/home/HomeLiveSandbox';

const Testimonials = dynamic(
  () => import('@/app/(public)/_components/Testimonials').then(mod => mod.Testimonials),
  { loading: () => <Skeleton className="h-96 w-full" /> }
);

interface HomePageClientProps {
  testimonials: Review[];
  steps: HomepageSettings['steps'];
  features: HomepageSettings['features'];
  latestPosts: Post[];
}

const stats = [
  { value: '160+', label: 'Smart Tools', icon: Wrench, color: 'text-violet-500', bg: 'bg-violet-500/10' },
  { value: '50k+', label: 'Active Users', icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
  { value: '99.9%', label: 'Uptime', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  { value: '4.9★', label: 'Rating', icon: Star, color: 'text-rose-500', bg: 'bg-rose-500/10' },
];

export function HomePageClient({ testimonials, steps, features, latestPosts }: HomePageClientProps) {
  const defaultFeatures = [
    { title: "High-Quality Output", description: "Crisp, clear, accurate results every time without compromising quality.", icon: "Gem" },
    { title: "User-Friendly Design", description: "Intuitive interface designed for everyone — no technical skill needed.", icon: "MousePointerClick" },
    { title: "AI-Powered Tools", description: "Harness the power of AI to automate tasks and unlock creative possibilities.", icon: "Bot" },
    { title: "Secure & Reliable", description: "Your data stays safe with enterprise-grade security and reliable infrastructure.", icon: "ShieldCheck" },
    { title: "24/7 Availability", description: "Access all tools anytime, anywhere from any device around the clock.", icon: "LifeBuoy" },
    { title: "Wide Tool Range", description: "From content creation to developer utilities — everything in one platform.", icon: "Wand2" },
    { title: "Lightning Fast", description: "Optimized serverless architecture ensures sub-second processing speeds.", icon: "Zap" },
    { title: "Free Access", description: "Enjoy essential utilities completely free with optional Pro upgrades.", icon: "Sparkles" },
  ];

  const resolvedFeatures = (features && features.length > 0)
    ? features.map((f) => {
        if (f.title === 'Community' || f.title === 'Community Chat') {
          return { ...f, icon: 'Zap', title: 'Lightning Fast', description: 'Optimized serverless architecture ensures sub-second processing speeds.' };
        }
        if (f.title === 'Live Chat' || f.title === 'Live Chat Support') {
          return { ...f, icon: 'Sparkles', title: 'Free Access', description: 'Enjoy essential utilities completely free with optional Pro upgrades.' };
        }
        return f;
      })
    : defaultFeatures;

  const defaultSteps = [
    { title: "Select a Tool", description: "Pick from 160+ utilities for AI, images, PDF, and developer tools.", icon: "Wrench" },
    { title: "Input Your Data", description: "Upload a file, paste text, or enter your prompt or requirements.", icon: "Layers" },
    { title: "Process Instantly", description: "High-speed cloud engines process your task in milliseconds.", icon: "Zap" },
    { title: "Download & Share", description: "Get your output instantly — zero watermarks, zero waiting.", icon: "CheckCircle2" },
  ];

  const resolvedSteps = (steps && steps.length > 0) ? steps : defaultSteps;

  return (
    <div className="relative overflow-hidden bg-background">

      {/* ── BACKGROUND GLOWS ── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[600px] bg-primary/20 blur-[120px] rounded-full opacity-60" />
        <div className="absolute top-1/2 -right-60 w-[500px] h-[500px] bg-violet-500/15 blur-[100px] rounded-full" />
        <div className="absolute bottom-0 -left-40 w-[400px] h-[400px] bg-blue-500/10 blur-[100px] rounded-full" />
      </div>

      {/* ══════════════════════════════════════════
           HERO SECTION (REDESIGNED)
      ══════════════════════════════════════════ */}
      <section className="relative pt-12 md:pt-20 pb-12 md:pb-16 overflow-hidden">
        {/* Hero Background Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none -z-10" />

        <div className="container mx-auto px-4 text-center">

          {/* Glowing Top Badge */}
          <div className="flex justify-center mb-6 md:mb-8">
            <Link
              href="/tools"
              className="group inline-flex items-center gap-2.5 px-4 sm:px-5 py-2 rounded-full bg-primary/10 hover:bg-primary/15 border border-primary/25 text-primary text-xs sm:text-sm font-semibold shadow-lg shadow-primary/10 transition-all duration-300 hover:scale-105 backdrop-blur-md"
            >
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
              <span className="tracking-tight">160+ Next-Gen AI & Web Utilities Platform</span>
              <ChevronRight className="h-4 w-4 opacity-70 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-5xl md:text-6xl lg:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-[1.1]">
            <span className="bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent">
              Supercharge Your
            </span>
            <br />
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-violet-600 via-primary to-indigo-500 bg-clip-text text-transparent bg-[length:200%] animate-[gradient_5s_ease_infinite]">
                Digital Workflow
              </span>
            </span>
            <span className="bg-gradient-to-b from-foreground via-foreground/90 to-foreground/60 bg-clip-text text-transparent">
              {' '}With Smart AI
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-6 text-center max-w-2xl mx-auto text-sm sm:text-lg md:text-xl text-muted-foreground leading-relaxed">
            Instant access to 160+ free online AI generators, developer utilities, PDF tools, and image converters — no setup or registration required.
          </p>

          {/* CTAs */}
          <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4 w-full sm:w-auto px-4 sm:px-0">
            {/* Primary CTA */}
            <Link
              href="/tools"
              className="group relative inline-flex w-full sm:w-auto items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-violet-600 to-indigo-600 bg-[length:200%] px-8 py-4 text-base font-bold text-white shadow-xl shadow-primary/35 transition-all duration-500 hover:shadow-primary/50 hover:scale-[1.03] hover:bg-right"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-1000 group-hover:translate-x-full" />
              Explore All 160+ Tools
              <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            {/* Secondary CTA */}
            <Link
              href="/tools/ai-image-generator"
              className="group relative inline-flex w-full sm:w-auto items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-primary/30 bg-card/80 px-8 py-4 text-base font-semibold text-foreground shadow-sm backdrop-blur-md transition-all duration-300 hover:border-primary/70 hover:bg-primary/5 hover:shadow-md hover:scale-[1.03]"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-white" />
              </span>
              Try AI Image Generator
            </Link>
          </div>

          {/* Floating Trust Signals */}
          <div className="mt-8 sm:mt-10 flex flex-wrap justify-center gap-2.5 sm:gap-3">
            {[
              { text: 'No signup required', icon: CheckCircle2, color: 'text-emerald-500' },
              { text: '100% Free Forever', icon: CheckCircle2, color: 'text-emerald-500' },
              { text: '160+ Utilities', icon: CheckCircle2, color: 'text-sky-500' },
              { text: 'Gemini AI Powered', icon: CheckCircle2, color: 'text-amber-500' },
            ].map(item => (
              <span
                key={item.text}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-muted/60 border border-border/80 text-xs text-muted-foreground font-medium backdrop-blur-md shadow-2xs hover:bg-muted/80 transition-colors"
              >
                <item.icon className={`h-3.5 w-3.5 ${item.color}`} />
                {item.text}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           STATS STRIP
      ══════════════════════════════════════════ */}
      <section className="py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-card border border-border/60 shadow-sm hover:shadow-md transition-shadow">
                <span className={`flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl ${s.bg}`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </span>
                <div>
                  <p className={`text-xl sm:text-2xl font-black ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-muted-foreground font-medium">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           CATEGORY BROWSE
      ══════════════════════════════════════════ */}
      <section className="relative py-12 md:py-20 overflow-hidden">
        {/* Decorative Ambient Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-gradient-to-r from-violet-500/10 via-primary/10 to-indigo-500/10 blur-[100px] rounded-full pointer-events-none -z-10" />

        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-14 space-y-3 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs font-bold uppercase tracking-widest shadow-sm backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
              <span>Browse by Category</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15]">
              Find the Right Tool,{' '}
              <span className="bg-gradient-to-r from-primary via-violet-500 to-indigo-500 bg-clip-text text-transparent">
                Fast & Effortless
              </span>
            </h2>

            <p className="text-sm md:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Explore 160+ smart utilities neatly organized into specialized categories. Click any topic to start generating, editing, or converting.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 max-w-6xl mx-auto">
            {toolCategories.filter(c => !['miscellaneous'].includes(c.id)).map(category => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           HOW IT WORKS — 4 STEPS
      ══════════════════════════════════════════ */}
      <section className="py-10 md:py-16 bg-gradient-to-b from-muted/30 via-muted/20 to-transparent border-t border-muted">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 space-y-2">
            <Badge variant="secondary" className="px-4 py-1 text-xs font-bold uppercase tracking-wider">
              Simple Workflow
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              Get Started in{' '}
              <span className="bg-gradient-to-r from-primary via-violet-500 to-indigo-500 bg-clip-text text-transparent">
                4 Easy Steps
              </span>
            </h2>
            <p className="max-w-xl mx-auto text-muted-foreground text-sm sm:text-base">
              No complex setup. Access any tool instantly and complete your task in seconds.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-2 lg:grid-cols-4 max-w-6xl mx-auto relative">
            {/* Connector line on desktop */}
            <div className="hidden lg:block absolute top-10 left-[14%] right-[14%] h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

            {resolvedSteps.map((step, index) => {
              const Icon = (Icons as any)[step.icon] || Icons.HelpCircle;
              return (
                <div key={index} className="group relative flex flex-col items-center text-center p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-3xl bg-card border-2 border-muted hover:border-primary/50 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                  {/* Step number bubble */}
                  <div className="relative mb-4 sm:mb-6">
                    <div className="flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 group-hover:from-primary/30 group-hover:to-primary/10 transition-all duration-300">
                      <Icon className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                    </div>
                    <span className="absolute -top-2 -right-2 flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded-full bg-primary text-[10px] sm:text-xs font-black text-primary-foreground shadow-md">
                      {index + 1}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-lg font-bold mb-1 sm:mb-2">{step.title}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{step.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           LIVE INTERACTIVE TOOL SANDBOX WIDGET
      ══════════════════════════════════════════ */}
      <HomeLiveSandbox />

      {/* ══════════════════════════════════════════
           FEATURES BENTO GRID
      ══════════════════════════════════════════ */}
      <section id="features" className="py-10 md:py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 space-y-2">
            <Badge variant="secondary" className="px-4 py-1 text-xs font-bold uppercase tracking-wider">
              Platform Advantages
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              Why Professionals Choose{' '}
              <span className="bg-gradient-to-r from-violet-600 via-primary to-indigo-500 bg-clip-text text-transparent">
                ToolifyAI
              </span>
            </h2>
            <p className="max-w-xl mx-auto text-muted-foreground text-sm sm:text-base">
              Built for creators, developers, marketers, and students who demand speed, privacy, and precision.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 max-w-6xl mx-auto">
            {resolvedFeatures.map((feature, index) => {
              const Icon = (Icons as any)[feature.icon] || Icons.HelpCircle;
              const colors = [
                { bg: 'bg-violet-100 dark:bg-violet-900/30', icon: 'text-violet-600 dark:text-violet-400', border: 'hover:border-violet-300 dark:hover:border-violet-600' },
                { bg: 'bg-blue-100 dark:bg-blue-900/30', icon: 'text-blue-600 dark:text-blue-400', border: 'hover:border-blue-300 dark:hover:border-blue-600' },
                { bg: 'bg-amber-100 dark:bg-amber-900/30', icon: 'text-amber-600 dark:text-amber-400', border: 'hover:border-amber-300 dark:hover:border-amber-600' },
                { bg: 'bg-green-100 dark:bg-green-900/30', icon: 'text-green-600 dark:text-green-400', border: 'hover:border-green-300 dark:hover:border-green-600' },
                { bg: 'bg-rose-100 dark:bg-rose-900/30', icon: 'text-rose-600 dark:text-rose-400', border: 'hover:border-rose-300 dark:hover:border-rose-600' },
                { bg: 'bg-cyan-100 dark:bg-cyan-900/30', icon: 'text-cyan-600 dark:text-cyan-400', border: 'hover:border-cyan-300 dark:hover:border-cyan-600' },
                { bg: 'bg-orange-100 dark:bg-orange-900/30', icon: 'text-orange-600 dark:text-orange-400', border: 'hover:border-orange-300 dark:hover:border-orange-600' },
                { bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/30', icon: 'text-fuchsia-600 dark:text-fuchsia-400', border: 'hover:border-fuchsia-300 dark:hover:border-fuchsia-600' },
              ];
              const c = colors[index % colors.length];
              return (
                <div key={index} className={`group p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-card border-2 border-muted ${c.border} shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}>
                  <div className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg sm:rounded-xl ${c.bg} mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`h-5 w-5 sm:h-6 sm:w-6 ${c.icon}`} />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold mb-1 sm:mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-xs sm:text-sm leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-8">
            <Button asChild size="lg" className="rounded-2xl shadow-lg shadow-primary/20 font-bold px-10 hover:shadow-primary/40 hover:scale-105 transition-all duration-300">
              <Link href="/tools">
                Explore All 160+ Tools <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
           TESTIMONIALS
      ══════════════════════════════════════════ */}
      {testimonials.length > 0 && (
        <section className="py-10 md:py-14 bg-gradient-to-b from-muted/20 to-transparent border-t border-muted">
          <div className="container mx-auto px-4 text-center mb-8">
            <Badge variant="secondary" className="px-4 py-1 text-xs font-bold uppercase tracking-wider mb-4">
              Wall of Love
            </Badge>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
              Loved by{' '}
              <span className="bg-gradient-to-r from-amber-500 via-rose-500 to-violet-600 bg-clip-text text-transparent">
                Professionals Worldwide
              </span>
            </h2>
            <p className="mt-3 max-w-xl mx-auto text-muted-foreground text-sm sm:text-base">
              See what creators, developers, and designers say about their experience with ToolifyAI.
            </p>
          </div>
          <Testimonials testimonials={testimonials} />
        </section>
      )}

      {/* ══════════════════════════════════════════
           LATEST BLOG POSTS
      ══════════════════════════════════════════ */}
      {latestPosts.length > 0 && (
        <section className="py-10 md:py-14">
          <div className="container mx-auto px-4">
            <div className="text-center mb-8 space-y-2">
              <Badge variant="secondary" className="px-4 py-1 text-xs font-bold uppercase tracking-wider">
                Latest Updates
              </Badge>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight">
                From Our{' '}
                <span className="bg-gradient-to-r from-sky-500 to-indigo-500 bg-clip-text text-transparent">
                  Blog
                </span>
              </h2>
              <p className="max-w-xl mx-auto text-muted-foreground text-sm sm:text-base">
                Discover tutorials, product updates, and productivity guides.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {latestPosts.map((post) => (
                <BlogPostCard
                  key={post.id}
                  category={post.category}
                  title={post.title}
                  description={post.content.substring(0, 110) + '...'}
                  imageUrl={post.imageUrl || '/placeholder.png'}
                  imageHint={post.imageHint || ''}
                  href={`/blog/${post.slug}`}
                />
              ))}
            </div>
            <div className="text-center mt-8">
              <Button asChild size="lg" variant="outline" className="rounded-2xl border-2 font-bold px-10 hover:bg-primary/5 transition-all">
                <Link href="/blog">View All Articles <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════
           BOTTOM CTA BANNER
      ══════════════════════════════════════════ */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-violet-600 to-primary/80 text-white shadow-2xl shadow-primary/40 p-10 md:p-16 text-center">
            {/* Decorative blobs inside CTA */}
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-16 -left-16 w-56 h-56 bg-white/10 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-semibold backdrop-blur-sm">
                <Zap className="h-4 w-4 text-amber-300" />
                Start for free — no credit card needed
              </div>
              <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight">
                Ready to Boost Your Productivity?
              </h2>
              <p className="text-white/85 text-base md:text-lg">
                Join 50,000+ creators using ToolifyAI every day to design, code, write, and create faster.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                {/* White shimmer primary */}
                <Link
                  href="/tools"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-2xl bg-white px-10 py-3.5 text-base font-black text-primary shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-white/30"
                >
                  <span className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-gradient-to-r from-transparent via-primary/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
                  Get Started Free
                  <ArrowRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
                </Link>

                {/* Frosted glass secondary */}
                <Link
                  href="/pricing"
                  className="group inline-flex items-center gap-2 rounded-2xl border-2 border-white/40 bg-white/10 px-8 py-3.5 text-base font-semibold text-white backdrop-blur-md transition-all duration-300 hover:border-white/70 hover:bg-white/20 hover:scale-105"
                >
                  View Pricing
                  <ChevronRight className="h-4 w-4 opacity-70 transition-transform duration-300 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}