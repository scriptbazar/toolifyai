'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  FileText,
  CheckCircle,
  Edit,
  Trash2,
  Search,
  MoreHorizontal,
  Clock,
  Loader2,
  Sparkles,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from 'next/link';
import { deletePost, upsertPost } from '@/ai/flows/blog-management';
import { type Post, type PostStatus } from '@/ai/flows/blog-management.types';
import { useToast } from '@/hooks/use-toast';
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
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';

const ITEMS_PER_PAGE = 10;

interface AllPostsClientProps {
  initialPosts?: Post[];
  onLiveChange?: (live: boolean) => void;
}

export function AllPostsClient({ initialPosts = [], onLiveChange }: AllPostsClientProps) {
  const [allPosts, setAllPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<PostStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listener for blogPosts ─────────────────────────────
  useEffect(() => {
    const q = query(
      collection(db, 'blogPosts'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: Post[] = snapshot.docs.map(doc => {
          const data = doc.data();
          let createdAt: string;
          if (data.createdAt instanceof Timestamp) {
            createdAt = data.createdAt.toDate().toISOString();
          } else if (data.createdAt?.seconds) {
            createdAt = new Date(data.createdAt.seconds * 1000).toISOString();
          } else {
            createdAt = new Date().toISOString();
          }

          let publishedAt: string | undefined;
          if (data.publishedAt) {
            if (data.publishedAt instanceof Timestamp) {
              publishedAt = data.publishedAt.toDate().toISOString();
            } else if (data.publishedAt?.seconds) {
              publishedAt = new Date(data.publishedAt.seconds * 1000).toISOString();
            } else if (typeof data.publishedAt === 'string') {
              publishedAt = data.publishedAt;
            }
          }

          return {
            id: doc.id,
            title: data.title || 'Untitled Post',
            slug: data.slug || doc.id,
            content: data.content || '',
            category: data.category || 'General',
            tags: Array.isArray(data.tags) ? data.tags : [],
            imageUrl: data.imageUrl || undefined,
            imageHint: data.imageHint || undefined,
            status: (data.status as PostStatus) || 'Draft',
            createdAt,
            publishedAt,
            metaDescription: data.metaDescription || undefined,
            targetKeyword: data.targetKeyword || undefined,
            seoTitle: data.seoTitle || undefined,
            canonicalUrl: data.canonicalUrl || undefined,
          };
        });

        // Detect new posts added real-time
        if (!isFirstLoad.current) {
          const freshIds = new Set<string>();
          incoming.forEach(p => {
            if (!prevIds.current.has(p.id)) {
              freshIds.add(p.id);
            }
          });

          if (freshIds.size > 0) {
            setNewIds(prev => new Set([...prev, ...freshIds]));
            toast({
              title: '✍️ New Blog Post Synced!',
              description: `${freshIds.size} new post${freshIds.size > 1 ? 's' : ''} added in real-time.`,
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

        prevIds.current = new Set(incoming.map(p => p.id));
        isFirstLoad.current = false;
        setAllPosts(incoming);
        setLoading(false);
        onLiveChange?.(true);
      },
      (error) => {
        console.error('blogPosts onSnapshot error:', error);
        setLoading(false);
        onLiveChange?.(false);
      }
    );

    return () => unsubscribe();
  }, [toast, onLiveChange]);

  const handleToggleStatus = async (post: Post) => {
    const newStatus: PostStatus = post.status === 'Published' ? 'Draft' : 'Published';
    setAllPosts(prev => prev.map(p => p.id === post.id ? { ...p, status: newStatus } : p));
    const result = await upsertPost({ id: post.id, status: newStatus });
    if (!result.success) {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    } else {
      toast({ title: 'Status Updated Live!', description: `Post marked as ${newStatus} and synced live.` });
    }
  };

  const filteredPosts = useMemo(() => {
    let posts = allPosts;
    if (activeFilter !== 'All') {
      posts = posts.filter(p => p.status === activeFilter);
    }
    return posts.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [allPosts, searchQuery, activeFilter]);

  const paginatedPosts = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPosts.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredPosts, currentPage]);

  const totalPages = Math.ceil(filteredPosts.length / ITEMS_PER_PAGE);

  const handleDelete = async (postId: string) => {
    const originalPosts = [...allPosts];
    setAllPosts(prev => prev.filter(p => p.id !== postId));
    const result = await deletePost(postId);
    if (!result.success) {
      setAllPosts(originalPosts);
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    } else {
      toast({ title: 'Post Moved to Trash', description: 'The post status was updated to Trash in real-time.' });
    }
  };

  const getStatusBadge = (status: PostStatus) => {
    switch (status) {
      case 'Published':
        return <Badge className="bg-green-500 hover:bg-green-600"><CheckCircle className="mr-1 h-3 w-3" />Published</Badge>;
      case 'Draft':
        return <Badge variant="secondary"><Edit className="mr-1 h-3 w-3" />Draft</Badge>;
      case 'Scheduled':
        return <Badge variant="outline" className="text-blue-500 border-blue-500"><Clock className="mr-1 h-3 w-3" />Scheduled</Badge>;
      case 'Trash':
        return <Badge variant="destructive"><Trash2 className="mr-1 h-3 w-3" />Trashed</Badge>;
    }
  };

  const tabs: { id: PostStatus | 'All'; label: string; icon: React.ElementType }[] = [
    { id: 'All', label: 'All', icon: FileText },
    { id: 'Published', label: 'Published', icon: CheckCircle },
    { id: 'Draft', label: 'Drafts', icon: Edit },
    { id: 'Scheduled', label: 'Scheduled', icon: Clock },
    { id: 'Trash', label: 'Trash', icon: Trash2 },
  ];

  const getCount = (status: PostStatus | 'All') => {
    if (status === 'All') return allPosts.length;
    return allPosts.filter(p => p.status === status).length;
  };

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 flex-wrap">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              variant={activeFilter === tab.id ? 'default' : 'outline'}
              onClick={() => { setActiveFilter(tab.id); setCurrentPage(1); }}
              className="shrink-0"
            >
              <tab.icon className="mr-2 h-4 w-4" />
              {tab.label} ({getCount(tab.id)})
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="pl-9 w-full sm:w-64"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Published Date</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              ))
            ) : paginatedPosts.length > 0 ? (
              paginatedPosts.map(post => (
                <TableRow
                  key={post.id || post.slug}
                  className={
                    newIds.has(post.id)
                      ? 'bg-emerald-50 dark:bg-emerald-950/20 border-l-4 border-l-emerald-500 transition-colors'
                      : 'transition-colors hover:bg-muted/40'
                  }
                >
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <span>{post.title}</span>
                      {newIds.has(post.id) && (
                        <Badge className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-300">
                          ✦ New
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(post.status as PostStatus)}</TableCell>
                  <TableCell>{post.category}</TableCell>
                  <TableCell>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : '—'}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleToggleStatus(post)}>
                          <CheckCircle className="mr-2 h-4 w-4 text-emerald-500" />
                          {post.status === 'Published' ? 'Unpublish (Make Draft)' : 'Publish Live'}
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/blog/add-new?edit=${post.id}`}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </Link>
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-red-500">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action will move the post to the trash in real-time.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(post.id)}>
                                Move to Trash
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
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                  No blog posts found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end space-x-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
