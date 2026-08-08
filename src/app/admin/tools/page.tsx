'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Wifi, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { AdminToolTableClient } from './_components/AdminToolTableClient';

export default function AdminToolsPage() {
  const [isLive, setIsLive] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tool Management</h1>
          <p className="text-muted-foreground">
            View, manage, and filter all available tools in real-time.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/tools/new">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Tool
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            All Tools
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
          <CardDescription>A comprehensive list of all tools available in the application.</CardDescription>
        </CardHeader>
        <CardContent>
          <AdminToolTableClient onLiveChange={setIsLive} />
        </CardContent>
      </Card>
    </div>
  );
}
