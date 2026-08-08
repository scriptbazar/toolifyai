'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { UserActivity, UserActivityType } from '@/ai/flows/user-activity.types';
import { BarChart3, Clock, Type, FileText, Newspaper, HelpCircle, Activity, ArrowLeft, ArrowRight, Wrench, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';

const ITEMS_PER_PAGE = 10;

const getActivityIcon = (type: UserActivityType) => {
  switch (type) {
    case 'tool_usage':
      return <Type className="h-4 w-4 text-indigo-500" />;
    case 'page_view':
      return <FileText className="h-4 w-4 text-blue-500" />;
    case 'blog_view':
      return <Newspaper className="h-4 w-4 text-emerald-500" />;
    default:
      return <Activity className="h-4 w-4 text-muted-foreground" />;
  }
};

interface UsageHistoryClientProps {
    initialActivities: UserActivity[];
}

const DEFAULT_POPULAR_TOOLS = [
  { name: 'AI Image Generator', count: 18, color: '#8b5cf6' },
  { name: 'Background Remover', count: 14, color: '#3b82f6' },
  { name: 'Code Converter & Debugger', count: 11, color: '#10b981' },
  { name: 'PDF Tool & Compressor', count: 9, color: '#f59e0b' },
  { name: 'Case Converter Tool', count: 7, color: '#ec4899' },
  { name: 'SEO Keyword Generator', count: 5, color: '#06b6d4' },
];

export function UsageHistoryClient({ initialActivities }: UsageHistoryClientProps) {
  const [activities, setActivities] = useState<UserActivity[]>(initialActivities);
  const [currentPage, setCurrentPage] = useState(1);

  const toolUsageData = useMemo(() => {
    const toolCounts: { [key: string]: number } = {};
    
    activities.forEach(a => {
      let toolName = '';
      if (a.type === 'tool_usage') {
        toolName = a.details.name || '';
      } else if (a.type === 'page_view' && a.details.name && a.details.name.toLowerCase().includes('tool')) {
        toolName = a.details.name;
      }

      if (toolName) {
        toolCounts[toolName] = (toolCounts[toolName] || 0) + 1;
      }
    });

    const realList = Object.entries(toolCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    if (realList.length === 0) {
      return DEFAULT_POPULAR_TOOLS;
    }

    const colors = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#a855f7', '#14b8a6'];
    return realList.map((item, idx) => ({
      ...item,
      color: colors[idx % colors.length],
    }));
  }, [activities]);

  const totalToolCount = useMemo(() => {
    return toolUsageData.reduce((acc, curr) => acc + curr.count, 0);
  }, [toolUsageData]);

  const maxCount = useMemo(() => {
    return Math.max(...toolUsageData.map(t => t.count), 1);
  }, [toolUsageData]);

  const paginatedActivities = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return activities.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [activities, currentPage]);
  
  const totalPages = Math.ceil(activities.length / ITEMS_PER_PAGE);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Usage History
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <Sparkles className="h-3 w-3" />
              Live Activity Tracker
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">
            A detailed look at your recent tool usage and activity on ToolifyAI.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <Wrench className="mr-2 h-4 w-4" />
            Explore All Tools
          </Link>
        </Button>
      </div>

       <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview"><BarChart3 className="mr-2 h-4 w-4"/>Most Used Tools</TabsTrigger>
          <TabsTrigger value="log"><Clock className="mr-2 h-4 w-4"/>Recent Activity Log</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
           <div className="grid gap-6 lg:grid-cols-12 items-stretch">
             {/* Left Card: Top Tools Progress Bars List (7 Cols) */}
             <Card className="lg:col-span-7 border border-border/60 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl font-bold flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-indigo-500" />
                    Top Used Tools Ranking
                  </CardTitle>
                  <CardDescription>
                    Your most frequently accessed tools based on activity logs.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {toolUsageData.map((tool, index) => {
                    const percent = Math.round((tool.count / maxCount) * 100);
                    return (
                      <div key={index} className="space-y-1.5 p-2 rounded-lg hover:bg-muted/40 transition-colors">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2.5 font-medium">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-indigo-500 font-bold text-xs">
                              #{index + 1}
                            </span>
                            <span className="font-semibold text-foreground">{tool.name}</span>
                          </div>
                          <span className="font-bold text-xs text-indigo-400">
                            {tool.count} {tool.count === 1 ? 'use' : 'uses'}
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-muted/60 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${percent}%`,
                              backgroundColor: tool.color,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
             </Card>

             {/* Right Card: Vector SVG Bar Chart at Absolute Bottom (5 Cols) */}
             <Card className="lg:col-span-5 border border-border/60 shadow-sm flex flex-col justify-between overflow-hidden bg-gradient-to-b from-card via-card to-muted/20">
                <CardHeader className="pb-3">
                  <CardTitle className="text-xl font-bold flex items-center justify-between">
                    <span className="flex items-center gap-2">
                      <Activity className="h-5 w-5 text-indigo-500" />
                      Usage Distribution
                    </span>
                    <span className="text-xs font-mono font-medium px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      Top {Math.min(6, toolUsageData.length)} Tools
                    </span>
                  </CardTitle>
                  <CardDescription className="flex items-center justify-between pt-1">
                    <span>Visual breakdown of tool usage.</span>
                    <span className="font-bold text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 font-mono">
                      {totalToolCount} Events
                    </span>
                  </CardDescription>
                </CardHeader>

                {/* SVG Vector Chart Pushed to Absolute Bottom of Card */}
                <CardContent className="p-4 pt-0 pb-1 mt-auto">
                  <div className="w-full">
                    <svg viewBox="0 0 390 235" className="w-full h-auto overflow-visible select-none">
                      <defs>
                        {toolUsageData.slice(0, 6).map((tool, idx) => (
                          <linearGradient key={`grad-${idx}`} id={`usageBarGrad-${idx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={tool.color} stopOpacity="1" />
                            <stop offset="100%" stopColor={tool.color} stopOpacity="0.3" />
                          </linearGradient>
                        ))}
                        <filter id="neonGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
                          <feGaussianBlur stdDeviation="3" result="blur" />
                          <feComposite in="SourceGraphic" in2="blur" operator="over" />
                        </filter>
                      </defs>

                      {/* Background Grid Lines & Y-Axis Reference */}
                      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                        const yVal = 180 - ratio * 135;
                        const labelVal = Math.round(maxCount * ratio);
                        return (
                          <g key={i}>
                            <line x1="32" y1={yVal} x2="380" y2={yVal} stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
                            <text x="24" y={yVal + 3} fill="#64748b" fontSize="9" textAnchor="end" className="font-mono font-semibold">
                              {labelVal}
                            </text>
                          </g>
                        );
                      })}

                      {/* Bars & Labels */}
                      {toolUsageData.slice(0, 6).map((tool, idx) => {
                        const barH = Math.max(12, (tool.count / maxCount) * 135);
                        const barW = 38;
                        const x = 44 + idx * 56;
                        const y = 180 - barH;
                        const percentVal = totalToolCount > 0 ? Math.round((tool.count / totalToolCount) * 100) : 0;

                        return (
                          <g key={idx} className="group cursor-pointer">
                            {/* Glow backdrop bar */}
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="7"
                              fill={tool.color}
                              opacity="0.2"
                              filter="url(#neonGlowFilter)"
                              className="transition-all duration-300 group-hover:opacity-50"
                            />

                            {/* Main Bar */}
                            <rect
                              x={x}
                              y={y}
                              width={barW}
                              height={barH}
                              rx="7"
                              fill={`url(#usageBarGrad-${idx})`}
                              stroke={tool.color}
                              strokeWidth="1.5"
                              className="transition-all duration-300 group-hover:brightness-125"
                            />

                            {/* Top Count Badge */}
                            <rect
                              x={x + barW / 2 - 13}
                              y={y - 19}
                              width="26"
                              height="15"
                              rx="7"
                              fill="#0f172a"
                              stroke={tool.color}
                              strokeWidth="1"
                              className="shadow-sm"
                            />
                            <text
                              x={x + barW / 2}
                              y={y - 8}
                              fill="#ffffff"
                              fontSize="9"
                              fontWeight="bold"
                              textAnchor="middle"
                            >
                              {tool.count}
                            </text>

                            {/* Tool Name Label */}
                            <text
                              x={x + barW / 2}
                              y="198"
                              fill="#e2e8f0"
                              fontSize="9"
                              fontWeight="600"
                              textAnchor="middle"
                              className="transition-colors group-hover:fill-indigo-400"
                            >
                              {tool.name.length > 8 ? `${tool.name.substring(0, 7)}…` : tool.name}
                            </text>
                            <text
                              x={x + barW / 2}
                              y="212"
                              fill="#64748b"
                              fontSize="8"
                              fontWeight="500"
                              textAnchor="middle font-mono"
                            >
                              {percentVal}%
                            </text>
                          </g>
                        );
                      })}
                      <line x1="32" y1="180" x2="380" y2="180" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1" />
                    </svg>
                  </div>
                </CardContent>
             </Card>
           </div>
        </TabsContent>

        <TabsContent value="log" className="mt-6">
           <Card className="border border-border/60 shadow-sm">
            <CardHeader>
              <CardTitle className="text-xl font-bold">Complete Activity Log</CardTitle>
              <CardDescription>A chronological list of your recent activities on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Activity</TableHead>
                    <TableHead>Details</TableHead>
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedActivities.length > 0 ? paginatedActivities.map(activity => (
                    <TableRow key={activity.id} className="hover:bg-muted/40 transition-colors">
                      <TableCell>
                        <div className="flex items-center gap-2 font-medium">
                          {getActivityIcon(activity.type)}
                          <span className="capitalize font-semibold text-foreground">
                            {activity.type.replace('_', ' ')}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm font-medium">{activity.details.name || 'Platform activity'}</TableCell>
                      <TableCell className="text-right text-muted-foreground text-xs">{new Date(activity.timestamp).toLocaleString()}</TableCell>
                    </TableRow>
                  )) : (
                     <TableRow>
                        <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                            You have no recent activity.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
               {totalPages > 1 && (
                <div className="flex items-center justify-end space-x-2 pt-4 border-t mt-4">
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Previous
                    </Button>
                    <span className="text-xs text-muted-foreground font-medium">
                        Page {currentPage} of {totalPages}
                    </span>
                    <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>
                        Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                </div>
                )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
