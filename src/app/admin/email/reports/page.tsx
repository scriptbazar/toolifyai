
'use client';

import { useState, useEffect } from 'react';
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
import {
  Mail,
  MousePointerClick,
  TrendingUp,
  UserX,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { getEmailLog, type EmailLog } from '@/ai/flows/send-email';
import { clearCache } from '@/ai/flows/utility-actions';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';


interface ReportStats {
    totalSent: number;
    openRate: number;
    clickRate: number;
    unsubscribeRate: number;
}

interface EngagementData {
    date: string;
    sent: number;
}

interface TopEmail {
    subject: string;
    sent: number;
}


export default function EmailReportsPage() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [stats, setStats] = useState<ReportStats>({ totalSent: 0, openRate: 0, clickRate: 0, unsubscribeRate: 0 });
    const [engagementData, setEngagementData] = useState<EngagementData[]>([]);
    const [topEmails, setTopEmails] = useState<TopEmail[]>([]);
    const [timeRange, setTimeRange] = useState('7d');

  useEffect(() => {
    async function fetchReportData() {
      setLoading(true);
      try {
        await clearCache();
        const emails = await getEmailLog();
        
        // Real Stats from Firestore emailLog
        const totalSent = emails.length;
        const totalOpened = emails.filter(e => ['opened', 'clicked', 'unsubscribed'].includes(e.status)).length;
        const totalClicked = emails.filter(e => e.status === 'clicked').length;
        const totalUnsubscribed = emails.filter(e => e.status === 'unsubscribed').length;

        const openRate = totalSent > 0 ? (totalOpened / totalSent) * 100 : 0;
        const clickRate = totalOpened > 0 ? (totalClicked / totalOpened) * 100 : 0;
        const unsubscribeRate = totalSent > 0 ? (totalUnsubscribed / totalSent) * 100 : 0;
        
        setStats({ 
            totalSent, 
            openRate: parseFloat(openRate.toFixed(1)), 
            clickRate: parseFloat(clickRate.toFixed(1)), 
            unsubscribeRate: parseFloat(unsubscribeRate.toFixed(1))
        });

        // Real Engagement Data for selected time range
        const days = parseInt(timeRange) || 7;
        const dateCounts: { [key: string]: number } = {};
        
        for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            dateCounts[key] = 0;
        }

        if (emails.length > 0) {
            emails.forEach(email => {
                const emailDateObj = new Date(email.date || email.timestamp);
                if (!isNaN(emailDateObj.getTime())) {
                    const formattedKey = emailDateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    if (formattedKey in dateCounts) {
                        dateCounts[formattedKey]++;
                    }
                }
            });
        }

        const chartData = Object.entries(dateCounts).map(([date, sent]) => ({ date, sent }));
        setEngagementData(chartData);

        // Real Top Emails (by subject count)
        const subjectCounts: { [key: string]: number } = {};
        if (emails.length > 0) {
            emails.forEach(email => {
                const subj = email.subject || 'General Email';
                subjectCounts[subj] = (subjectCounts[subj] || 0) + 1;
            });
        }
        
        const sortedTopEmails = Object.entries(subjectCounts)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 10)
            .map(([subject, sent]) => ({ subject, sent }));

        setTopEmails(sortedTopEmails);

      } catch (err: any) {
        console.error("Failed to load email reports:", err);
        setError("Could not load report data. Please try again later.");
      } finally {
        setLoading(false);
      }
    }
    fetchReportData();
    const interval = setInterval(fetchReportData, 10000);
    return () => clearInterval(interval);
  }, [timeRange]);

  if (loading) {
    return (
        <div className="space-y-6">
             <Skeleton className="h-10 w-1/3" />
             <Skeleton className="h-8 w-2/3" />
             <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                 {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28" />)}
             </div>
             <Skeleton className="h-96" />
        </div>
    )
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
  }

  return (
    <div className="space-y-6">
       <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
          Email Reports
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Realtime Firestore
          </span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Analyze real-time performance and sent email logs from your database.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Emails Sent</CardTitle>
            <Mail className="h-4 w-4 text-indigo-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalSent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total real emails logged in Firestore.</p>
          </CardContent>
        </Card>
        <Card className="border border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Open Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-500">{stats.openRate}%</div>
            <p className="text-xs text-muted-foreground">Real-time open rate metrics</p>
          </CardContent>
        </Card>
        <Card className="border border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Click Rate</CardTitle>
            <MousePointerClick className="h-4 w-4 text-cyan-500" />
          </CardHeader>
          <CardContent>
             <div className="text-2xl font-bold text-cyan-500">{stats.clickRate}%</div>
            <p className="text-xs text-muted-foreground">Real-time click engagement</p>
          </CardContent>
        </Card>
        <Card className="border border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unsubscribe Rate</CardTitle>
            <UserX className="h-4 w-4 text-rose-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-rose-500">{stats.unsubscribeRate}%</div>
            <p className="text-xs text-muted-foreground">Real-time unsubscribes</p>
          </CardContent>
        </Card>
      </div>

       {/* Side-by-Side Single Row Grid: Top Sent Emails (Left 7 Cols) & Email Engagement (Right 5 Cols) */}
       <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Left Card: Top Sent Emails (7 Cols = 58.3% Width - Super Wide) */}
          <Card className="lg:col-span-7 border border-border/60 shadow-sm flex flex-col justify-between">
              <div>
                <CardHeader className="pb-2">
                    <CardTitle className="text-xl font-bold">Top Sent Emails</CardTitle>
                    <CardDescription>Most frequently dispatched real email subjects from logs.</CardDescription>
                </CardHeader>
                <CardContent className="pt-2 overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead className="min-w-[280px]">Subject Line</TableHead>
                            <TableHead className="text-right whitespace-nowrap">Times Sent</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {topEmails.length > 0 ? topEmails.map((email, index) => (
                            <TableRow key={index} className="hover:bg-muted/40 transition-colors">
                                <TableCell className="font-medium text-sm">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500 font-bold text-[10px]">
                                      #{index + 1}
                                    </span>
                                    <span className="font-semibold text-foreground text-sm" title={email.subject}>{email.subject}</span>
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-bold text-sm text-indigo-400 whitespace-nowrap">
                                  {email.sent.toLocaleString()} times
                                </TableCell>
                            </TableRow>
                            )) : (
                              <TableRow>
                                <TableCell colSpan={2} className="h-32 text-center text-muted-foreground text-sm">
                                  No email log records found yet. Use AI Email Composer to send real emails!
                                </TableCell>
                              </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
              </div>
          </Card>

          {/* Right Card: Email Engagement Over Time Chart (5 Cols = 41.7% Width) */}
          <Card className="lg:col-span-5 border border-border/60 shadow-sm flex flex-col justify-between overflow-hidden">
            <div className="flex flex-col h-full justify-between">
              <CardHeader className="flex flex-row items-center justify-between pb-1">
                <div>
                  <CardTitle className="text-lg font-bold">Email Engagement</CardTitle>
                  <CardDescription className="text-xs">Real-time emails sent by date.</CardDescription>
                </div>
                <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-[120px] h-8 text-xs">
                        <SelectValue placeholder="Range" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="7d">Last 7 days</SelectItem>
                        <SelectItem value="30d">Last 30 days</SelectItem>
                        <SelectItem value="90d">Last 90 days</SelectItem>
                    </SelectContent>
                </Select>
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

                  const dataList = engagementData;
                  const actualMax = Math.max(...dataList.map(d => d.sent), 0);
                  const maxVal = actualMax > 0 ? Math.max(Math.ceil(actualMax * 1.25), 5) : 5;

                  const points = dataList.map((d, i) => {
                    const x = pL + (i / Math.max(dataList.length - 1, 1)) * cW;
                    const y = pT + cH - (d.sent / maxVal) * cH;
                    return { x, y, date: d.date, sent: d.sent };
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
                          <linearGradient id="emailReportGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.6" />
                            <stop offset="50%" stopColor="#a855f7" stopOpacity="0.3" />
                            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.0" />
                          </linearGradient>
                          <linearGradient id="emailReportStroke" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#6366f1" />
                            <stop offset="50%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#ec4899" />
                          </linearGradient>
                          <filter id="emailGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                            <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#6366f1" floodOpacity="0.5" />
                          </filter>
                        </defs>

                        {/* Grid lines */}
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
                        <path d={areaD} fill="url(#emailReportGlow)" />

                        {/* Bezier Vector Curve Line */}
                        <path d={pathD} fill="none" stroke="url(#emailReportStroke)" strokeWidth="3.5" strokeLinecap="round" filter="url(#emailGlowFilter)" />

                        {/* Interactive Points */}
                        {points.map((pt, i) => (
                          <g key={i} className="group cursor-pointer">
                            <text x={pt.x} y={svgH - 6} fill="#94a3b8" fontSize="10" textAnchor="middle" className="font-medium">{pt.date}</text>
                            <circle cx={pt.x} cy={pt.y} r={4.5} fill="#ffffff" stroke="#6366f1" strokeWidth="2.5" className="transition-all group-hover:r-6" />
                            <text x={pt.x} y={pt.y - 10} fill="#6366f1" fontSize="10" textAnchor="middle" className="font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                              {pt.sent}
                            </text>
                          </g>
                        ))}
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
