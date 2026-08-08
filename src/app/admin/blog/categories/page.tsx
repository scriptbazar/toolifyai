'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { PlusCircle, Trash2, Edit, MoreHorizontal, Loader2, Save, Wifi, WifiOff, Tag } from 'lucide-react';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { addCategory, updateCategory, deleteCategory } from '@/ai/flows/blog-management';
import type { Category } from '@/ai/flows/blog-management.types';
import { useToast } from '@/hooks/use-toast';

// Client-side Firestore for real-time
import { db } from '@/lib/firebase';
import {
  collection, query, orderBy, onSnapshot,
  type QuerySnapshot, type DocumentData,
} from 'firebase/firestore';

interface CategoryWithCount extends Category {
  count: number;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', slug: '', description: '' });
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const { toast } = useToast();

  // ── Real-time listener for blogCategories ─────────────────────────────────
  useEffect(() => {
    const q = query(collection(db, 'blogCategories'), orderBy('name', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snap: QuerySnapshot<DocumentData>) => {
        const cats: CategoryWithCount[] = snap.docs.map(doc => ({
          id: doc.id,
          name: doc.data().name || '',
          slug: doc.data().slug || doc.id,
          description: doc.data().description || '',
          count: doc.data().count || 0,
        }));
        setCategories(cats);
        setLoading(false);
        setIsLive(true);
      },
      (error) => {
        console.error('blogCategories onSnapshot error:', error);
        setIsLive(false);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // ── Add category ──────────────────────────────────────────────────────────
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategory.name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }
    setIsAdding(true);
    const result = await addCategory(newCategory);
    if (result.success) {
      toast({ title: '✅ Category Added!', description: `"${newCategory.name}" is now live.` });
      setNewCategory({ name: '', slug: '', description: '' });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
    setIsAdding(false);
  };

  // ── Update category ───────────────────────────────────────────────────────
  const handleUpdateCategory = async () => {
    if (!isEditing) return;
    const result = await updateCategory(isEditing.id, {
      name: isEditing.name,
      slug: isEditing.slug,
      description: isEditing.description,
    });
    if (result.success) {
      toast({ title: '✅ Category Updated!' });
      setIsEditing(null);
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  // ── Delete category ───────────────────────────────────────────────────────
  const handleDeleteCategory = async (categoryId: string) => {
    const target = categories.find(c => c.id === categoryId);
    if (target && target.count > 0) {
      toast({
        title: 'Cannot Delete',
        description: `"${target.name}" has ${target.count} post(s). Reassign them first.`,
        variant: 'destructive',
      });
      return;
    }
    setIsDeleting(categoryId);
    const result = await deleteCategory(categoryId);
    if (result.success) {
      toast({ title: '🗑️ Category Deleted!' });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
    setIsDeleting(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const slug = name === 'name'
      ? value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
      : newCategory.slug;
    setNewCategory(prev => ({ ...prev, [name]: value, slug }));
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!isEditing) return;
    const { name, value } = e.target;
    const slug = name === 'name'
      ? value.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '')
      : isEditing.slug;
    setIsEditing(prev => prev ? { ...prev, [name]: value, slug } : null);
  };

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            Blog Categories
            <Badge variant="outline" className="text-xs font-normal">
              {categories.length} total
            </Badge>
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage categories for your blog posts. Changes sync in real-time.
          </p>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border bg-muted/30 text-sm">
          {isLive ? (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <Wifi className="h-3.5 w-3.5 text-emerald-500" />
              <span className="font-medium text-emerald-600 dark:text-emerald-400">Live Sync</span>
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-muted-foreground">Connecting...</span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Add New Category form ─────────────────────────────────────────── */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-primary" />
                Add New Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div>
                  <Label htmlFor="category-name">Name</Label>
                  <Input
                    id="category-name"
                    name="name"
                    value={newCategory.name}
                    onChange={handleInputChange}
                    placeholder="e.g., Technology"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    How it appears on your site.
                  </p>
                </div>
                <div>
                  <Label htmlFor="category-slug">Slug</Label>
                  <Input
                    id="category-slug"
                    name="slug"
                    value={newCategory.slug}
                    onChange={handleInputChange}
                    placeholder="e.g., technology"
                    disabled
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    URL-friendly version (auto-generated).
                  </p>
                </div>
                <div>
                  <Label htmlFor="category-description">Description</Label>
                  <Textarea
                    id="category-description"
                    name="description"
                    value={newCategory.description}
                    onChange={handleInputChange}
                    placeholder="A short description of this category."
                    rows={3}
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isAdding}>
                  {isAdding
                    ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Adding...</>
                    : <><PlusCircle className="mr-2 h-4 w-4" />Add Category</>
                  }
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* ── Existing Categories table ─────────────────────────────────────── */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-primary" />
                Existing Categories
                {isLive && (
                  <span className="ml-auto text-xs font-normal text-emerald-500 flex items-center gap-1">
                    <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Live
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Posts</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    [...Array(4)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-28" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-8 ml-auto" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : categories.length > 0 ? (
                    categories.map(cat => (
                      <TableRow key={cat.id} className="hover:bg-muted/40 transition-colors">
                        <TableCell className="font-semibold">{cat.name}</TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          /{cat.slug}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm max-w-xs truncate">
                          {cat.description || '—'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary">{cat.count}</Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" disabled={isDeleting === cat.id}>
                                {isDeleting === cat.id
                                  ? <Loader2 className="h-4 w-4 animate-spin" />
                                  : <MoreHorizontal className="h-4 w-4" />
                                }
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setIsEditing(cat)}>
                                <Edit className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem
                                    onSelect={(e) => e.preventDefault()}
                                    className="text-red-500 focus:text-red-500"
                                  >
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete "{cat.name}"?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This action cannot be undone. Posts in this category will not be deleted but will become uncategorized.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                      onClick={() => handleDeleteCategory(cat.id)}
                                    >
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
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                        No categories yet. Add your first one →
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Edit dialog ───────────────────────────────────────────────────────── */}
      <Dialog open={!!isEditing} onOpenChange={(open) => !open && setIsEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>
              Update the details for "{isEditing?.name}".
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input id="edit-name" name="name" value={isEditing?.name || ''} onChange={handleEditInputChange} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-slug">Slug</Label>
              <Input id="edit-slug" name="slug" value={isEditing?.slug || ''} disabled className="font-mono text-sm" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea id="edit-description" name="description" value={isEditing?.description || ''} onChange={handleEditInputChange} />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button onClick={handleUpdateCategory}>
              <Save className="mr-2 h-4 w-4" /> Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
