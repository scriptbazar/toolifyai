'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlusCircle, Wifi, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { AllPostsClient } from './_components/AllPostsClient';

export default function AllPostsPage() {
  const [isLive, setIsLive] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Blog Management</h1>
        <p className="text-muted-foreground">
          View, edit, and manage all your blog posts in real-time.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="flex items-center gap-3">
                All Blog Posts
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
                View, edit, and manage all your blog posts.
              </CardDescription>
            </div>
            <Button asChild>
              <Link href="/admin/blog/add-new">
                <PlusCircle className="mr-2 h-4 w-4" /> Add New Post
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <AllPostsClient onLiveChange={setIsLive} />
        </CardContent>
      </Card>
    </div>
  );
}
