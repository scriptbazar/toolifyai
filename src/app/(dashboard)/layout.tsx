
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { DashboardLayoutClient } from '@/app/(dashboard)/_components/DashboardLayoutClient';
import { Loader2 } from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useAuth } from '@/hooks/use-auth';
import { getAnnouncementsForUser } from '@/ai/flows/announcement-flow';
import type { Announcement } from '@/ai/flows/announcement-flow.types';

import { MaintenanceGuard } from '@/components/common/MaintenanceGuard';

export default function UserPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, userData, loading, isAdmin, authResolved } = useAuth();
  const router = useRouter();
  const [announcements, setAnnouncements] = React.useState<Announcement[]>([]);
  
  React.useEffect(() => {
    if (!loading && user?.uid) {
      import('@/lib/firebase').then(({ db }) => {
        import('firebase/firestore').then(({ collection, query, onSnapshot, Timestamp }) => {
          const q = query(collection(db, 'announcements'));
          const unsubscribe = onSnapshot(q, (snapshot) => {
            const list: Announcement[] = snapshot.docs.map(doc => {
              const data = doc.data();
              let createdAt: string;
              if (data.createdAt instanceof Timestamp) {
                createdAt = data.createdAt.toDate().toISOString();
              } else if (data.createdAt?.seconds) {
                createdAt = new Date(data.createdAt.seconds * 1000).toISOString();
              } else {
                createdAt = new Date().toISOString();
              }

              const readBy: string[] = Array.isArray(data.readBy) ? data.readBy : [];
              return {
                id: doc.id,
                title: data.title || 'Announcement',
                content: data.content || '',
                createdAt,
                readBy,
                isNew: !readBy.includes(user.uid),
              };
            });

            list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            setAnnouncements(list);
          }, (err) => console.error("Announcements onSnapshot error:", err));

          return () => unsubscribe();
        });
      });
    }
  }, [user?.uid, loading]);

  React.useEffect(() => {
    if (authResolved && !user) {
      router.replace('/login');
    }
  }, [user, authResolved, router]);

  // Only block on Firebase Auth resolving (~50ms from cache). Never block on Firestore userData.
  if (!authResolved) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
        <Logo className="h-16 w-16 animate-pulse" />
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <p className="text-lg">Loading Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const effectiveUserData = userData || {
    id: user?.uid || '',
    uid: user?.uid || '',
    firstName: user?.displayName?.split(' ')[0] || 'User',
    lastName: user?.displayName?.split(' ').slice(1).join(' ') || '',
    email: user?.email || '',
    role: isAdmin ? 'admin' : 'user',
    planId: 'free',
  };

  return (
    <MaintenanceGuard>
      <DashboardLayoutClient user={user} userData={effectiveUserData} initialAnnouncements={announcements}>
        {children}
      </DashboardLayoutClient>
    </MaintenanceGuard>
  );
}