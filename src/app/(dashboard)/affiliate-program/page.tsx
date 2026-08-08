

export const dynamic = 'force-dynamic';

import { getSettings } from '@/ai/flows/settings-management';
import { type ReferralSettings, type FaqItem } from '@/ai/flows/settings-management.types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Construction } from 'lucide-react';
import { verifySessionOrToken } from '@/lib/firebase-admin-auth';
import { cookies } from 'next/headers';
import { getAdminDb } from '@/lib/firebase-admin';
import { AffiliateProgramClient } from './_components/AffiliateProgramClient';

export default async function AffiliateProgramPage() {
    let uid = '';
    let userData: any = null;
    let affiliateStats = { clicks: 0, referrals: 0, earnings: 0, conversionRate: '0.00%' };
    let referredUsersData: any[] = [];
    
    try {
        const cookieStore = await cookies();
        const session = cookieStore.get('session')?.value || '';
        const decodedClaims = await verifySessionOrToken(session);
        if (decodedClaims) {
            uid = decodedClaims.uid;
        }
    } catch (error) {
        console.error("Error getting user session for affiliate page:", error);
    }
    
    const settings = await getSettings();
    
    if (!settings.referral?.isReferralEnabled) {
        return (
            <Card className="text-center p-8">
                <Construction className="mx-auto h-12 w-12 text-primary mb-4"/>
                <CardTitle>Affiliate Program Not Available</CardTitle>
                <CardDescription className="mt-2">
                    Our affiliate program is currently disabled. Please check back later.
                </CardDescription>
            </Card>
        );
    }

    if (uid) {
        const adminDb = getAdminDb();
        if (adminDb) {
            const userDocSnap = await adminDb.collection('users').doc(uid).get().catch(() => null);
            if (userDocSnap && userDocSnap.exists) {
                userData = userDocSnap.data();
                const currentStatus = userData.affiliateStatus || 'not_joined';

                if (currentStatus === 'approved') {
                    const clicks = userData.affiliateClicks || 0;
                    
                    const referralsSnapshot = await adminDb.collection('users').where('referredBy', '==', uid).get().catch(() => null);
                    const referrals = referralsSnapshot ? referralsSnapshot.size : 0;
                    
                    const earnings = userData.affiliateEarnings || 0;
                    const conversionRate = clicks > 0 ? ((referrals / clicks) * 100).toFixed(2) + '%' : '0.00%';
                    
                    affiliateStats = { clicks, referrals, earnings, conversionRate };

                    if (referralsSnapshot && !referralsSnapshot.empty) {
                        referredUsersData = referralsSnapshot.docs.map(doc => {
                            const data = doc.data();
                            const isPro = data.planId && data.planId !== 'free';
                            const planPrice = settings.plan?.plans.find(p => p.id === data.planId)?.price || 0;
                            const commission = settings.referral?.commissionRate || 20;

                            return {
                                id: doc.id,
                                name: `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'User',
                                date: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : new Date().toLocaleDateString(),
                                status: isPro ? 'Pro Plan' : 'Free Plan',
                                earnings: isPro ? `$${(planPrice * (commission / 100)).toFixed(2)}` : '$0.00'
                            };
                        });
                    }
                }
            }
        }
    }

    return (
        <AffiliateProgramClient
            user={uid ? { uid } : null}
            initialAffiliateStatus={userData?.affiliateStatus || 'not_joined'}
            referralSettings={settings.referral ?? null}
            faqs={settings.faqs?.affiliateFaqs ?? []}
            initialStats={affiliateStats}
            initialReferredUsers={referredUsersData}
        />
    );
}
