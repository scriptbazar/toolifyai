'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  UserCheck,
  UserPlus,
  Users,
  Footprints,
  LogIn,
  LogOut,
  Activity,
  RefreshCw,
  Radio,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import dynamicImport from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { type AdminActivityLogItem } from '@/ai/flows/user-activity';
import Link from 'next/link';

const AnalyticsCharts = dynamicImport(
  () => import('./AnalyticsCharts'),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7 w-full">
        <Skeleton className="col-span-4 h-[350px] rounded-xl" />
        <Skeleton className="col-span-3 h-[350px] rounded-xl" />
      </div>
    ),
  }
);

interface ChartData {
  month: string;
  users: number;
}

interface PieChartData {
  name: string;
  value: number;
}

interface Stats {
    totalUsers: number;
    newUsers: number;
    totalLeads: number;
    activeUsers: number;
    totalUsersChange: string;
    totalLeadsChange: string;
    newUsersChange: string;
}

interface AdminAnalyticsClientProps {
    stats: Stats;
    lineChartData: ChartData[];
    pieChartData: PieChartData[];
    activityLog: AdminActivityLogItem[];
}

const ITEMS_PER_PAGE = 10;


export function AdminAnalyticsClient({ stats, lineChartData, pieChartData, activityLog }: AdminAnalyticsClientProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [currentPage, setCurrentPage] = useState(1);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Real-time auto-refresh analytics every 15 seconds
    const interval = setInterval(() => {
      router.refresh();
    }, 15000);
    return () => clearInterval(interval);
  }, [router]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 800);
  };
  
  const totalPages = Math.ceil(activityLog.length / ITEMS_PER_PAGE);
  const currentActivityLog = activityLog.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );


  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'activity', label: 'Activity Log' },
  ];
  
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'tool_usage': return <Activity className="h-4 w-4 text-blue-500" />;
      case 'login': return <LogIn className="h-4 w-4 text-green-500" />;
      case 'logout': return <LogOut className="h-4 w-4 text-red-500" />;
      default: return <Footprints className="h-4 w-4 text-gray-500" />;
    }
  }


  const renderOverview = () => {
      return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Users
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalUsersChange} from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
                  <UserCheck className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalLeads.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.totalLeadsChange} from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users (Live)</CardTitle>
                  <Activity className="h-4 w-4 text-emerald-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    {stats.activeUsers.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Active in last 5 minutes
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">New Signups (30d)</CardTitle>
                  <UserPlus className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.newUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.newUsersChange} from previous period
                  </p>
                </CardContent>
              </Card>
            </div>

            <AnalyticsCharts lineChartData={lineChartData} pieChartData={pieChartData} />
        </div>
      );
  };

   const renderActivityLog = () => (
    <Card>
      <CardHeader>
        <CardTitle>Admin & User Live Activity Log</CardTitle>
        <CardDescription>
          Real-time record of tool executions, logins, and key user actions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>User / Visitor</TableHead>
              <TableHead>Action Details</TableHead>
              <TableHead className="text-right">Timestamp</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentActivityLog.length > 0 ? (
              currentActivityLog.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getActivityIcon(log.type)}
                      <span className="capitalize text-xs font-medium">{log.type.replace('_', ' ')}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {log.userName || 'Anonymous Visitor'}
                  </TableCell>
                  <TableCell>
                    {log.details?.name || 'Activity logged'}
                  </TableCell>
                  <TableCell className="text-right text-xs text-muted-foreground">
                    {new Date(log.timestamp).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                  No recent activity logged.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {totalPages > 1 &&
          <div className="flex items-center justify-end space-x-2 py-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </Button>
          </div>
        }
      </CardContent>
    </Card>
  );

  return (
    <div className="flex-1 space-y-4">
      <header className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Analytics Dashboard
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
              LIVE
            </span>
          </h1>
          <p className="mt-1 text-muted-foreground">
            A real-time live overview of application performance, active users, tool usage, and user growth.
          </p>
        </div>

        <Button onClick={handleManualRefresh} variant="outline" size="sm" className="self-start md:self-auto gap-2">
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh Live Data
        </Button>
      </header>

      <div className="space-y-4">
        <div className="flex space-x-2">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              variant={activeTab === tab.id ? 'default' : 'outline'}
              className="capitalize"
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'activity' && renderActivityLog()}

      </div>
    </div>
  );
}
