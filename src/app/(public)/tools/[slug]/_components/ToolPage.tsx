
'use client';

import Link from 'next/link';
import { useEffect, useMemo } from 'react';
import * as Icons from 'lucide-react';
import type { Tool } from '@/ai/flows/tool-management.types';
import type { Review } from '@/ai/flows/review-management.types';
import type { AdvertisementSettings } from '@/ai/flows/settings-management.types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { AdPlaceholder } from '@/components/common/AdPlaceholder';
import { Separator } from '@/components/ui/separator';
import { ReviewForm } from '@/components/tools/ReviewForm';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, CheckCircle2, Cpu, DownloadCloud, ListOrdered, Sparkles, Star, Zap, BrainCircuit, Construction, ShieldCheck, MousePointerClick, Loader2, ShieldAlert } from 'lucide-react';
import { addUserActivity } from '@/ai/flows/user-activity';
import { slugToComponentMap } from '@/lib/tool-map';
import type { User } from 'firebase/auth';


import { useAuth } from '@/hooks/use-auth';

const ToolStatusDisplay = ({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) => (
    <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 bg-muted/50 rounded-lg">
        <Icon className="w-16 h-16 text-primary mb-4" />
        <h2 className="text-2xl font-bold mb-2">{title}</h2>
        <p className="text-muted-foreground">{description}</p>
    </div>
);

interface ToolPageProps {
  tool: Tool;
  toolReviews: Review[];
  adSettings: AdvertisementSettings | null;
  sidebarNode?: React.ReactNode;
  children?: React.ReactNode;
  user: (User & { role?: string; planId?: string; }) | null;
}

export function ToolPage({ tool, toolReviews, adSettings, sidebarNode, user: serverUser }: ToolPageProps) {
    const { user: authUser, userData, isAdmin } = useAuth();

    const currentUser = (serverUser as any) || (authUser ? {
        uid: authUser.uid,
        email: authUser.email,
        role: userData?.role || (isAdmin ? 'admin' : 'user'),
        planId: userData?.planId || 'free',
    } : null);
    
    useEffect(() => {
        if (currentUser?.uid && tool) {
            addUserActivity(currentUser.uid, 'tool_usage', { name: tool.name, path: `/tools/${tool.slug}` });
        }
    }, [currentUser, tool]);
    
    const ToolComponent = useMemo(() => {
        if (!tool.slug || !(tool.slug in slugToComponentMap)) {
            return null;
        }
        return slugToComponentMap[tool.slug];
    }, [tool.slug]);

    const Icon = (Icons as any)[tool.icon] || Icons.HelpCircle;

    const isProUser = currentUser?.role === 'admin' || currentUser?.planId === 'pro' || currentUser?.planId === 'team';
    const isProTool = tool.plan === 'Pro';

    const renderToolContent = () => {
        if (isProTool && !isProUser) {
            return (
                 <div className="flex flex-col items-center justify-center min-h-[300px] text-center p-8 bg-muted/50 rounded-lg">
                    <ShieldAlert className="w-16 h-16 text-primary mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Pro Tool Access</h2>
                    <p className="text-muted-foreground mb-6">This tool is exclusive to our Pro members. Please upgrade your plan to get access.</p>
                    <Button asChild>
                        <Link href="/manage-subscription">Upgrade to Pro</Link>
                    </Button>
                </div>
            )
        }

        switch (tool.status) {
            case 'Maintenance':
                return <ToolStatusDisplay icon={Construction} title="Under Maintenance" description="This tool is currently undergoing maintenance to improve its features. Please check back later." />;
            case 'Coming Soon':
                return <ToolStatusDisplay icon={Sparkles} title="Coming Soon!" description="Our team is hard at work on this new tool. It will be available shortly!" />;
            default:
                if (ToolComponent) {
                    return <ToolComponent />;
                }
                return <ToolStatusDisplay icon={Construction} title="Tool Not Found" description="The interface for this tool could not be loaded. It may be under development." />;
        }
    };

    return (
        <div className="container max-w-7xl mx-auto px-2.5 sm:px-4 py-4 md:py-10">
            <Button asChild variant="outline" size="sm" className="mb-4 sm:mb-6 h-8 text-xs font-semibold">
                <Link href="/tools">
                <ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
                Back to All Tools
                </Link>
            </Button>
            <div className="flex flex-col lg:flex-row gap-6 md:gap-8 items-start w-full">
                <div className="flex-1 w-full space-y-6 md:space-y-8 max-w-4xl mx-auto">
                <Card className="rounded-xl sm:rounded-2xl overflow-hidden shadow-md">
                    <CardHeader className="flex flex-col sm:flex-row items-center justify-center text-center sm:text-left gap-2 sm:gap-4 p-4 sm:p-6">
                    <Icon className="h-8 w-8 sm:h-10 sm:w-10 text-primary shrink-0" />
                    <CardTitle className="text-xl sm:text-3xl font-bold tracking-tight">{tool.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 sm:p-6 pt-0 sm:pt-0">
                    <p className="text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6 text-center max-w-2xl mx-auto">{tool.description}</p>
                    <div className="min-h-[280px] rounded-xl bg-muted/40 p-3 sm:p-6 md:p-8 border border-border/50 overflow-hidden">
                        {renderToolContent()}
                    </div>
                    <AdPlaceholder adSlotId="toolpage-in-description" adSettings={adSettings} className="my-4 sm:my-6" />
                    </CardContent>
                </Card>
                
                {tool.howToUse && tool.howToUse.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <ListOrdered /> How to use {tool.name}?
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {tool.howToUse.map((step, index) => (
                                    <div key={index} className="flex items-start gap-4 p-4 bg-background rounded-lg">
                                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-bold shrink-0 mt-1">{index + 1}</div>
                                        <p className="text-muted-foreground">{step}</p>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
                
                <AdPlaceholder adSlotId="toolpage-banner-bottom" adSettings={adSettings} />

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CheckCircle2 /> Why Choose Our Tools?
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><ShieldCheck className="text-primary"/>Secure &amp; Reliable</h3><p className="text-sm text-muted-foreground mt-1">Your data privacy is our priority. All tools run securely, and we never store your input data.</p></Card>
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><Zap className="text-primary"/>Blazing Fast</h3><p className="text-sm text-muted-foreground mt-1">Get your results instantly without any unnecessary delays. Our tools are optimized for speed.</p></Card>
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><MousePointerClick className="text-primary"/>User-Friendly Interface</h3><p className="text-sm text-muted-foreground mt-1">No complicated setups. Our tools are designed to be intuitive and easy for everyone.</p></Card>
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><Cpu className="text-primary"/>AI-Powered</h3><p className="text-sm text-muted-foreground mt-1">Many of our tools leverage cutting-edge AI to provide smarter, more accurate, and creative results.</p></Card>
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><DownloadCloud className="text-primary"/>No Installation Needed</h3><p className="text-sm text-muted-foreground mt-1">All our tools run directly in your browser. There is nothing to download or install on your device.</p></Card>
                        <Card className="p-4 bg-background"><h3 className="font-semibold flex items-center gap-2"><BrainCircuit className="text-primary"/>Constantly Evolving</h3><p className="text-sm text-muted-foreground mt-1">We are always adding new tools and improving existing ones based on user feedback and new technology.</p></Card>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Reviews for {tool.name}</CardTitle>
                        <CardDescription>See what other users are saying about this tool.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ReviewForm toolId={tool.slug} toolName={tool.name} />
                        <Separator className="my-8" />
                        <div className="space-y-6">
                            {toolReviews.length > 0 ? toolReviews.map(review => (
                                <div key={review.id} className="flex gap-4">
                                        <Avatar>
                                            <AvatarImage src={review.authorAvatar} alt={review.authorName} />
                                            <AvatarFallback>{review.authorName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="font-semibold">{review.authorName}</p>
                                                <div className="flex items-center">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`} />
                                                    ))}
                                                </div>
                                            </div>
                                            <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                                        </div>
                                </div>
                            )) : (
                                <p className="text-muted-foreground text-center">No reviews for this tool yet. Be the first to leave one!</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
            {sidebarNode}
        </div>
    </div>
  );
}
