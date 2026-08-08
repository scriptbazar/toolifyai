'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Download, Youtube, Loader2, Search, AlertTriangle, Copy } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle } from '../ui/alert';
import { getChannelDetails } from '@/ai/flows/youtube-data';

interface YouTubeDownloaderProps {
    itemToFetch: 'logo' | 'banner';
    title: string;
    description: string;
}

const logoQualities = [
    { name: 'Ultra HD (Original)', tag: '800x800', res: '=s800-c-k-c0x00ffffff-no-rj' },
    { name: 'High Quality', tag: '400x400', res: '=s400-c-k-c0x00ffffff-no-rj' },
    { name: 'Medium Quality', tag: '240x240', res: '=s240-c-k-c0x00ffffff-no-rj' },
    { name: 'Standard Avatar', tag: '100x100', res: '=s100-c-k-c0x00ffffff-no-rj' },
];

const bannerQualities = [
    { name: 'Ultra HD 4K (TV / Highest)', tag: '2560x1440', res: '=w2560-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj' },
    { name: 'Desktop Large Wide', tag: '2120x1192', res: '=w2120-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj' },
    { name: 'Tablet / Laptop Display', tag: '1707x960', res: '=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj' },
    { name: 'Mobile Phone Banner', tag: '1060x596', res: '=w1060-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj' },
];

export function YouTubeDownloader({ itemToFetch, title, description }: YouTubeDownloaderProps) {
    const [url, setUrl] = useState('');
    const [rawImageUrl, setRawImageUrl] = useState<string | null>(null);
    const [channelTitle, setChannelTitle] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { toast } = useToast();

    const getChannelIdentifier = (inputUrl: string): string | null => {
        if (!inputUrl) return null;
        try {
            const cleanUrl = inputUrl.trim();
            const urlObj = new URL(cleanUrl.startsWith('http') ? cleanUrl : `https://${cleanUrl}`);
            const pathParts = urlObj.pathname.split('/').filter(Boolean);
            
            if (pathParts[0] === 'channel' && pathParts[1]) return pathParts[1];
            if (pathParts[0]?.startsWith('@')) return pathParts[0];
            if (pathParts[0] === 'c' && pathParts[1]) return pathParts[1];
            if (pathParts[0] === 'user' && pathParts[1]) return pathParts[1];
            if (pathParts[0]) return pathParts[0];
        } catch (e) {
            return inputUrl.trim();
        }
        return inputUrl.trim();
    };

    const handleFetch = async () => {
        const channelIdentifier = getChannelIdentifier(url);
        if (!channelIdentifier) {
            toast({ title: 'Invalid YouTube Channel URL', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        setRawImageUrl(null);
        setChannelTitle(null);
        setError(null);
        
        try {
            const data = await getChannelDetails({ channelId: channelIdentifier });
            if (data.error) throw new Error(data.error);

            const targetUrl = itemToFetch === 'logo' ? data.logoUrl : data.bannerUrl;

            if (targetUrl) {
                setRawImageUrl(targetUrl);
                setChannelTitle(data.title || 'YouTube Channel');
            } else {
                 throw new Error(`Could not extract the channel ${itemToFetch}.`);
            }

        } catch (err: any) {
            setError(err.message);
            toast({ title: `Failed to Fetch ${itemToFetch}`, description: err.message, variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const qualityList = useMemo(() => {
        if (!rawImageUrl) return [];
        const qualities = itemToFetch === 'logo' ? logoQualities : bannerQualities;
        
        return qualities.map((q) => {
            let formattedUrl = rawImageUrl;
            if (itemToFetch === 'logo') {
                formattedUrl = rawImageUrl.includes('=s') 
                    ? rawImageUrl.replace(/=s\d+-[^"]+/, q.res)
                    : `${rawImageUrl.split('=')[0]}${q.res}`;
            } else {
                formattedUrl = rawImageUrl.includes('=w')
                    ? rawImageUrl.replace(/=w\d+-[^"]+/, q.res)
                    : `${rawImageUrl.split('=')[0]}${q.res}`;
            }
            return {
                ...q,
                url: formattedUrl,
            };
        });
    }, [rawImageUrl, itemToFetch]);

    const handleCopyUrl = (imgUrl: string) => {
        navigator.clipboard.writeText(imgUrl);
        toast({ title: 'Image URL copied to clipboard!' });
    };

    const handleDownloadQuality = (imgUrl: string, qualityName: string) => {
        try {
            const sanitizedTitle = (channelTitle || 'youtube').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
            const sanitizedQuality = qualityName.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
            const filename = `${sanitizedTitle}_${itemToFetch}_${sanitizedQuality}.jpg`;
            const proxyDownloadUrl = `/api/download-image?url=${encodeURIComponent(imgUrl)}&filename=${encodeURIComponent(filename)}`;
            
            const link = document.createElement('a');
            link.href = proxyDownloadUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            toast({ title: `Downloaded ${qualityName} ${itemToFetch}!` });
        } catch (err) {
            console.error("Download error:", err);
            toast({ title: 'Download Failed', description: 'Could not trigger direct download.', variant: 'destructive' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="youtube-url" className="flex items-center gap-2 font-bold text-sm">
                    <Youtube className="h-5 w-5 text-red-600"/>
                    YouTube Channel URL or Handle
                </Label>
                <div className="flex gap-2">
                    <Input 
                        id="youtube-url"
                        value={url} 
                        onChange={e => setUrl(e.target.value)} 
                        placeholder="https://www.youtube.com/@Google or @tipsofficial"
                        className="rounded-xl border-2" 
                    />
                    <Button onClick={handleFetch} disabled={isLoading} className="rounded-xl font-bold">
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Search className="mr-2 h-4 w-4" />}
                        Fetch {itemToFetch === 'logo' ? 'Logo' : 'Banner'}
                    </Button>
                </div>
            </div>

            {isLoading && <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>}
            {error && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>{error}</AlertTitle></Alert>}
            
            {rawImageUrl && channelTitle && (
                <div className="space-y-4 animate-in fade-in-50">
                    <div className="flex items-center justify-between border-b pb-3">
                        <h3 className="text-xl font-extrabold tracking-tight">{channelTitle}'s {itemToFetch === 'logo' ? 'Profile Logos' : 'Channel Banners'}</h3>
                        <span className="text-xs font-semibold px-2.5 py-1 bg-primary/10 text-primary rounded-full">Multiple Quality Options</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {qualityList.map((item) => (
                            <Card key={item.name} className="border-2 shadow-md rounded-2xl overflow-hidden">
                                <CardHeader className="bg-muted/30 pb-3">
                                    <div className="flex items-center justify-between">
                                        <CardTitle className="text-base font-bold">{item.name}</CardTitle>
                                        <span className="text-xs font-mono font-bold px-2 py-0.5 bg-background border rounded-md">{item.tag}</span>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-4 p-5">
                                    <div 
                                        className="relative w-full overflow-hidden rounded-xl bg-muted border shadow-sm"
                                        style={{ aspectRatio: itemToFetch === 'banner' ? '16/9' : '1/1', maxHeight: itemToFetch === 'logo' ? '220px' : '280px' }}
                                    >
                                        <Image 
                                            src={item.url} 
                                            alt={`${channelTitle} ${item.name}`} 
                                            layout="fill" 
                                            objectFit={itemToFetch === 'banner' ? 'cover' : 'contain'} 
                                            unoptimized
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button variant="outline" size="sm" onClick={() => handleCopyUrl(item.url)} className="rounded-xl font-bold">
                                            <Copy className="mr-1.5 h-4 w-4"/> Copy URL
                                        </Button>
                                        <Button size="sm" onClick={() => handleDownloadQuality(item.url, item.name)} className="rounded-xl font-bold shadow-sm">
                                            <Download className="mr-1.5 h-4 w-4"/> Download
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
