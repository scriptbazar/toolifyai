
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Copy, MessageSquare, Trash2, Wand2, QrCode } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { countries } from '@/lib/countries';
import { Combobox } from '../ui/combobox';

export function WhatsChatUrlGenerator() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [message, setMessage] = useState('');
  const [generatedUrl, setGeneratedUrl] = useState('');
  const { toast } = useToast();
  
  const handleGenerate = () => {
    if (!phoneNumber) {
        toast({ title: 'Phone number is required', variant: 'destructive'});
        return;
    }
    const fullNumber = `${countryCode.replace('+', '')}${phoneNumber}`;
    let url = `https://wa.me/${fullNumber}`;
    if (message.trim()) {
        url += `?text=${encodeURIComponent(message)}`;
    }
    setGeneratedUrl(url);
  }

  const handleCopy = () => {
    if (!generatedUrl) return;
    navigator.clipboard.writeText(generatedUrl);
    toast({ title: 'Copied to clipboard!' });
  };
  
  const handleClear = () => {
    setPhoneNumber('');
    setMessage('');
    setGeneratedUrl('');
  }

  return (
    <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Generator Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="country-code">Country</Label>
                         <Combobox
                            items={countries.map(country => ({
                                value: country.dial_code,
                                label: `${country.flag} ${country.name} (${country.dial_code})`,
                            }))}
                            value={countryCode}
                            onValueChange={setCountryCode}
                            placeholder="Select country..."
                            searchPlaceholder="Search country..."
                            notFoundMessage="No country found."
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="phone-number">Phone Number</Label>
                        <Input id="phone-number" type="tel" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, ''))} placeholder="Enter phone number without country code"/>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="message">Pre-filled Message (Optional)</Label>
                        <Textarea id="message" value={message} onChange={e => setMessage(e.target.value)} placeholder="e.g., Hello, I'm interested in your product."/>
                    </div>
                </CardContent>
            </Card>
            <Card className="border-2 shadow-md">
                 <CardHeader>
                    <CardTitle>Generated Link &amp; QR Code</CardTitle>
                    <CardDescription>Share this link or scan the QR Code to start a chat instantly.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea value={generatedUrl} readOnly className="min-h-[100px] bg-muted/60 font-mono text-sm p-3 rounded-xl border-2" placeholder="Your link will appear here..."/>
                    {generatedUrl && (
                        <div className="flex flex-col items-center justify-center p-4 bg-muted/40 rounded-xl border-2 space-y-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(generatedUrl)}`}
                                alt="WhatsApp QR Code"
                                className="w-36 h-36 rounded-lg border shadow-sm"
                            />
                            <p className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                                <QrCode className="h-3.5 w-3.5 text-emerald-600"/> Scan with phone camera to chat
                            </p>
                        </div>
                    )}
                     <div className="flex flex-col sm:flex-row gap-2">
                        <Button onClick={handleCopy} disabled={!generatedUrl} size="lg" className="w-full font-bold rounded-xl shadow-md">
                            <Copy className="mr-2 h-4 w-4"/> Copy Link
                        </Button>
                         <Button onClick={handleClear} variant="destructive" size="lg" className="w-full font-bold rounded-xl">
                            <Trash2 className="mr-2 h-4 w-4"/> Clear
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
        <Button onClick={handleGenerate} className="w-full">
            <Wand2 className="mr-2 h-4 w-4" /> Generate Link
        </Button>
    </div>
  );
}

