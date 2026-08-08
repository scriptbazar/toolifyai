'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Users, UserPlus, Search, MessageSquare, User, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { updateUserRole, deleteUser } from '@/ai/flows/user-management';
import { clearCache } from '@/ai/flows/utility-actions';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';

const UserTable = dynamic(() => import('@/components/admin/UserTable').then(mod => mod.UserTable), {
  loading: () => (
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
    </div>
  )
});

interface AppUser {
  id: string;
  name: string;
  email: string;
  userName?: string;
  role: 'admin' | 'user' | 'lead';
  type: 'Signup' | 'Lead' | 'Comment';
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
  createdAtString?: string;
  avatar?: string;
}

interface AdminUsersClientProps {
  initialUsers?: AppUser[];
  onLiveChange?: (live: boolean) => void;
}

export function AdminUsersClient({ initialUsers = [], onLiveChange }: AdminUsersClientProps) {
  const [allUsers, setAllUsers] = useState<AppUser[]>(initialUsers);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<'all' | 'signup' | 'lead' | 'comment'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const isFirstLoad = useRef(true);
  const prevIds = useRef<Set<string>>(new Set());

  // ── Real-time Firestore listeners for users & leads ───────────────────────
  useEffect(() => {
    let usersData: AppUser[] = [];
    let leadsData: AppUser[] = [];

    const mergeAndSet = () => {
      const combined = [...usersData, ...leadsData];
      combined.sort((a, b) => {
        const da = a.createdAtString ? new Date(a.createdAtString).getTime() : 0;
        const dbTime = b.createdAtString ? new Date(b.createdAtString).getTime() : 0;
        return dbTime - da;
      });

      // Detect new users / leads
      if (!isFirstLoad.current) {
        const freshIds = new Set<string>();
        combined.forEach(u => {
          if (!prevIds.current.has(u.id)) {
            freshIds.add(u.id);
          }
        });

        if (freshIds.size > 0) {
          toast({
            title: '👤 New User/Lead Real-time Synced!',
            description: `${freshIds.size} new account${freshIds.size > 1 ? 's' : ''} joined in real-time.`,
          });
        }
      }

      prevIds.current = new Set(combined.map(u => u.id));
      isFirstLoad.current = false;
      setAllUsers(combined);
      setLoading(false);
      onLiveChange?.(true);
    };

    // 1. Listen to 'users' collection
    const unSubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        usersData = snap.docs.map(doc => {
          const data = doc.data();
          let dateIso = new Date().toISOString();
          if (data.createdAt || data.submittedOn || data.timestamp) {
            const rawDate = data.createdAt || data.submittedOn || data.timestamp;
            if (rawDate instanceof Timestamp) {
              dateIso = rawDate.toDate().toISOString();
            } else if (rawDate.seconds) {
              dateIso = new Date(rawDate.seconds * 1000).toISOString();
            } else {
              const parsed = new Date(rawDate);
              if (!isNaN(parsed.getTime())) dateIso = parsed.toISOString();
            }
          }

          const firstName = data.firstName || '';
          const lastName = data.lastName || '';
          const fullName = (firstName || lastName) ? `${firstName} ${lastName}`.trim() : (data.name || data.email?.split('@')[0] || 'User');

          return {
            id: doc.id,
            name: fullName,
            email: data.email || '',
            userName: data.userName || data.username || undefined,
            role: (data.role as 'user' | 'admin') || 'user',
            type: 'Signup',
            createdAtString: dateIso,
            avatar: data.photoURL || data.avatarUrl || data.avatar,
          };
        });
        mergeAndSet();
      },
      (error) => {
        console.error('users onSnapshot error:', error);
        onLiveChange?.(false);
      }
    );

    // 2. Listen to 'leads' collection
    const unSubLeads = onSnapshot(
      collection(db, 'leads'),
      (snap) => {
        leadsData = snap.docs.map(doc => {
          const data = doc.data();
          let dateIso = new Date().toISOString();
          if (data.submittedOn || data.createdAt || data.timestamp) {
            const rawDate = data.submittedOn || data.createdAt || data.timestamp;
            if (rawDate instanceof Timestamp) {
              dateIso = rawDate.toDate().toISOString();
            } else if (rawDate.seconds) {
              dateIso = new Date(rawDate.seconds * 1000).toISOString();
            } else {
              const parsed = new Date(rawDate);
              if (!isNaN(parsed.getTime())) dateIso = parsed.toISOString();
            }
          }

          return {
            id: doc.id || data.email,
            name: data.name || data.email?.split('@')[0] || 'Chatbot Lead',
            email: data.email || '',
            role: 'lead',
            type: 'Lead',
            createdAtString: dateIso,
          };
        });
        mergeAndSet();
      },
      (error) => {
        console.error('leads onSnapshot error:', error);
      }
    );

    return () => {
      unSubUsers();
      unSubLeads();
    };
  }, [toast, onLiveChange]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    router.refresh();
    setTimeout(() => setIsRefreshing(false), 800);
  };

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const filteredUsers = useMemo(() => {
    return allUsers.filter(user => {
      const filterMatch = activeFilter === 'all' || user.type.toLowerCase() === activeFilter;
      const searchMatch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (user.userName && user.userName.toLowerCase().includes(searchQuery.toLowerCase()));
      return filterMatch && searchMatch;
    });
  }, [allUsers, activeFilter, searchQuery]);

  const paginatedUsers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredUsers.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredUsers, currentPage]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  const handleFilterChange = (filter: 'all' | 'signup' | 'lead' | 'comment') => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleRoleChange = async (userId: string, newRole: 'user' | 'admin') => {
    setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    const result = await updateUserRole({ userId, newRole });
    if (result.success) {
      await clearCache();
      toast({ title: 'Role Updated Live!', description: 'User role changed and synced across platform.' });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    setAllUsers(prev => prev.filter(u => u.id !== userId));
    const result = await deleteUser(userId);
    if (result.success) {
      await clearCache();
      toast({ title: 'User Deleted Live!', description: 'User account removed and synced.' });
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  return (
    <>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 w-full md:w-auto">
          <Button variant={activeFilter === 'all' ? 'default' : 'outline'} onClick={() => handleFilterChange('all')}>
            <Users className="mr-2 h-4 w-4" />
            All Users ({allUsers.length})
          </Button>
          <Button variant={activeFilter === 'signup' ? 'default' : 'outline'} onClick={() => handleFilterChange('signup')}>
            <UserPlus className="mr-2 h-4 w-4" />
            Signup ({allUsers.filter(u => u.type === 'Signup').length})
          </Button>
          <Button variant={activeFilter === 'lead' ? 'default' : 'outline'} onClick={() => handleFilterChange('lead')}>
            <User className="mr-2 h-4 w-4" />
            Leads ({allUsers.filter(u => u.type === 'Lead').length})
          </Button>
          <Button variant={activeFilter === 'comment' ? 'default' : 'outline'} onClick={() => handleFilterChange('comment')}>
            <MessageSquare className="mr-2 h-4 w-4" />
            Comments ({allUsers.filter(u => u.type === 'Comment').length})
          </Button>
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="pl-9 w-full"
            />
          </div>
          <Button onClick={handleManualRefresh} variant="outline" size="sm" className="gap-2 shrink-0">
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>
      <UserTable
        users={paginatedUsers}
        onRoleChange={handleRoleChange}
        onDeleteUser={handleDeleteUser}
      />

      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 text-sm border-t mt-4">
          <div className="text-muted-foreground">
            Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredUsers.length)} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredUsers.length)} of {filteredUsers.length} users
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </Button>
            <span className="text-muted-foreground font-medium px-2">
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
        </div>
      )}
    </>
  );
}
