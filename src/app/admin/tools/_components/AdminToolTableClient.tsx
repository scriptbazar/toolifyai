'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AdminToolFilters } from './AdminToolFilters';
import type { Tool } from '@/ai/flows/tool-management.types';
import { AdminToolTable } from './AdminToolTable';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, Timestamp } from 'firebase/firestore';

interface AdminToolTableClientProps {
  initialTools?: Tool[];
  onToolUpdate?: () => void;
  onLiveChange?: (live: boolean) => void;
}

export function AdminToolTableClient({ initialTools = [], onToolUpdate, onLiveChange }: AdminToolTableClientProps) {
  const [allTools, setAllTools] = React.useState<Tool[]>(initialTools);
  const [filteredTools, setFilteredTools] = React.useState<Tool[]>(initialTools);
  const [currentPage, setCurrentPage] = React.useState(1);
  const router = useRouter();

  // ── Real-time Firestore listener for tools ─────────────────────────────────
  React.useEffect(() => {
    const q = query(collection(db, 'tools'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const incoming: Tool[] = snapshot.docs.map(doc => {
          const data = doc.data();
          let createdAt: string | undefined;
          if (data.createdAt instanceof Timestamp) {
            createdAt = data.createdAt.toDate().toISOString();
          } else if (data.createdAt?.seconds) {
            createdAt = new Date(data.createdAt.seconds * 1000).toISOString();
          } else if (typeof data.createdAt === 'string') {
            createdAt = data.createdAt;
          }

          return {
            id: doc.id,
            name: data.name || doc.id,
            slug: data.slug || doc.id,
            description: data.description || '',
            category: data.category || 'miscellaneous',
            plan: data.plan || 'Free',
            isNew: Boolean(data.isNew),
            status: data.status || 'Active',
            icon: data.icon || 'Wrench',
            howToUse: Array.isArray(data.howToUse) ? data.howToUse : undefined,
            createdAt: createdAt || new Date().toISOString(),
          };
        });

        incoming.sort((a, b) => a.name.localeCompare(b.name));
        setAllTools(incoming);
        setFilteredTools(incoming);
        onLiveChange?.(true);
      },
      (error) => {
        console.error('tools onSnapshot error:', error);
        onLiveChange?.(false);
      }
    );

    return () => unsubscribe();
  }, [onLiveChange]);

  const totalPages = Math.max(Math.ceil(filteredTools.length / 10), 1);

  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(Math.max(1, totalPages));
    }
  }, [filteredTools, totalPages, currentPage]);

  const handleRefresh = () => {
    router.refresh();
    onToolUpdate?.();
  };

  return (
    <>
      <AdminToolFilters allTools={allTools} setFilteredTools={setFilteredTools} />
      <AdminToolTable
        allTools={allTools}
        filteredTools={filteredTools}
        setFilteredTools={setFilteredTools}
        onToolUpdate={handleRefresh}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalPages={totalPages}
      />
    </>
  );
}
