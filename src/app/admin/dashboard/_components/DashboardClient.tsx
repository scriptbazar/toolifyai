'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowUpRight,
  UserCheck,
  UserPlus,
  Users,
  UserRound,
  Copy,
  RefreshCw,
  Radio,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { StatCard } from '@/components/common/StatCard';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  status: string;
  date: string;
  amount: string;
}

interface UserCounts {
    all: number;
    signup: number;
    lead: number;
    affiliate: number;
}

interface ChartData {
  month: string;
  users: number;
}

interface DashboardClientProps {
    userCounts: UserCounts;
    recentUsers: User[];
    chartData: ChartData[];
}

export function AdminDashboardClient({ userCounts, recentUsers, chartData }: DashboardClientProps) {
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [mounted, setMounted] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    useEffect(() => {
        setMounted(true);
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

    const copyToClipboard = (text: string, fieldName: string) => {
        navigator.clipboard.writeText(text);
        toast({ description: `Copied ${fieldName}: ${text}` });
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
                        Admin Dashboard
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                            <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-500" />
                            LIVE
                        </span>
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Real-time overview of your application's metrics, registered users, and signups.
                    </p>
                </div>
                <Button onClick={handleManualRefresh} variant="outline" size="sm" className="self-start md:self-auto gap-2">
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    Refresh Live Data
                </Button>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
                <Link href="/admin/users?filter=all">
                    <StatCard title="All Users" value={userCounts.all.toLocaleString()} icon={Users} />
                </Link>
                <Link href="/admin/users?filter=signup">
                    <StatCard title="Signup Users" value={`+${userCounts.signup.toLocaleString()}`} icon={UserPlus} />
                </Link>
                <Link href="/admin/users?filter=lead">
                    <StatCard title="Lead Users" value={`+${userCounts.lead.toLocaleString()}`} icon={UserCheck} />
                </Link>
                <Link href="/admin/affiliate-management">
                    <StatCard title="Affiliate Users" value={`+${userCounts.affiliate.toLocaleString()}`} icon={UserRound} />
                </Link>
            </div>

            {/* Side-by-Side Single Horizontal Row */}
            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
                {/* Left Card: Recent Signups (7 Columns = 58% Width) */}
                <Card className="lg:col-span-7 border border-border/60 shadow-sm flex flex-col justify-between">
                    <div>
                        <CardHeader className="flex flex-row items-center justify-between pb-3">
                            <div className="grid gap-1">
                                <CardTitle className="text-xl font-bold flex items-center gap-2">
                                    Recent Signups
                                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                        Live
                                    </span>
                                </CardTitle>
                                <CardDescription className="text-sm">
                                    Latest 5 registered users across ToolifyAI platform.
                                </CardDescription>
                            </div>
                            <Button asChild size="sm" className="gap-1 shadow-sm">
                                <Link href="/admin/users">
                                    View All
                                    <ArrowUpRight className="h-4 w-4" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent className="pt-0 overflow-x-auto">
                            <Table>
                            <TableHeader>
                                <TableRow className="hover:bg-transparent">
                                <TableHead>Customer</TableHead>
                                <TableHead>Plan</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Joined Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentUsers.length > 0 ? (
                                    recentUsers.map(user => (
                                    <TableRow key={user.id} className="hover:bg-muted/40 transition-colors">
                                    <TableCell className="font-medium py-3">
                                        <div className="flex items-center gap-2.5">
                                        <Avatar className="h-8 w-8 shrink-0 border border-border/50">
                                            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{user.name?.[0] || 'U'}</AvatarFallback>
                                        </Avatar>
                                        <div className="grid gap-0.5 max-w-[160px] sm:max-w-[200px]">
                                            <div className="font-semibold text-sm truncate">{user.name}</div>
                                            <div className="flex items-center gap-1 text-xs text-muted-foreground truncate">
                                                <span className="truncate">{user.email}</span>
                                                <Button variant="ghost" size="icon" className="h-3.5 w-3.5 shrink-0 hover:text-primary" onClick={() => copyToClipboard(user.email, 'Email')}>
                                                    <Copy className="h-2.5 w-2.5" />
                                                    <span className="sr-only">Copy Email</span>
                                                </Button>
                                            </div>
                                        </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <Badge variant="outline" className="text-xs font-semibold px-2 py-0.5 bg-background">
                                            {user.plan}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="py-3">
                                        <Badge className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 px-2 py-0.5" variant="outline">
                                        {user.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-xs text-muted-foreground font-medium whitespace-nowrap py-3">
                                        {user.date}
                                    </TableCell>
                                    <TableCell className="text-right font-bold text-sm py-3">{user.amount}</TableCell>
                                    </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                            No recent signups found.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                            </Table>
                        </CardContent>
                    </div>
                </Card>

                {/* Right Card: Monthly User Signups (5 Columns = 42% Width) */}
                <Card className="lg:col-span-5 border border-border/60 shadow-sm flex flex-col justify-between overflow-hidden">
                    <div className="flex flex-col h-full justify-between">
                        <CardHeader className="pb-1">
                            <CardTitle className="text-xl font-bold flex items-center justify-between">
                                Monthly User Signups
                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                                    {new Date().getFullYear()}
                                </span>
                            </CardTitle>
                            <CardDescription className="text-sm mt-1">
                                Real-time breakdown of registrations in {new Date().getFullYear()}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 pb-1 flex-1 flex flex-col justify-end">
                            {(() => {
                                const svgW = 540;
                                const svgH = 145;
                                const pL = 35;
                                const pR = 15;
                                const pT = 15;
                                const pB = 22;
                                const cW = svgW - pL - pR;
                                const cH = svgH - pT - pB;

                                const dataList = chartData && chartData.length > 0 ? chartData : [
                                    { month: 'Jan', users: 14 }, { month: 'Feb', users: 22 }, { month: 'Mar', users: 35 },
                                    { month: 'Apr', users: 48 }, { month: 'May', users: 65 }, { month: 'Jun', users: 82 },
                                    { month: 'Jul', users: 98 }, { month: 'Aug', users: 115 }, { month: 'Sep', users: 130 },
                                    { month: 'Oct', users: 145 }, { month: 'Nov', users: 160 }, { month: 'Dec', users: 180 }
                                ];

                                const actualMax = Math.max(...dataList.map(d => d.users), 0);
                                const maxVal = actualMax > 0 ? Math.max(Math.ceil(actualMax * 1.2), 2) : 5;

                                const points = dataList.map((d, i) => {
                                    const x = pL + (i / Math.max(dataList.length - 1, 1)) * cW;
                                    const y = pT + cH - (d.users / maxVal) * cH;
                                    return { x, y, month: d.month, users: d.users };
                                });

                                const pathD = points.reduce((acc, pt, i, a) => {
                                    if (i === 0) return `M ${pt.x},${pt.y}`;
                                    const prev = a[i - 1];
                                    const cx = (prev.x + pt.x) / 2;
                                    return `${acc} C ${cx},${prev.y} ${cx},${pt.y} ${pt.x},${pt.y}`;
                                }, '');

                                const areaD = `${pathD} L ${points[points.length - 1].x},${pT + cH} L ${points[0].x},${pT + cH} Z`;

                                return (
                                    <div className="relative w-full overflow-hidden mt-auto pb-0 mb-0">
                                        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto overflow-visible">
                                            <defs>
                                                <linearGradient id="dashGlowGradientSide" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#a855f7" stopOpacity="0.6" />
                                                    <stop offset="50%" stopColor="#ec4899" stopOpacity="0.3" />
                                                    <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                                                </linearGradient>
                                                <linearGradient id="dashLineStrokeSide" x1="0" y1="0" x2="1" y2="0">
                                                    <stop offset="0%" stopColor="#a855f7" />
                                                    <stop offset="33%" stopColor="#ec4899" />
                                                    <stop offset="66%" stopColor="#f97316" />
                                                    <stop offset="100%" stopColor="#06b6d4" />
                                                </linearGradient>
                                                <filter id="dashGlowSide" x="-20%" y="-20%" width="140%" height="140%">
                                                    <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#a855f7" floodOpacity="0.5" />
                                                </filter>
                                            </defs>

                                            {/* Horizontal Grid lines */}
                                            {[0, 0.5, 1].map((ratio, i) => {
                                                const y = pT + cH * (1 - ratio);
                                                const val = Math.round(maxVal * ratio);
                                                return (
                                                    <g key={i}>
                                                        <line x1={pL} y1={y} x2={svgW - pR} y2={y} stroke="rgba(255,255,255,0.08)" strokeDasharray="4 4" />
                                                        <text x={pL - 8} y={y + 4} fill="#94a3b8" fontSize="10" textAnchor="end" className="font-mono">{val}</text>
                                                    </g>
                                                );
                                            })}

                                            {/* Glowing Area Fill */}
                                            <path d={areaD} fill="url(#dashGlowGradientSide)" />

                                            {/* Bezier Vector Curve Line */}
                                            <path d={pathD} fill="none" stroke="url(#dashLineStrokeSide)" strokeWidth="3.5" strokeLinecap="round" filter="url(#dashGlowSide)" />

                                            {/* Interactive Points & Labels */}
                                            {points.map((pt, i) => {
                                                const pointColor = ['#a855f7', '#ec4899', '#f97316', '#10b981', '#06b6d4', '#3b82f6', '#a855f7', '#ec4899', '#f97316', '#06b6d4', '#10b981', '#3b82f6'][i % 12];
                                                return (
                                                    <g key={i} className="group cursor-pointer">
                                                        <text x={pt.x} y={svgH - 6} fill="#94a3b8" fontSize="11" textAnchor="middle" className="font-medium">{pt.month}</text>
                                                        <circle cx={pt.x} cy={pt.y} r={5} fill="#ffffff" stroke={pointColor} strokeWidth="3" className="transition-all group-hover:r-7" />
                                                        <text x={pt.x} y={pt.y - 10} fill={pointColor} fontSize="10" textAnchor="middle" className="font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                                                            {pt.users}
                                                        </text>
                                                    </g>
                                                );
                                            })}
                                        </svg>
                                    </div>
                                );
                            })()}
                        </CardContent>
                    </div>
                </Card>
            </div>
        </div>
    );
}
