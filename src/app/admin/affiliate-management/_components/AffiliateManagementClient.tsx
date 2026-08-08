
'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Users,
  DollarSign,
  CreditCard,
  Send,
  Search,
  MoreHorizontal,
  BadgeCheck,
  ThumbsUp,
  ThumbsDown,
  Loader2,
  Eye,
  UserX,
  Copy,
  Trash2,
  PieChart as PieIcon,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
  DialogClose,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { updateAffiliateRequestStatus, getAffiliateDistributionStats, getAffiliates, getAffiliateRequests } from '@/ai/flows/user-management';
import { clearCache } from '@/ai/flows/utility-actions';
import type { Affiliate, ReferralRequest } from '@/ai/flows/user-management.types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { StatCard } from '@/components/common/StatCard';
import { RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface AffiliateManagementClientProps {
    initialRequests: any[];
    initialAffiliates: any[];
}

export function AffiliateManagementClient({ initialRequests, initialAffiliates }: AffiliateManagementClientProps) {
  const [affiliates, setAffiliates] = useState<Affiliate[]>(initialAffiliates);
  const [requests, setRequests] = useState<ReferralRequest[]>(initialRequests);
  const [distStats, setDistStats] = useState({ approved: initialAffiliates.length, pending: initialRequests.length, earners: initialAffiliates.filter(a => (a.earnings ?? 0) > 0).length, rejected: 0, total: initialAffiliates.length + initialRequests.length });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { toast } = useToast();

  const refreshLiveData = async () => {
    setIsRefreshing(true);
    await clearCache();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // ── Real-time Firestore listener for affiliates ───────────────────────────
  useEffect(() => {
    const q = query(collection(db, 'affiliates'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const allAffs: Affiliate[] = [];
        const allReqs: ReferralRequest[] = [];

        snapshot.docs.forEach(doc => {
          const data = doc.data();
          let requestedAt: string;
          if (data.requestedAt instanceof Timestamp) {
            requestedAt = data.requestedAt.toDate().toISOString();
          } else if (data.requestedAt?.seconds) {
            requestedAt = new Date(data.requestedAt.seconds * 1000).toISOString();
          } else {
            requestedAt = new Date().toISOString();
          }

          const status = data.affiliateStatus || 'pending';
          const affiliateObj: Affiliate = {
            id: doc.id,
            userId: doc.id,
            code: data.referralCode || doc.id.substring(0, 8),
            name: data.name || data.userName || data.userEmail?.split('@')[0] || 'Affiliate Partner',
            email: data.userEmail || data.email || '',
            avatar: data.avatar || `https://i.pravatar.cc/150?u=${doc.id}`,
            referrals: data.conversions || 0,
            earnings: data.earnings || 0,
            commissionRate: data.commissionRate || 20,
            status: status === 'approved' ? 'active' : status,
            createdAt: requestedAt,
          };

          if (status === 'approved') {
            allAffs.push(affiliateObj);
          } else if (status === 'pending') {
            allReqs.push({
              id: doc.id,
              affiliateId: doc.id,
              name: affiliateObj.name,
              email: affiliateObj.email,
              avatar: affiliateObj.avatar,
              requestDate: requestedAt,
              status: 'pending',
              createdAt: requestedAt,
            });
          }
        });

        setAffiliates(allAffs);
        setRequests(allReqs);
        setDistStats({
          approved: allAffs.length,
          pending: allReqs.length,
          earners: allAffs.filter(a => (a.earnings ?? 0) > 0).length,
          rejected: 0,
          total: allAffs.length + allReqs.length,
        });
      },
      (error) => {
        console.error('affiliates onSnapshot error:', error);
      }
    );

    return () => unsubscribe();
  }, []);
  
  const handleRequestUpdate = async (userId: string, status: 'approved' | 'rejected') => {
    const result = await updateAffiliateRequestStatus(userId, status);
    if (result.success) {
        toast({ title: 'Success', description: `Request has been ${status}.`});
        await refreshLiveData();
    } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive'});
    }
  }
  
  const handleRemoveAffiliate = async (affiliate: Affiliate) => {
    const result = await updateAffiliateRequestStatus(affiliate.id, 'rejected');
     if (result.success) {
        toast({ title: 'Affiliate Removed', description: `${affiliate.name} has been removed from the affiliate program.`});
        await refreshLiveData();
    } else {
        toast({ title: 'Error', description: result.message, variant: 'destructive'});
    }
  };

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  const filteredAffiliates = affiliates.filter(
    (affiliate) =>
      (affiliate.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (affiliate.email || '').toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const totalPages = Math.max(Math.ceil(filteredAffiliates.length / ITEMS_PER_PAGE), 1);
  const paginatedAffiliates = filteredAffiliates.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const totalEarnings = affiliates.reduce((sum, aff) => sum + (aff.earnings ?? 0), 0);
  
  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    toast({ description: `Copied ${fieldName}: ${text}` });
  };


  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Affiliate Management
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE Sync
            </span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your affiliate partners, review requests, and track real-time performance.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={refreshLiveData}
          disabled={isRefreshing}
          className="gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-indigo-500' : ''}`} />
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </div>

       <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-1 sm:w-auto sm:grid-cols-2">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="requests">
                Pending Requests
                {requests.length > 0 && <Badge className="ml-2">{requests.length}</Badge>}
            </TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="mt-6 space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatCard title="Total Affiliates" value={affiliates.length.toString()} icon={Users} onClick={() => setActiveTab('overview')} />
                <StatCard title="Pending Requests" value={requests.length.toString()} icon={Send} onClick={() => setActiveTab('requests')} />
                <StatCard title="Total Earnings" value={`$${totalEarnings.toFixed(2)}`} icon={DollarSign} />
                <StatCard title="Total Paid" value="$0.00" icon={CreditCard} />
            </div>

            {/* Side-by-Side Grid: Affiliate Partners Table & Donut Ring Distribution Chart */}
            <div className="grid gap-6 lg:grid-cols-12 items-stretch">
                {/* Left Card: Affiliate Partners Table (9 Cols = 75% Width - Super Wide) */}
                <Card className="lg:col-span-9 flex flex-col justify-between border border-border/60 shadow-sm">
                    <div>
                        <CardHeader>
                            <CardTitle className="text-xl font-bold">Affiliate Partners</CardTitle>
                            <CardDescription>
                                A list of all users who have joined the affiliate program.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="overflow-x-auto">
                            <div className="flex justify-end mb-4">
                                <div className="relative w-full sm:w-auto">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search affiliates..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-9"
                                />
                                </div>
                            </div>
                            <Table>
                                <TableHeader>
                                <TableRow>
                                    <TableHead className="min-w-[240px]">Affiliate</TableHead>
                                    <TableHead className="whitespace-nowrap">Referrals</TableHead>
                                    <TableHead className="whitespace-nowrap">Total Earnings</TableHead>
                                    <TableHead className="whitespace-nowrap">Status</TableHead>
                                    <TableHead className="text-right whitespace-nowrap">Actions</TableHead>
                                </TableRow>
                                </TableHeader>
                                <TableBody>
                                {paginatedAffiliates.length > 0 ? paginatedAffiliates.map((affiliate) => (
                                    <TableRow key={affiliate.id} className="cursor-pointer hover:bg-muted/40 transition-colors" onClick={() => { setSelectedAffiliate(affiliate); setIsDetailOpen(true); }}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                        <Avatar className="h-8 w-8 shrink-0">
                                            <AvatarImage src={affiliate.avatar} alt={affiliate.name} />
                                            <AvatarFallback>{(affiliate.name || 'A').charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="min-w-0">
                                            <div className="font-semibold text-sm truncate">{affiliate.name || 'Anonymous'}</div>
                                            <div className="text-xs text-muted-foreground truncate">
                                            {affiliate.email || ''}
                                            </div>
                                        </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-sm font-semibold whitespace-nowrap">{affiliate.referrals ?? 0}</TableCell>
                                    <TableCell className="text-sm font-bold text-emerald-500 whitespace-nowrap">${(affiliate.earnings ?? 0).toFixed(2)}</TableCell>
                                    <TableCell className="whitespace-nowrap">
                                        <Badge variant={affiliate.status === 'Active' ? 'default' : 'secondary'} className={affiliate.status === 'Active' ? 'bg-green-500 hover:bg-green-600' : ''}>
                                        <BadgeCheck className="mr-1 h-3 w-3"/>{affiliate.status || 'Active'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right whitespace-nowrap">
                                        <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button size="icon" variant="ghost" onClick={(e) => e.stopPropagation()}>
                                            <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); setSelectedAffiliate(affiliate); setIsDetailOpen(true); }}>
                                                <Eye className="mr-2 h-4 w-4" /> View Details
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                                <CreditCard className="mr-2 h-4 w-4" /> Mark as Paid
                                            </DropdownMenuItem>
                                             <DropdownMenuItem onClick={(e) => e.stopPropagation()}>
                                                <UserX className="mr-2 h-4 w-4 text-orange-500" /> 
                                                {affiliate.status === 'Active' ? 'Deactivate' : 'Activate'}
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                             <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-500">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Remove from Program
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This will remove the user from the affiliate program. They will no longer be an affiliate but their user account will NOT be deleted.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleRemoveAffiliate(affiliate)}>
                                                            Continue
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                             </AlertDialog>
                                        </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">No approved affiliates yet.</TableCell>
                                    </TableRow>
                                )}
                                </TableBody>
                            </Table>

                            {/* Pagination Controls (5 Users per Page) */}
                            {filteredAffiliates.length > 0 && (
                                <div className="flex items-center justify-between pt-4 mt-2 border-t border-border/40">
                                    <div className="text-xs text-muted-foreground">
                                        Showing <span className="font-semibold text-foreground">{Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredAffiliates.length)}</span> to{' '}
                                        <span className="font-semibold text-foreground">{Math.min(currentPage * ITEMS_PER_PAGE, filteredAffiliates.length)}</span> of{' '}
                                        <span className="font-semibold text-foreground">{filteredAffiliates.length}</span> affiliates
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                                            disabled={currentPage === 1}
                                            className="h-8 px-2 text-xs"
                                        >
                                            <ChevronLeft className="h-4 w-4 mr-1" />
                                            Previous
                                        </Button>

                                        <div className="text-xs font-semibold px-2 text-muted-foreground">
                                            Page <span className="text-foreground">{currentPage}</span> of {totalPages}
                                        </div>

                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                                            disabled={currentPage >= totalPages}
                                            className="h-8 px-2 text-xs"
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </div>
                </Card>

                {/* Right Card: Affiliate Distribution Donut Chart (3 Cols = 25% Width) */}
                <Card className="lg:col-span-3 border border-border/60 shadow-sm flex flex-col justify-between">
                    <div>
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                                <PieIcon className="h-4 w-4 text-indigo-500" />
                                Affiliate Distribution
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Real-time breakdown from Firestore database.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center justify-center pt-2">
                            {(() => {
                                const realApproved = distStats.approved;
                                const realEarners = distStats.earners;
                                const realPending = distStats.pending;
                                const realRejected = distStats.rejected;

                                const rawDist = [
                                    { name: 'Approved Affiliates', value: realApproved, color: '#10b981' },
                                    { name: 'Active Earners', value: realEarners, color: '#6366f1' },
                                    { name: 'Pending Requests', value: realPending, color: '#f59e0b' },
                                    { name: 'Rejected/Other', value: realRejected, color: '#ec4899' },
                                ];

                                const chartDist = rawDist.filter(d => d.value > 0).length > 0 
                                    ? rawDist.filter(d => d.value > 0)
                                    : [{ name: 'Approved Affiliates', value: 1, color: '#10b981' }];

                                const totalPieVal = chartDist.reduce((acc, item) => acc + item.value, 0) || 1;
                                const cx = 100;
                                const cy = 100;
                                const radius = 66;
                                const strokeWidth = 20;
                                const circumference = 2 * Math.PI * radius;
                                let accumulatedPercent = 0;

                                return (
                                    <div className="w-full flex flex-col items-center gap-4">
                                        {/* SVG Donut Chart */}
                                        <div className="relative flex items-center justify-center">
                                            <svg viewBox="0 0 200 200" className="w-[160px] h-[160px] -rotate-90">
                                                {chartDist.map((item, index) => {
                                                    const percentage = item.value / totalPieVal;
                                                    const strokeDasharray = `${percentage * circumference} ${circumference}`;
                                                    const strokeDashoffset = -accumulatedPercent * circumference;
                                                    accumulatedPercent += percentage;

                                                    return (
                                                        <circle
                                                            key={index}
                                                            cx={cx}
                                                            cy={cy}
                                                            r={radius}
                                                            fill="transparent"
                                                            stroke={item.color}
                                                            strokeWidth={strokeWidth}
                                                            strokeDasharray={strokeDasharray}
                                                            strokeDashoffset={strokeDashoffset}
                                                            className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                                                        />
                                                    );
                                                })}
                                            </svg>

                                            <div className="absolute text-center flex flex-col items-center justify-center">
                                                <span className="text-xl font-extrabold tracking-tight">{distStats.approved + distStats.pending}</span>
                                                <span className="text-[10px] text-muted-foreground font-medium">Total</span>
                                            </div>
                                        </div>

                                        {/* Legend Pills */}
                                        <div className="w-full flex flex-col gap-1.5 pt-1">
                                            {rawDist.map((item, index) => {
                                                const pct = totalPieVal > 0 ? Math.round((item.value / totalPieVal) * 100) : 0;
                                                return (
                                                    <div key={index} className="flex items-center justify-between p-1.5 rounded-md bg-muted/30 border border-border/40 text-xs">
                                                        <div className="flex items-center gap-1.5 min-w-0">
                                                            <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                                            <span className="font-medium truncate text-[11px]">{item.name}</span>
                                                        </div>
                                                        <span className="font-mono text-[11px] font-bold shrink-0 ml-1">{item.value}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })()}
                        </CardContent>
                    </div>
                </Card>
            </div>
        </TabsContent>
        <TabsContent value="requests" className="mt-6">
             <Card>
                <CardHeader>
                    <CardTitle>Pending Affiliate Requests</CardTitle>
                    <CardDescription>
                        Review and approve or reject new affiliate requests.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>User</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Request Date</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {requests.length > 0 ? requests.map((req) => (
                                <TableRow key={req.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar>
                                                <AvatarImage src={req.avatar} alt={req.name || 'User'} />
                                                <AvatarFallback>{(req.name || 'U').charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{req.name || 'User'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>{req.email || ''}</TableCell>
                                    <TableCell>{new Date(req.requestDate || Date.now()).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button variant="outline" size="sm" className="bg-green-500 hover:bg-green-600 text-white" onClick={() => handleRequestUpdate(req.id, 'approved')}>
                                                <ThumbsUp className="mr-2 h-4 w-4" />Approve
                                            </Button>
                                             <Button variant="destructive" size="sm" onClick={() => handleRequestUpdate(req.id, 'rejected')}>
                                                <ThumbsDown className="mr-2 h-4 w-4" />Reject
                                             </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-24 text-center">
                                        No pending requests.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Affiliate Details</DialogTitle>
            </DialogHeader>
            {selectedAffiliate && (
              <div className="space-y-4 py-4">
                  <div className="flex items-center gap-4">
                      <Avatar className="h-16 w-16">
                          <AvatarImage src={selectedAffiliate.avatar} alt={selectedAffiliate.name}/>
                          <AvatarFallback>{(selectedAffiliate.name || 'A').charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div>
                          <h3 className="text-lg font-semibold">{selectedAffiliate.name || 'Anonymous'}</h3>
                          <p className="text-sm text-muted-foreground">{selectedAffiliate.email || ''}</p>
                      </div>
                  </div>
                   <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="font-medium text-muted-foreground">User ID:</div>
                      <div className="flex items-center gap-1">
                          <span className="truncate">{selectedAffiliate.id}</span>
                           <Copy className="h-3 w-3 cursor-pointer" onClick={() => copyToClipboard(selectedAffiliate.id, 'User ID')} />
                      </div>
                      <div className="font-medium text-muted-foreground">Status:</div>
                      <div>
                          <Badge variant={selectedAffiliate.status === 'Active' ? 'default' : 'secondary'} className={selectedAffiliate.status === 'Active' ? 'bg-green-500 hover:bg-green-600' : ''}>
                              {selectedAffiliate.status || 'Active'}
                          </Badge>
                      </div>
                       <div className="font-medium text-muted-foreground">Total Referrals:</div>
                      <div>{selectedAffiliate.referrals ?? 0}</div>
                       <div className="font-medium text-muted-foreground">Total Earnings:</div>
                      <div>${(selectedAffiliate.earnings ?? 0).toFixed(2)}</div>
                   </div>
              </div>
            )}
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsDetailOpen(false)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

    </div>
  );
}
