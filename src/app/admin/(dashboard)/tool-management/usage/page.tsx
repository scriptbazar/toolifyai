'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { getToolUsageStats, getRecentToolActivity, type ToolUsageStat, type RecentToolActivity } from '@/ai/flows/user-activity';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart3, Clock, User, RefreshCw, TrendingUp, Activity, Radio } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

import dynamicImport from 'next/dynamic';

const ToolUsageCharts = dynamicImport(
    () => import('./_components/ToolUsageCharts'),
    {
        ssr: false,
        loading: () => <Skeleton className="h-[320px] w-full rounded-lg" />,
    }
);

export default function ToolUsagePage() {
    const [stats, setStats] = useState<ToolUsageStat[]>([]);
    const [recentActivity, setRecentActivity] = useState<RecentToolActivity[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const { toast } = useToast();

    const fetchData = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const [usageStats, activityLog] = await Promise.all([
                getToolUsageStats(),
                getRecentToolActivity(20)
            ]);
            setStats(usageStats);
            setRecentActivity(activityLog);
            setLastUpdated(new Date());
        } catch (error) {
            console.error("Failed to fetch tool usage data:", error);
            toast({ title: 'Error', description: 'Could not load tool usage data.', variant: 'destructive' });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [toast]);

    useEffect(() => {
        fetchData();
        // Real-time auto-refresh every 15 seconds
        const interval = setInterval(() => fetchData(true), 15000);
        return () => clearInterval(interval);
    }, [fetchData]);

    const totalUsage = useMemo(() => stats.reduce((sum, s) => sum + s.count, 0), [stats]);
    const topTool = useMemo(() => stats[0] || null, [stats]);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <Skeleton className="h-10 w-64 mb-2" />
                        <Skeleton className="h-5 w-96" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-28 rounded-xl" />)}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Skeleton className="h-80 rounded-xl" />
                    <Skeleton className="h-80 rounded-xl" />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 flex-col sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        Tool Usage Analytics
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
                            LIVE
                        </span>
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Track which tools are most popular and monitor real-time user activity.
                    </p>
                    {lastUpdated && (
                        <p className="text-xs text-muted-foreground mt-1">
                            Last updated: {lastUpdated.toLocaleTimeString()}
                        </p>
                    )}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchData(true)}
                    disabled={refreshing}
                    className="shrink-0 gap-2"
                >
                    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    {refreshing ? 'Refreshing...' : 'Refresh Live Data'}
                </Button>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                                <Activity className="h-5 w-5 text-primary" />
                            </span>
                            <div>
                                <p className="text-sm text-muted-foreground">Total Tool Uses</p>
                                <p className="text-2xl font-bold">{totalUsage.toLocaleString()}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 dark:bg-amber-900/40">
                                <TrendingUp className="h-5 w-5 text-amber-600" />
                            </span>
                            <div>
                                <p className="text-sm text-muted-foreground">Top Tool</p>
                                <p className="text-base font-bold truncate max-w-[140px]">{topTool?.toolName || '—'}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 dark:bg-green-900/40">
                                <BarChart3 className="h-5 w-5 text-green-600" />
                            </span>
                            <div>
                                <p className="text-sm text-muted-foreground">Unique Tools Used</p>
                                <p className="text-2xl font-bold">{stats.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="border border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <BarChart3 className="h-5 w-5 text-indigo-500" /> Most Used Tools
                        </CardTitle>
                        <CardDescription>Top tools breakdown by total usage count.</CardDescription>
                    </CardHeader>
                    <CardContent className="pt-2">
                        <ToolUsageCharts stats={stats} />
                    </CardContent>
                </Card>

                <Card className="border border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5 text-indigo-500" /> Recent Tool Activity
                        </CardTitle>
                        <CardDescription>Latest real-time tool usage across the platform.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="max-h-[360px] overflow-y-auto">
                            <Table>
                                <TableHeader className="sticky top-0 bg-background z-10">
                                    <TableRow>
                                        <TableHead>Tool</TableHead>
                                        <TableHead>User</TableHead>
                                        <TableHead className="text-right">Time</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recentActivity.map(activity => (
                                        <TableRow key={activity.id}>
                                            <TableCell className="font-medium">
                                                <Badge variant="secondary" className="text-xs font-medium bg-indigo-500/10 text-indigo-500 border-indigo-500/20">
                                                    {activity.toolName}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex items-center gap-1.5 text-sm">
                                                    <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                    <span className="truncate max-w-[120px] font-medium">{activity.userName}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-xs text-right text-muted-foreground whitespace-nowrap">
                                                {new Date(activity.timestamp).toLocaleString('en-IN', {
                                                    day: '2-digit', month: 'short',
                                                    hour: '2-digit', minute: '2-digit'
                                                })}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {recentActivity.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                                                <div className="flex flex-col items-center gap-2">
                                                    <Clock className="h-8 w-8 opacity-30" />
                                                    <p className="text-sm">No recent activity.</p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
