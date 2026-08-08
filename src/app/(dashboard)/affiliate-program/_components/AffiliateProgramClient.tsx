'use client';

import { useState, useEffect } from 'react';
import { type User as FirebaseUser } from 'firebase/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Copy, Users, DollarSign, MousePointerClick, Percent, Calendar, Hourglass, XCircle, Loader2, HelpCircle, RefreshCw, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { type ReferralSettings, type FaqItem } from '@/ai/flows/settings-management.types';
import { requestToJoinAffiliateProgram, getUserAffiliateRealData } from '@/ai/flows/user-management';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { StatCard } from '@/components/common/StatCard';
import * as Icons from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

type ReferralStatus = 'not_joined' | 'pending' | 'approved' | 'rejected';

interface ReferredUser {
    id: string;
    name: string;
    date: string;
    status: string;
    earnings: string;
}

interface AffiliateStats {
    clicks: number;
    referrals: number;
    earnings: number;
    conversionRate: string;
}

interface AffiliateProgramClientProps {
    user: { uid: string } | null;
    initialAffiliateStatus: ReferralStatus;
    referralSettings: ReferralSettings | null;
    faqs: FaqItem[];
    initialStats: AffiliateStats;
    initialReferredUsers: ReferredUser[];
}

const getIconComponent = (iconName?: string): React.ElementType => {
    if (!iconName) return HelpCircle;
    const IconComponent = (Icons as any)[iconName as keyof typeof Icons];
    return IconComponent || HelpCircle;
};

export function AffiliateProgramClient({
    user: propUser,
    initialAffiliateStatus,
    referralSettings,
    faqs,
    initialStats,
    initialReferredUsers
}: AffiliateProgramClientProps) {
    const { user: authUser } = useAuth();
    const activeUserId = propUser?.uid || authUser?.uid || '';

    const [affiliateStatus, setAffiliateStatus] = useState<ReferralStatus>(initialAffiliateStatus);
    const [stats, setStats] = useState<AffiliateStats>(initialStats);
    const [referredUsers, setReferredUsers] = useState<ReferredUser[]>(initialReferredUsers);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingRealData, setIsLoadingRealData] = useState(false);
    const { toast } = useToast();

    const fetchUserRealAffiliateData = async () => {
        if (!activeUserId) return;
        setIsLoadingRealData(true);
        try {
            const data = await getUserAffiliateRealData(activeUserId);
            if (data) {
                setAffiliateStatus(data.affiliateStatus as ReferralStatus);
                setStats(data.stats);
                setReferredUsers(data.referredUsers);
            }
        } catch (err) {
            console.error("Error fetching live user affiliate stats:", err);
        } finally {
            setIsLoadingRealData(false);
        }
    };

    useEffect(() => {
        if (!activeUserId) return;

        import('@/lib/firebase').then(({ db }) => {
            import('firebase/firestore').then(({ doc, onSnapshot }) => {
                const unsubscribe = onSnapshot(doc(db, 'affiliates', activeUserId), (snap) => {
                    if (snap.exists()) {
                        const data = snap.data();
                        setAffiliateStatus((data.affiliateStatus as ReferralStatus) || 'none');
                        const clicks = data.clicks || 0;
                        const referrals = data.conversions || 0;
                        const rate = clicks > 0 ? ((referrals / clicks) * 100).toFixed(1) : '0';

                        setStats({
                            clicks,
                            referrals,
                            earnings: data.earnings || 0,
                            conversionRate: `${rate}%`,
                        });
                        if (Array.isArray(data.referredUsers)) {
                            setReferredUsers(data.referredUsers);
                        }
                    }
                }, (error) => {
                    console.error("User affiliate onSnapshot error:", error);
                });

                return () => unsubscribe();
            });
        });
    }, [activeUserId]);

    const handleJoinRequest = async () => {
        if (!activeUserId) {
            toast({ title: 'You must be logged in.', variant: 'destructive' });
            return;
        }
        setIsSubmitting(true);
        try {
            const result = await requestToJoinAffiliateProgram(activeUserId);
            if (result.success) {
                setAffiliateStatus('pending');
                toast({
                    title: 'Request Submitted!',
                    description: 'Our team will review your request. This can take up to 24-48 hours.',
                });
            } else {
                throw new Error(result.message);
            }
        } catch (error: any) {
            toast({
                title: 'Error',
                description: error.message || 'Could not submit your request.',
                variant: 'destructive',
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const referralLink = typeof window !== 'undefined' && activeUserId ? `${window.location.origin}/signup?ref=${activeUserId}` : '';

    const copyToClipboard = () => {
        navigator.clipboard.writeText(referralLink);
        toast({
            title: "Copied to clipboard!",
            description: "Your referral link has been copied.",
        });
    };
    
    if (affiliateStatus === 'not_joined') {
         return (
             <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-3xl">Join Our Affiliate Program</CardTitle>
                    <CardDescription className="max-w-2xl mx-auto">
                        Earn rewards by sharing ToolifyAI with your audience. Get a commission for every new paying customer you refer.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center mb-12">
                         <div className="p-4 border rounded-lg">
                            <Percent className="mx-auto h-8 w-8 mb-2 text-primary"/>
                            <h3 className="font-bold">{referralSettings?.commissionRate ?? 20}% Commission</h3>
                            <p className="text-sm text-muted-foreground">On all payments for the first year.</p>
                         </div>
                         <div className="p-4 border rounded-lg">
                            <Calendar className="mx-auto h-8 w-8 mb-2 text-primary"/>
                            <h3 className="font-bold">{referralSettings?.cookieDuration ?? 30}-Day Cookie</h3>
                            <p className="text-sm text-muted-foreground">Get credit for referrals up to a month later.</p>
                         </div>
                          <div className="p-4 border rounded-lg">
                            <DollarSign className="mx-auto h-8 w-8 mb-2 text-primary"/>
                            <h3 className="font-bold">${referralSettings?.payoutThreshold ?? 50} Payout Threshold</h3>
                            <p className="text-sm text-muted-foreground">Receive your earnings via PayPal.</p>
                         </div>
                    </div>
                    {faqs.length > 0 && (
                         <div className="mt-12 pt-8 border-t">
                          <h2 className="text-2xl font-bold text-center mb-6 flex items-center justify-center gap-2">
                            <HelpCircle className="h-6 w-6" />
                            Frequently Asked Questions
                          </h2>
                          <Accordion type="single" collapsible className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                            {faqs.map((faq) => {
                                const Icon = getIconComponent(faq.icon as string);
                                return (
                                  <AccordionItem value={faq.question} key={faq.id} className="border-none">
                                    <AccordionTrigger className="faq-accordion-trigger">
                                       <div className="flex items-center gap-4">
                                          <div className="p-2 bg-muted rounded-full">
                                            <Icon className="h-5 w-5 text-primary" />
                                          </div>
                                          <span>{faq.question}</span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="text-muted-foreground pl-16">
                                      {faq.answer}
                                    </AccordionContent>
                                  </AccordionItem>
                                )
                            })}
                          </Accordion>
                        </div>
                    )}
                </CardContent>
                <CardFooter className="flex-col gap-4 pt-6 border-t mt-8">
                    <p className="text-sm text-muted-foreground">{referralSettings?.referralProgramDescription ?? ''}</p>
                    <Button onClick={handleJoinRequest} disabled={isSubmitting}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Request to Join Affiliate Program
                    </Button>
                </CardFooter>
            </Card>
         );
    }
    
    if (affiliateStatus === 'pending') {
        return (
             <Card className="text-center p-8">
                <Hourglass className="mx-auto h-12 w-12 text-primary mb-4 animate-spin"/>
                <CardTitle>Request Pending Approval</CardTitle>
                <CardDescription className="mt-2">
                    Your request to join the affiliate program is under review. You will be notified once it's processed.
                </CardDescription>
            </Card>
        );
    }
    
    if (affiliateStatus === 'rejected') {
        return (
             <Card className="text-center p-8 bg-destructive/10 border-destructive">
                <XCircle className="mx-auto h-12 w-12 text-destructive mb-4"/>
                <CardTitle>Request Denied</CardTitle>
                <CardDescription className="mt-2 text-destructive-foreground">
                    Unfortunately, your request to join the affiliate program was not approved at this time.
                </CardDescription>
            </Card>
        );
    }


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        Affiliate Dashboard
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Live Firestore Sync
                        </span>
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Track your real-time referrals and earnings.
                    </p>
                </div>
                <Button variant="outline" size="sm" onClick={fetchUserRealAffiliateData} disabled={isLoadingRealData}>
                    <RefreshCw className={`mr-2 h-4 w-4 ${isLoadingRealData ? 'animate-spin' : ''}`} />
                    Refresh Stats
                </Button>
            </div>
            
            <Card className="border border-border/60 shadow-sm">
                <CardHeader>
                    <CardTitle className="text-xl font-bold">Your Unique Referral Link</CardTitle>
                    <CardDescription>Share this link to earn recurring commissions on new member signups.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex w-full items-center space-x-2">
                        <Input value={referralLink} readOnly className="font-mono text-sm bg-muted/30" />
                        <Button type="button" onClick={copyToClipboard} className="shrink-0">
                            <Copy className="mr-2 h-4 w-4" /> Copy Link
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Your Referrals" value={stats.referrals.toString()} icon={Users} />
                <StatCard title="Total Clicks" value={stats.clicks.toString()} icon={MousePointerClick} />
                <StatCard title="Conversion Rate" value={stats.conversionRate} icon={Percent} />
                <StatCard title="Total Earnings" value={`$${stats.earnings.toFixed(2)}`} icon={DollarSign} />
            </div>

            <Card className="border border-border/60 shadow-sm">
                <CardHeader>
                    <CardTitle className="text-xl font-bold">Referred Users</CardTitle>
                    <CardDescription>A list of users who signed up using your referral link.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User Name</TableHead>
                                <TableHead>Signup Date</TableHead>
                                <TableHead>Membership Status</TableHead>
                                <TableHead className="text-right">Your Earnings</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {referredUsers.length > 0 ? referredUsers.map(ref => (
                                <TableRow key={ref.id} className="hover:bg-muted/40 transition-colors">
                                    <TableCell className="font-medium text-sm">{ref.name}</TableCell>
                                    <TableCell className="text-sm text-muted-foreground">{ref.date}</TableCell>
                                    <TableCell>
                                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${ref.status.includes('Pro') ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-muted text-muted-foreground'}`}>
                                        {ref.status}
                                      </span>
                                    </TableCell>
                                    <TableCell className="text-right font-bold text-sm text-emerald-500">{ref.earnings}</TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center h-28 text-muted-foreground text-sm">
                                      No referred users recorded yet. Share your referral link to start earning!
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}