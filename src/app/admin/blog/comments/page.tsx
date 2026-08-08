
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CommentsClient } from './_components/CommentsClient';
import { Wifi, WifiOff } from 'lucide-react';

export default function CommentsPage() {
    const [isLive, setIsLive] = useState(false);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Comment Management</h1>
                <p className="text-muted-foreground">
                    Moderate, approve, and manage all comments on your blog posts.
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                        All Comments
                        {isLive ? (
                            <span className="flex items-center gap-1.5 text-xs font-normal text-emerald-500 whitespace-nowrap">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                </span>
                                <Wifi className="h-3 w-3" />
                                Live Firestore Sync
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                                <WifiOff className="h-3 w-3" /> Connecting...
                            </span>
                        )}
                    </CardTitle>
                    <CardDescription>
                        View and moderate all user comments here.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <CommentsClient onLiveChange={setIsLive} />
                </CardContent>
            </Card>
        </div>
    );
}
