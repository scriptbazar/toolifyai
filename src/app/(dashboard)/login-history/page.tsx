'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Globe, CheckCircle, AlertTriangle, Loader2, ShieldCheck, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { getLoginHistory } from '@/ai/flows/user-activity';
import type { UserLoginHistory } from '@/ai/flows/user-activity.types';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useAuth } from '@/context/AuthContext';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const getDeviceIcon = (userAgent: string) => {
  if (!userAgent) return <Globe className="h-4 w-4 text-indigo-500" />;
  if (/mobile/i.test(userAgent)) return <Smartphone className="h-4 w-4 text-indigo-500" />;
  return <Globe className="h-4 w-4 text-indigo-500" />;
};

const parseUserAgent = (userAgent: string) => {
    if (!userAgent) return 'Web Browser / Desktop';
    if (/chrome/i.test(userAgent)) return 'Google Chrome';
    if (/firefox/i.test(userAgent)) return 'Mozilla Firefox';
    if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) return 'Apple Safari';
    if (/edg/i.test(userAgent)) return 'Microsoft Edge';
    const parts = userAgent.match(/\(([^)]+)\)/);
    return parts ? parts[1] : userAgent;
};

export default function LoginHistoryPage() {
    const { user, loading: authLoading } = useAuth();
    const [history, setHistory] = useState<UserLoginHistory[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchHistory = async () => {
        if (!user?.uid) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const serverData = await getLoginHistory(user.uid);
            setHistory(serverData);
        } catch (e) {
            console.warn("Login history fetch error:", e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isMounted = true;
        if (!authLoading && user?.uid) {
            getLoginHistory(user.uid).then(serverData => {
                if (isMounted && serverData) setHistory(serverData);
            }).catch(e => console.warn(e)).finally(() => {
                if (isMounted) setLoading(false);
            });
        } else if (!authLoading) {
            if (isMounted) setLoading(false);
        }
        return () => { isMounted = false; };
    }, [user?.uid, authLoading]);

    const totalPages = Math.max(1, Math.ceil(history.length / itemsPerPage));
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedHistory = history.slice(startIndex, startIndex + itemsPerPage);

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Login History
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Account Audit
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">
            A real-time record of your account logins and session security (Max 50 retained).
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchHistory} disabled={loading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh Logins
        </Button>
      </div>
      
      <Card className="border border-border/60 shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Your Recent Logins</CardTitle>
          <CardDescription>
            Showing {history.length > 0 ? `${startIndex + 1}–${Math.min(startIndex + itemsPerPage, history.length)}` : '0'} of {history.length} login sessions. Older entries beyond 50 are automatically pruned.
          </CardDescription>
        </CardHeader>
        <CardContent>
           <Alert className="mb-6">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              <AlertTitle>Security Note</AlertTitle>
              <AlertDescription>
                If you see any suspicious activity, please update your password immediately from the{' '}
                <Link href="/settings" className="font-bold underline">
                  Profile Settings
                </Link>{' '}
                page.
              </AlertDescription>
            </Alert>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Status</TableHead>
                <TableHead>Device / Browser</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>IP Address</TableHead>
                <TableHead>Date & Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading || authLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-36" /></TableCell>
                  </TableRow>
                ))
              ) : paginatedHistory.length > 0 ? (
                paginatedHistory.map((entry) => (
                  <TableRow key={entry.id} className="hover:bg-muted/40 transition-colors">
                    <TableCell>
                      <Badge variant="default" className="bg-emerald-500 hover:bg-emerald-600 font-semibold">
                        <CheckCircle className="mr-1 h-3 w-3" />
                        {entry.status || 'Success'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-2">
                           {getDeviceIcon(entry.userAgent)}
                           <span className="truncate max-w-xs font-medium text-sm">{parseUserAgent(entry.userAgent)}</span>
                        </div>
                    </TableCell>
                    <TableCell className="text-sm">{entry.location || 'Active Web Session'}</TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">{entry.ipAddress || '127.0.0.1'}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{new Date(entry.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-28 text-center text-muted-foreground text-sm">
                    No login history recorded yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>

        {totalPages > 1 && (
          <CardFooter className="flex items-center justify-between border-t py-4">
            <p className="text-xs text-muted-foreground font-medium">
              Page <span className="text-foreground font-bold">{currentPage}</span> of <span className="text-foreground font-bold">{totalPages}</span>
            </p>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="h-8 px-3"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>

              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setCurrentPage(pageNum)}
                      className="h-8 w-8 p-0 text-xs font-semibold"
                    >
                      {pageNum}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="h-8 px-3"
              >
                Next <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
