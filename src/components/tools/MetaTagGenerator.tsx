
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, RefreshCw, Share2, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import Image from 'next/image';

export function MetaTagGenerator() {
    const [title, setTitle] = useState('ToolifyAI - 100+ Free Online Tools');
    const [description, setDescription] = useState('Explore free AI generators, PDF tools, image converters, and developer utilities in one place.');
    const [siteUrl, setSiteUrl] = useState('https://toolifyai.com');
    const [ogImage, setOgImage] = useState('https://picsum.photos/1200/630');
    const { toast } = useToast();

    const standardTags = `<title>${title}</title>\n<meta name="description" content="${description}">\n<link rel="canonical" href="${siteUrl}">`;
    
    const ogTags = `<!-- Open Graph / Facebook / WhatsApp -->\n<meta property="og:type" content="website">\n<meta property="og:url" content="${siteUrl}">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${description}">\n<meta property="og:image" content="${ogImage}">`;
    
    const twitterTags = `<!-- Twitter / X -->\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:url" content="${siteUrl}">\n<meta name="twitter:title" content="${title}">\n<meta name="twitter:description" content="${description}">\n<meta name="twitter:image" content="${ogImage}">`;

    const fullMetaCode = `${standardTags}\n\n${ogTags}\n\n${twitterTags}`;

    const handleCopy = () => {
        navigator.clipboard.writeText(fullMetaCode);
        toast({ title: "Full SEO & Social Meta tags copied to clipboard!" });
    };
    
    const handleReset = () => {
        setTitle('');
        setDescription('');
        setSiteUrl('');
        setOgImage('');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-4">
                <Card className="border-2 shadow-md">
                    <CardHeader>
                        <CardTitle className="text-lg">SEO &amp; Social Meta Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="title">Site Title ({title.length}/60 chars)</Label>
                            <Input id="title" value={title} onChange={e => setTitle(e.target.value)} maxLength={60} className="text-base p-3 rounded-xl border-2"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Meta Description ({description.length}/160 chars)</Label>
                            <Input id="description" value={description} onChange={e => setDescription(e.target.value)} maxLength={160} className="text-base p-3 rounded-xl border-2"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="site-url">Canonical Site URL</Label>
                            <Input id="site-url" value={siteUrl} onChange={e => setSiteUrl(e.target.value)} placeholder="https://yourwebsite.com" className="text-base p-3 rounded-xl border-2"/>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="og-image">Social Share Image URL (OG Image 1200x630)</Label>
                            <Input id="og-image" value={ogImage} onChange={e => setOgImage(e.target.value)} placeholder="https://yourwebsite.com/og-image.jpg" className="text-base p-3 rounded-xl border-2"/>
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-2">
                    <Label htmlFor="meta-code" className="font-bold">Generated Full Meta Code</Label>
                    <pre className="p-4 bg-muted/80 rounded-xl text-xs overflow-x-auto border-2 font-mono max-h-60"><code id="meta-code">{fullMetaCode}</code></pre>
                </div>
                <div className="flex gap-2">
                    <Button onClick={handleCopy} size="lg" className="w-full font-bold rounded-xl shadow-md"><Copy className="mr-2 h-4 w-4"/> Copy All Meta Tags</Button>
                    <Button onClick={handleReset} variant="destructive" size="lg" className="rounded-xl font-bold"><RefreshCw className="h-4 w-4"/></Button>
                </div>
            </div>

            <div className="space-y-6">
                <Tabs defaultValue="serp">
                    <TabsList className="grid w-full grid-cols-2 rounded-xl">
                        <TabsTrigger value="serp" className="font-bold"><Globe className="mr-2 h-4 w-4"/>Google SERP</TabsTrigger>
                        <TabsTrigger value="social" className="font-bold"><Share2 className="mr-2 h-4 w-4"/>Social Card (FB/WhatsApp)</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="serp" className="mt-4">
                        <Card className="border-2 shadow-md">
                            <CardHeader><CardTitle className="text-base">Google Search Result Preview</CardTitle></CardHeader>
                            <CardContent className="p-4 bg-card rounded-b-xl space-y-1">
                                <p className="text-blue-700 dark:text-blue-400 text-xl font-semibold hover:underline cursor-pointer truncate">{title || "Your Title Will Appear Here"}</p>
                                <p className="text-emerald-700 dark:text-emerald-400 text-xs font-mono truncate">{siteUrl || "https://yourwebsite.com"}</p>
                                <p className="text-muted-foreground text-sm line-clamp-2 mt-1">{description || "Your meta description will appear here."}</p>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="social" className="mt-4">
                        <Card className="border-2 shadow-md overflow-hidden">
                            <CardHeader><CardTitle className="text-base">Social Media Share Preview Card</CardTitle></CardHeader>
                            <CardContent className="p-0">
                                {ogImage && (
                                    <div className="aspect-[1.91/1] w-full relative bg-muted border-b">
                                        <Image src={ogImage} alt="Social Preview" layout="fill" objectFit="cover" unoptimized />
                                    </div>
                                )}
                                <div className="p-4 space-y-1 bg-muted/40">
                                    <p className="text-xs uppercase text-muted-foreground font-semibold font-mono">{siteUrl ? new URL(siteUrl).hostname : 'website.com'}</p>
                                    <p className="font-bold text-base line-clamp-1">{title || "Social Title Preview"}</p>
                                    <p className="text-xs text-muted-foreground line-clamp-2">{description || "Social Description Preview"}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
}
