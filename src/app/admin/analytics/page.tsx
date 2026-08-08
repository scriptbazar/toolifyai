export const dynamic = 'force-dynamic';

import { AdminAnalyticsClient } from './_components/AdminAnalyticsClient';
import { getAdminActivityLog } from '@/ai/flows/user-activity';
import { getAdminDb } from '@/lib/firebase-admin';
import { Timestamp } from 'firebase-admin/firestore';

interface ChartData {
  month: string;
  users: number;
}

interface UserCounts {
    totalUsers: number;
    newUsers: number;
    totalLeads: number;
    activeUsers: number;
    totalUsersChange: string;
    totalLeadsChange: string;
    newUsersChange: string;
}

interface PieChartData {
  name: string;
  value: number;
}


const calculatePercentageChange = (current: number, previous: number) => {
  if (previous === 0) {
    return current > 0 ? '+100%' : '0%';
  }
  const change = ((current - previous) / previous) * 100;
  return `${change >= 0 ? '+' : ''}${change.toFixed(1)}%`;
};

async function getAnalyticsData() {
    try {
        const adminDb = getAdminDb();

        const thirtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 30));
        const sixtyDaysAgo = new Date(new Date().setDate(new Date().getDate() - 60));
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

        const [
            usersSnap,
            leadsSnap,
            newUsersSnap,
            prevNewUsersSnap,
            activeUsersSnap,
            prevTotalLeadsSnap,
        ] = await Promise.all([
            adminDb.collection('users').count().get(),
            adminDb.collection('leads').count().get(),
            adminDb.collection('users').where('createdAt', '>=', thirtyDaysAgo).count().get(),
            adminDb.collection('users').where('createdAt', '>=', sixtyDaysAgo).where('createdAt', '<', thirtyDaysAgo).count().get(),
            adminDb.collection('users').where('lastActive', '>=', fiveMinutesAgo).count().get(),
            adminDb.collection('leads').where('createdAt', '<', thirtyDaysAgo).count().get(),
        ]);

        const totalUsers = usersSnap.data().count;
        const totalLeads = leadsSnap.data().count;
        const newUsersCount = newUsersSnap.data().count;
        const prevNewUsersCount = prevNewUsersSnap.data().count;
        const activeUsersCount = activeUsersSnap.data().count;
        const prevTotalUsers = totalUsers - newUsersCount;
        const prevTotalLeads = prevTotalLeadsSnap.data().count;
        
        const stats = { 
            totalUsers, 
            totalLeads,
            newUsers: newUsersCount,
            activeUsers: activeUsersCount,
            totalUsersChange: calculatePercentageChange(totalUsers, prevTotalUsers),
            totalLeadsChange: calculatePercentageChange(totalLeads, prevTotalLeads),
            newUsersChange: calculatePercentageChange(newUsersCount, prevNewUsersCount)
        };

        const allUsersSnap = await adminDb.collection('users').get();

        const monthlySignups: { [key: string]: number } = {};
        let freeCount = 0;
        let proCount = 0;
        let teamCount = 0;

        allUsersSnap.forEach(doc => {
            const user = doc.data();
            const plan = (user.planId || 'free').toLowerCase();
            if (plan === 'pro') proCount++;
            else if (plan === 'team') teamCount++;
            else freeCount++;
            
            if (user.createdAt && user.createdAt.seconds) {
                const date = (user.createdAt as Timestamp).toDate();
                if (date.getFullYear() === new Date().getFullYear()) {
                    const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
                    monthlySignups[monthKey] = (monthlySignups[monthKey] || 0) + 1;
                }
            }
        });
        
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const currentYear = new Date().getFullYear();
        const lineChartData: ChartData[] = Array.from({length: 12}, (_, i) => {
          const monthKey = `${currentYear}-${i}`;
          return {
            month: monthNames[i],
            users: monthlySignups[monthKey] || 0,
          };
        });
        
        let pieChartData: PieChartData[] = [
            { name: 'Free Users', value: freeCount },
            { name: 'Pro Users', value: proCount },
            { name: 'Team Users', value: teamCount },
            { name: 'Marketing Leads', value: totalLeads },
        ].filter(item => item.value > 0);

        if (pieChartData.length === 0) {
            pieChartData = [
                { name: 'Registered Users', value: totalUsers || 1 },
                { name: 'Leads', value: totalLeads || 0 },
            ];
        }
        
        return { stats, lineChartData, pieChartData };

      } catch (error) {
        console.error("Error fetching analytics data:", error);
        // Return default/empty state on error to prevent crash
        return {
             stats: { totalUsers: 0, newUsers: 0, totalLeads: 0, activeUsers: 0, totalUsersChange: '0%', totalLeadsChange: '0%', newUsersChange: '0%'},
             lineChartData: [],
             pieChartData: [],
        }
      }
}


export default async function AdminAnalyticsPage() {
  const { stats, lineChartData, pieChartData } = await getAnalyticsData();
  const activityLog = await getAdminActivityLog();

  return (
    <AdminAnalyticsClient 
        stats={stats}
        lineChartData={lineChartData}
        pieChartData={pieChartData}
        activityLog={activityLog}
    />
  );
}
