'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Star,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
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
import Link from 'next/link';
import { updateReviewStatus, deleteReview } from '@/ai/flows/review-management';
import type { Review, ReviewStatus } from '@/ai/flows/review-management.types';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';

const getStatusBadge = (status: ReviewStatus) => {
  switch (status) {
    case 'approved':
      return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="mr-1 h-3 w-3"/>Approved</Badge>;
    case 'pending':
      return <Badge variant="secondary" className="bg-yellow-500 text-white hover:bg-yellow-600"><Clock className="mr-1 h-3 w-3"/>Pending</Badge>;
    case 'rejected':
      return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3"/>Rejected</Badge>;
  }
};

const StarRating = ({ rating }: { rating: number }) => (
  <div className="flex items-center">
    {[...Array(5)].map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground'}`}
      />
    ))}
  </div>
);

export default function ReviewManagementPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [activeFilter, setActiveFilter] = useState<ReviewStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listener for reviews ──────────────────────────────
  useEffect(() => {
    const q = query(collection(db, 'reviews'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: Review[] = snapshot.docs.map(doc => {
          const data = doc.data();
          let submittedOn: string;
          if (data.submittedOn instanceof Timestamp) {
            submittedOn = data.submittedOn.toDate().toISOString();
          } else if (data.submittedOn?.seconds) {
            submittedOn = new Date(data.submittedOn.seconds * 1000).toISOString();
          } else {
            submittedOn = new Date().toISOString();
          }

          return {
            id: doc.id,
            authorId: data.authorId || '',
            authorName: data.authorName || 'Anonymous',
            authorAvatar: data.authorAvatar || `https://i.pravatar.cc/150?u=${doc.id}`,
            comment: data.comment || '',
            toolId: data.toolId || '',
            toolName: data.toolName || 'Tool',
            rating: typeof data.rating === 'number' ? data.rating : 5,
            submittedOn,
            status: (data.status as ReviewStatus) || 'pending',
          };
        });

        // Sort descending by submittedOn date
        incoming.sort((a, b) => new Date(b.submittedOn).getTime() - new Date(a.submittedOn).getTime());

        // Detect new reviews submitted real-time
        if (!isFirstLoad.current) {
          const freshIds = new Set<string>();
          incoming.forEach(r => {
            if (!prevIds.current.has(r.id)) {
              freshIds.add(r.id);
            }
          });

          if (freshIds.size > 0) {
            setNewIds(prev => new Set([...prev, ...freshIds]));
            toast({
              title: '⭐ New Review Submitted!',
              description: `${freshIds.size} new review${freshIds.size > 1 ? 's' : ''} received in real-time.`,
            });
            setTimeout(() => {
              setNewIds(prev => {
                const next = new Set(prev);
                freshIds.forEach(id => next.delete(id));
                return next;
              });
            }, 8000);
          }
        }

        prevIds.current = new Set(incoming.map(r => r.id));
        isFirstLoad.current = false;
        setReviews(incoming);
        setLoading(false);
        setIsLive(true);
      },
      (error) => {
        console.error('reviews onSnapshot error:', error);
        setLoading(false);
        setIsLive(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const handleStatusUpdate = async (reviewId: string, status: 'approved' | 'rejected') => {
    const originalReviews = [...reviews];
    setReviews(prev => prev.map(r => r.id === reviewId ? { ...r, status } : r));

    const result = await updateReviewStatus(reviewId, status);
    if (result.success) {
      toast({ title: 'Success', description: `Review status updated to ${status} in real-time.` });
    } else {
      setReviews(originalReviews);
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const originalReviews = [...reviews];
    setReviews(prev => prev.filter(r => r.id !== reviewId));

    const result = await deleteReview(reviewId);
    if (result.success) {
      toast({ title: 'Success', description: 'Review has been deleted in real-time.' });
    } else {
      setReviews(originalReviews);
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  const filteredReviews = reviews.filter(review => {
    const filterMatch = activeFilter === 'all' || review.status === activeFilter;
    const searchMatch =
      review.authorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
      review.toolName.toLowerCase().includes(searchQuery.toLowerCase());
    return filterMatch && searchMatch;
  });

  const tabs: { id: ReviewStatus | 'all', label: string, icon: React.ElementType, count: number }[] = [
    { id: 'all', label: 'All Reviews', icon: Star, count: reviews.length },
    { id: 'pending', label: 'Pending', icon: Clock, count: reviews.filter(r => r.status === 'pending').length },
    { id: 'approved', label: 'Approved', icon: CheckCircle, count: reviews.filter(r => r.status === 'approved').length },
    { id: 'rejected', label: 'Rejected', icon: XCircle, count: reviews.filter(r => r.status === 'rejected').length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Review Management</h1>
        <p className="text-muted-foreground">
          Moderate and manage all user-submitted tool reviews in real-time.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            All Reviews
            {isLive ? (
              <span className="flex items-center gap-1.5 text-xs font-normal text-emerald-500 whitespace-nowrap">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Wifi className="h-3 w-3" />
                Live Firestore Sync
              </span>
            ) : (
              <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                <WifiOff className="h-3 w-3" /> Connecting...
              </span>
            )}
          </CardTitle>
          <CardDescription>
            View, approve, or reject user reviews from this panel.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {tabs.map(tab => (
                <Button key={tab.id} variant={activeFilter === tab.id ? 'default' : 'outline'} onClick={() => setActiveFilter(tab.id)} className="shrink-0">
                  <tab.icon className="mr-2 h-4 w-4" />
                  {tab.label} ({tab.count})
                </Button>
              ))}
            </div>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by user, tool, or comment..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-full sm:w-64"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Tool</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={7}><Skeleton className="h-10 w-full" /></TableCell>
                    </TableRow>
                  ))
                ) : filteredReviews.length > 0 ? (
                  filteredReviews.map(review => (
                    <TableRow
                      key={review.id}
                      className={
                        newIds.has(review.id)
                          ? 'bg-emerald-50 dark:bg-emerald-950/20 border-l-4 border-l-emerald-500 transition-colors'
                          : 'transition-colors hover:bg-muted/40'
                      }
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={review.authorAvatar} />
                            <AvatarFallback>{review.authorName.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="font-medium text-sm block">{review.authorName}</span>
                            {newIds.has(review.id) && (
                              <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                                ✦ New
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-sm">
                        <p className="truncate text-sm">{review.comment}</p>
                      </TableCell>
                      <TableCell>
                        <StarRating rating={review.rating} />
                      </TableCell>
                      <TableCell>
                        <Link href={`/tools/${review.toolId}`} className="text-primary hover:underline text-sm">
                          {review.toolName}
                        </Link>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {new Date(review.submittedOn).toLocaleDateString()}
                      </TableCell>
                      <TableCell>{getStatusBadge(review.status)}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {review.status !== 'approved' && <DropdownMenuItem onClick={() => handleStatusUpdate(review.id, 'approved')}><ThumbsUp className="mr-2 h-4 w-4 text-green-500" />Approve</DropdownMenuItem>}
                            {review.status !== 'rejected' && <DropdownMenuItem onClick={() => handleStatusUpdate(review.id, 'rejected')}><ThumbsDown className="mr-2 h-4 w-4 text-red-500" />Reject</DropdownMenuItem>}
                            <DropdownMenuSeparator />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-600">
                                  <Trash2 className="mr-2 h-4 w-4" />Delete
                                </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the review from the database.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDeleteReview(review.id)}>
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="h-48 text-center text-muted-foreground">
                      No reviews found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
