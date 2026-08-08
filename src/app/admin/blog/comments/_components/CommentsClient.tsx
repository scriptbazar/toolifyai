'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  MessageSquare,
  Clock,
  CheckCircle,
  Trash2,
  Search,
  MoreHorizontal,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';
import { updateCommentStatus } from '@/ai/flows/blog-management';
import type { Comment, CommentStatus } from '@/ai/flows/blog-management.types';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';

type FilterType = 'all' | CommentStatus;

const getStatusBadge = (status: CommentStatus) => {
  switch (status) {
    case 'approved':
      return <Badge variant="default" className="bg-green-500 hover:bg-green-600"><CheckCircle className="mr-1 h-3 w-3"/>Approved</Badge>;
    case 'pending':
      return <Badge variant="secondary" className="bg-yellow-500 text-white hover:bg-yellow-600"><Clock className="mr-1 h-3 w-3"/>Pending</Badge>;
    case 'rejected':
      return <Badge variant="destructive"><Trash2 className="mr-1 h-3 w-3"/>Rejected</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
};

interface CommentsClientProps {
    onLiveChange?: (live: boolean) => void;
}

export function CommentsClient({ onLiveChange }: CommentsClientProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listener ─────────────────────────────────────────
  useEffect(() => {
    const q = query(
      collection(db, 'comments'),
      orderBy('submittedOn', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: Comment[] = snapshot.docs.map(doc => {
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
            authorEmail: data.authorEmail || '',
            authorAvatar: data.authorAvatar || `https://i.pravatar.cc/150?u=${doc.id}`,
            comment: data.comment || '',
            postId: data.postId || '',
            postTitle: data.postTitle || 'Untitled Post',
            submittedOn,
            status: (data.status as CommentStatus) || 'pending',
          };
        });

        // Detect genuinely new comments (not present in previous snapshot)
        if (!isFirstLoad.current) {
          const freshIds = new Set<string>();
          incoming.forEach(c => {
            if (!prevIds.current.has(c.id)) {
              freshIds.add(c.id);
            }
          });

          if (freshIds.size > 0) {
            setNewIds(prev => new Set([...prev, ...freshIds]));
            toast({
              title: '💬 New Comment!',
              description: `${freshIds.size} new comment${freshIds.size > 1 ? 's' : ''} arrived.`,
            });
            // Clear "new" highlight after 8 seconds
            setTimeout(() => {
              setNewIds(prev => {
                const next = new Set(prev);
                freshIds.forEach(id => next.delete(id));
                return next;
              });
            }, 8000);
          }
        }

        prevIds.current = new Set(incoming.map(c => c.id));
        isFirstLoad.current = false;
        setComments(incoming);
        setIsLive(true);
        onLiveChange?.(true);
      },
      (error) => {
        console.error('Comments onSnapshot error:', error);
        setIsLive(false);
        onLiveChange?.(false);
      }
    );

    return () => unsubscribe();
  }, [toast, onLiveChange]);

  // ── Status update handler ────────────────────────────────────────────────
  const handleUpdateStatus = async (commentId: string, newStatus: CommentStatus) => {
    const originalComments = [...comments];
    setComments(prev => prev.map(c => c.id === commentId ? { ...c, status: newStatus } : c));

    try {
      const result = await updateCommentStatus(commentId, newStatus);
      if (result.success) {
        toast({ title: 'Comment Updated', description: `Marked as ${newStatus}.` });
      } else {
        throw new Error(result.message);
      }
    } catch (e: any) {
      setComments(originalComments);
      toast({ title: 'Update Failed', description: e.message || 'Could not update status.', variant: 'destructive' });
    }
  };

  // ── Filtering & search ───────────────────────────────────────────────────
  const filteredComments = comments.filter(c => {
    const filterMatch = activeFilter === 'all' || c.status === activeFilter;
    const q = searchQuery.toLowerCase();
    const searchMatch =
      c.authorName.toLowerCase().includes(q) ||
      c.comment.toLowerCase().includes(q) ||
      c.postTitle.toLowerCase().includes(q);
    return filterMatch && searchMatch;
  });

  const tabs: { id: FilterType; label: string; icon: React.ElementType }[] = [
    { id: 'all', label: 'All', icon: MessageSquare },
    { id: 'pending', label: 'Pending', icon: Clock },
    { id: 'approved', label: 'Approved', icon: CheckCircle },
    { id: 'rejected', label: 'Rejected', icon: Trash2 },
  ];

  const getCount = (status: FilterType) => {
    if (status === 'all') return comments.length;
    return comments.filter(c => c.status === status).length;
  };

  const pendingCount = getCount('pending');

  return (
    <>
      {/* ── Filter tabs + search ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 flex-wrap">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeFilter === tab.id ? 'default' : 'outline'}
              onClick={() => setActiveFilter(tab.id)}
              className="shrink-0"
            >
              <tab.icon className="mr-2 h-4 w-4" />
              {tab.label} ({getCount(tab.id)})
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {pendingCount > 0 && (
            <Badge className="bg-yellow-500 text-white gap-1.5 shrink-0">
              <Sparkles className="h-3 w-3" />
              {pendingCount} pending
            </Badge>
          )}
          <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search comments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-full sm:w-64"
          />
          </div>
        </div>
      </div>

      {/* ── Comments table ───────────────────────────────────────────────── */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Author</TableHead>
              <TableHead>Comment</TableHead>
              <TableHead>In Response To</TableHead>
              <TableHead>Submitted On</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredComments.length > 0 ? (
              filteredComments.map(comment => (
                <TableRow
                  key={comment.id}
                  className={
                    newIds.has(comment.id)
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-l-4 border-l-emerald-500 transition-colors'
                      : 'transition-colors'
                  }
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarImage src={comment.authorAvatar} alt={comment.authorName} />
                          <AvatarFallback>{comment.authorName.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        {newIds.has(comment.id) && (
                          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 border-2 border-background animate-pulse" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{comment.authorName}</p>
                        <p className="text-xs text-muted-foreground">{comment.authorEmail}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs">
                    <p className="truncate text-sm">{comment.comment}</p>
                    {newIds.has(comment.id) && (
                      <Badge className="mt-1 text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                        ✦ New
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Link href={`/blog/${comment.postId}`} className="text-primary hover:underline text-sm">
                      {comment.postTitle}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {new Date(comment.submittedOn).toLocaleString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </TableCell>
                  <TableCell>{getStatusBadge(comment.status as CommentStatus)}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        {comment.status !== 'approved' && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(comment.id, 'approved')}>
                            <ThumbsUp className="mr-2 h-4 w-4 text-green-500" /> Approve
                          </DropdownMenuItem>
                        )}
                        {comment.status !== 'pending' && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(comment.id, 'pending')}>
                            <Clock className="mr-2 h-4 w-4 text-yellow-500" /> Set Pending
                          </DropdownMenuItem>
                        )}
                        {comment.status !== 'rejected' && (
                          <DropdownMenuItem onClick={() => handleUpdateStatus(comment.id, 'rejected')}>
                            <ThumbsDown className="mr-2 h-4 w-4 text-red-500" /> Reject
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center text-muted-foreground">
                  {isLive ? 'No comments match the current filter.' : 'Connecting to live feed...'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
