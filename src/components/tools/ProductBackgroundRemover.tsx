'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Upload, Download, Sparkles, Image as ImageIcon, Loader2, RefreshCw, Check, Scissors } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function ProductBackgroundRemover() {
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [originalUrl, setOriginalUrl] = useState<string | null>(null);
    const [processedUrl, setProcessedUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [bgColor, setBgColor] = useState<'transparent' | '#ffffff' | '#f3f4f6' | '#e5e7eb'>('transparent');
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const { toast } = useToast();

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast({ title: 'Invalid File', description: 'Please upload an image file.', variant: 'destructive' });
                return;
            }
            setImageFile(file);
            setOriginalUrl(URL.createObjectURL(file));
            setProcessedUrl(null);
        }
    };

    const processRemoveBackground = () => {
        if (!originalUrl) {
            toast({ title: 'Upload Required', description: 'Please upload a product image first.', variant: 'destructive' });
            return;
        }

        setIsLoading(true);
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = originalUrl;

        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                setIsLoading(false);
                return;
            }

            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            // Sample corner pixel color (top-left background assumption)
            const bgR = data[0];
            const bgG = data[1];
            const bgB = data[2];
            const tolerance = 45; // Color distance threshold

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                // Calculate color distance from top-left background color
                const diff = Math.sqrt(
                    Math.pow(r - bgR, 2) +
                    Math.pow(g - bgG, 2) +
                    Math.pow(b - bgB, 2)
                );

                if (diff < tolerance) {
                    data[i + 3] = 0; // Set Alpha to 0 (Transparent)
                }
            }

            ctx.putImageData(imageData, 0, 0);
            const resultDataUrl = canvas.toDataURL('image/png');
            setProcessedUrl(resultDataUrl);
            setIsLoading(false);
            toast({ title: 'Background Removed!', description: 'Product is ready for download.' });
        };

        img.onerror = () => {
            setIsLoading(false);
            toast({ title: 'Processing Error', description: 'Failed to process image background.', variant: 'destructive' });
        };
    };

    const handleDownload = () => {
        if (!processedUrl) return;

        const downloadCanvas = document.createElement('canvas');
        const img = new Image();
        img.src = processedUrl;

        img.onload = () => {
            downloadCanvas.width = img.width;
            downloadCanvas.height = img.height;
            const ctx = downloadCanvas.getContext('2d');
            if (!ctx) return;

            if (bgColor !== 'transparent') {
                ctx.fillStyle = bgColor;
                ctx.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);
            }

            ctx.drawImage(img, 0, 0);
            const finalData = downloadCanvas.toDataURL(bgColor === 'transparent' ? 'image/png' : 'image/jpeg', 0.95);
            
            const link = document.createElement('a');
            link.href = finalData;
            link.download = `product-no-bg.${bgColor === 'transparent' ? 'png' : 'jpg'}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        };
    };

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Scissors className="h-5 w-5 text-primary" />
                        Product Background Remover
                    </CardTitle>
                    <CardDescription>
                        Remove white or solid backgrounds from product photos for e-commerce listings (Meesho, Flipkart, Amazon).
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="border-2 border-dashed border-muted-foreground/20 rounded-2xl p-6 text-center hover:border-primary/50 transition-colors">
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            id="product-image-upload"
                        />
                        <label htmlFor="product-image-upload" className="cursor-pointer space-y-3 block">
                            <div className="h-14 w-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                                <Upload className="h-7 w-7" />
                            </div>
                            <div>
                                <p className="font-bold text-base">Click or Drag Product Image Here</p>
                                <p className="text-xs text-muted-foreground mt-1">Supports PNG, JPG, WEBP (Max 10MB)</p>
                            </div>
                        </label>
                    </div>

                    {originalUrl && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Original Image</Label>
                                <div className="rounded-xl border bg-muted/40 p-2 overflow-hidden flex items-center justify-center min-h-[220px]">
                                    <img src={originalUrl} alt="Original Product" className="max-h-[260px] object-contain rounded-lg" />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">Result Preview</Label>
                                <div 
                                    className="rounded-xl border p-2 overflow-hidden flex items-center justify-center min-h-[220px] transition-colors"
                                    style={{
                                        backgroundColor: bgColor === 'transparent' ? 'transparent' : bgColor,
                                        backgroundImage: bgColor === 'transparent' ? 'radial-gradient(#e5e7eb 1px, transparent 1px)' : 'none',
                                        backgroundSize: '16px 16px'
                                    }}
                                >
                                    {processedUrl ? (
                                        <img src={processedUrl} alt="Processed Product" className="max-h-[260px] object-contain rounded-lg" />
                                    ) : (
                                        <p className="text-xs text-muted-foreground text-center">Click "Remove Background" to see preview</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {originalUrl && (
                        <div className="flex flex-col sm:flex-row gap-3 pt-2">
                            <Button onClick={processRemoveBackground} disabled={isLoading} className="flex-1">
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                {isLoading ? 'Processing Image...' : 'Remove Background'}
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>

            {processedUrl && (
                <Card className="animate-in fade-in-50">
                    <CardHeader>
                        <CardTitle className="text-lg">Export Options</CardTitle>
                        <CardDescription>Select background color and download your product image.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Background Fill</Label>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant={bgColor === 'transparent' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setBgColor('transparent')}
                                >
                                    Transparent (PNG)
                                </Button>
                                <Button
                                    variant={bgColor === '#ffffff' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setBgColor('#ffffff')}
                                >
                                    Pure White (#FFFFFF)
                                </Button>
                                <Button
                                    variant={bgColor === '#f3f4f6' ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setBgColor('#f3f4f6')}
                                >
                                    Studio Grey (#F3F4F6)
                                </Button>
                            </div>
                        </div>

                        <Button onClick={handleDownload} className="w-full">
                            <Download className="mr-2 h-4 w-4" />
                            Download Product Image
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default ProductBackgroundRemover;
