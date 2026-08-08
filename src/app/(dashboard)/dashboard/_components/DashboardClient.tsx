
'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Activity, CreditCard, DollarSign, Users, ArrowRight, Newspaper, Package, Star, Megaphone, History as HistoryIcon } from "lucide-react";
import type { Plan } from '@/ai/flows/settings-management.types';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { markAnnouncementsAsRead } from '@/ai/flows/announcement-flow';
import { type Announcement } from '@/ai/flows/announcement-flow.types';

interface DashboardClientProps {
    welcomeMessage: string;
    profile: any;
    plan: Plan | null;
    stats: { toolsUsed: number; referrals: number };
    announcements: Announcement[];
    uid: string;
}

const AnnouncementItem = ({ announcement }: { announcement: Announcement }) => (
    <div className="p-4 rounded-lg border bg-background/50">
        <div className="flex items-center justify-between">
            <h4 className="font-semibold">{announcement?.title || 'Announcement'}</h4>
            <div className="flex items-center gap-2">
                {announcement?.isNew && <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />}
                <p className="text-xs text-muted-foreground">{announcement?.createdAt ? new Date(announcement.createdAt).toLocaleDateString() : 'Recent'}</p>
            </div>
        </div>
        <p className="text-sm text-muted-foreground mt-2 mb-4">{announcement?.content}</p>
        {announcement?.featureSlug && (
            <Button size="sm" asChild>
                <Link href={`/tools/${announcement.featureSlug}`}>Check it out</Link>
            </Button>
        )}
    </div>
);


export function DashboardClient({ welcomeMessage, profile, plan, stats, announcements: initialAnnouncements, uid }: DashboardClientProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements || []);
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);
  
  const handleOpenWhatsNew = async () => {
    setIsWhatsNewOpen(true);
    const newAnnouncements = (announcements || []).filter(a => a?.isNew);
    if (newAnnouncements.length > 0) {
      const newIds = newAnnouncements.map(a => a.id);
      await markAnnouncementsAsRead(uid, newIds);
      setAnnouncements(prev => (prev || []).map(a => ({ ...a, isNew: false })));
    }
  };

  const hasNewAnnouncements = announcements?.some(a => a?.isNew) ?? false;
  
  return (
    <div className="space-y-6">
       <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">{welcomeMessage}</h1>
        <p className="text-muted-foreground">
          Here's a quick overview of your account and recent activity.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tools Used</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.toolsUsed || 0}</div>
            <p className="text-xs text-muted-foreground">in total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Subscription</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{plan?.name || 'Free Plan'}</div>
            <p className="text-xs text-muted-foreground">
              {profile?.nextPaymentDate ? `Renews on ${profile.nextPaymentDate}` : 'Upgrade to Pro'}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Referrals</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+{stats?.referrals || 0}</div>
            <p className="text-xs text-muted-foreground">friends joined</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Payment</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${(plan?.price || 0).toFixed(2)}</div>
             <p className="text-xs text-muted-foreground">
              {profile?.nextPaymentDate ? `on ${profile.nextPaymentDate}` : 'No upcoming payment'}
            </p>
          </CardContent>
        </Card>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Quick Access</CardTitle>
          <CardDescription>Explore new tools, read our latest articles, or manage your subscription.</CardDescription>
        </CardHeader>
        <CardContent>
           <div className="grid grid-cols-2 gap-3 md:gap-4">
               <div className="group cursor-pointer p-3 md:p-6 border rounded-lg hover:bg-muted/50 transition-colors" onClick={handleOpenWhatsNew}>
                  <div className="flex items-start justify-between gap-1">
                      <h3 className="font-semibold flex items-center gap-1.5 text-sm md:text-base">
                          <Megaphone className="h-4 w-4 shrink-0" />
                          <span>What's New</span>
                          {hasNewAnnouncements && <div className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                      </h3>
                      <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0"/>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5 hidden sm:block">Check out the latest updates and new features.</p>
              </div>
              <Link href="/tools" className="group">
                  <div className="p-3 md:p-6 border rounded-lg hover:bg-muted/50 transition-colors h-full">
                      <div className="flex items-start justify-between gap-1">
                          <h3 className="font-semibold flex items-center gap-1.5 text-sm md:text-base"><Package className="h-4 w-4 shrink-0" /><span>Explore Tools</span></h3>
                          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0"/>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 hidden sm:block">Check out our full toolbox of 100+ utilities.</p>
                  </div>
              </Link>
              <Link href="/blog" className="group">
                  <div className="p-3 md:p-6 border rounded-lg hover:bg-muted/50 transition-colors h-full">
                      <div className="flex items-start justify-between gap-1">
                          <h3 className="font-semibold flex items-center gap-1.5 text-sm md:text-base"><Newspaper className="h-4 w-4 shrink-0" /><span>Blog Posts</span></h3>
                          <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0"/>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1.5 hidden sm:block">Read our tips, tutorials, and announcements.</p>
                  </div>
              </Link>
              <Link href="/usage-history" className="group">
                   <div className="p-3 md:p-6 border rounded-lg hover:bg-muted/50 transition-colors h-full">
                       <div className="flex items-start justify-between gap-1">
                           <h3 className="font-semibold flex items-center gap-1.5 text-sm md:text-base"><HistoryIcon className="h-4 w-4 shrink-0 text-emerald-500" /><span>Usage History</span></h3>
                           <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0"/>
                       </div>
                       <p className="text-xs text-muted-foreground mt-1.5 hidden sm:block">View details of your recent tool usages.</p>
                   </div>
               </Link>
               <Link href="/manage-subscription" className="group">
                    <div className="p-3 md:p-6 border rounded-lg hover:bg-muted/50 transition-colors h-full">
                       <div className="flex items-start justify-between gap-1">
                           <h3 className="font-semibold flex items-center gap-1.5 text-sm md:text-base"><Star className="h-4 w-4 shrink-0" /><span>Subscription</span></h3>
                           <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0"/>
                       </div>
                       <p className="text-xs text-muted-foreground mt-1.5 hidden sm:block">Upgrade your plan or view billing details.</p>
                   </div>
               </Link>
           </div>
        </CardContent>
      </Card>
      
        <Dialog open={isWhatsNewOpen} onOpenChange={setIsWhatsNewOpen}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>What's New at ToolifyAI</DialogTitle>
              <DialogDescription>
                Here are the latest updates, features, and fixes from our team.
              </DialogDescription>
            </DialogHeader>
            <ScrollArea className="h-[60vh] -mx-6 px-6">
                <div className="space-y-4 py-4">
                  {(announcements || []).length > 0 ? (
                    announcements.map(announcement => (
                      <AnnouncementItem key={announcement.id} announcement={announcement} />
                    ))
                  ) : (
                    <p className="text-muted-foreground text-center pt-8">No announcements yet. Check back soon!</p>
                  )}
                </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
    </div>
  );
}
