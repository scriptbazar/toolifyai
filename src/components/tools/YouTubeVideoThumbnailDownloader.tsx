
'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Download, Youtube, Copy } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

const thumbnailQualities = [
    { name: 'Max Resolution', res: 'maxresdefault.jpg', size: '1280x720' },
    { name: 'Standard Definition', res: 'sddefault.jpg', size: '640x480' },
    { name: 'High Quality', res: 'hqdefault.jpg', size: '480x360' },
    { name: 'Player Background', res: '0.jpg', size: '480x360' },
    { name: 'Medium Quality', res: 'mqdefault.jpg', size: '320x180' },
    { name: 'Default', res: 'default.jpg', size: '120x90' },
];

export function YouTubeVideoThumbnailDownloader() {
    const [url, setUrl] = useState('');
    const { toast } = useToast();

    const videoId = useMemo(() => {
        if (!url.trim()) return null;
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|\&v=)([^#\&\?]*).*/;
        const match = url.trim().match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    }, [url]);

    const handleCopyUrl = (thumbnailUrl: string) => {
        navigator.clipboard.writeText(thumbnailUrl);
        toast({ title: 'Thumbnail URL copied to clipboard!' });
    };

    const handleDownload = async (thumbnailUrl: string, quality: string) => {
        try {
            const response = await fetch(thumbnailUrl);
            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `thumbnail-${videoId}-${quality}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error("Download failed", error);
            toast({
                title: "Download Failed",
                description: "Could not download the thumbnail directly. Opening image URL...",
                variant: "destructive",
            });
            window.open(thumbnailUrl, '_blank');
        }
    };
    
    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="youtube-url" className="flex items-center gap-2">
                    <Youtube className="h-5 w-5 text-red-600"/>
                    YouTube Video URL
                </Label>
                <Input 
                    id="youtube-url"
                    value={url} 
                    onChange={e => setUrl(e.target.value)} 
                    placeholder="https://www.youtube.com/watch?v=... or https://youtube.com/shorts/..." 
                    className="text-base p-4 rounded-xl border-2"
                />
            </div>
            {videoId && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {thumbnailQualities.map(thumb => {
                        const thumbUrl = `https://i.ytimg.com/vi/${videoId}/${thumb.res}`;
                        return (
                            <Card key={thumb.res} className="border-2 shadow-md">
                                <CardHeader>
                                    <CardTitle className="text-lg">{thumb.name}</CardTitle>
                                    <CardDescription>{thumb.size}</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="aspect-video w-full relative overflow-hidden rounded-lg bg-muted border">
                                        <Image
                                            src={thumbUrl}
                                            alt={`${thumb.name} thumbnail`}
                                            layout="fill"
                                            objectFit="cover"
                                            unoptimized
                                            onError={(e) => { 
                                              const target = e.currentTarget as HTMLImageElement;
                                              target.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
                                            }}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button variant="outline" size="sm" onClick={() => handleCopyUrl(thumbUrl)} className="rounded-xl font-bold">
                                            <Copy className="mr-1.5 h-4 w-4"/> Copy URL
                                        </Button>
                                        <Button size="sm" onClick={() => handleDownload(thumbUrl, thumb.res.split('.')[0])} className="rounded-xl font-bold">
                                            <Download className="mr-1.5 h-4 w-4"/> Download
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
