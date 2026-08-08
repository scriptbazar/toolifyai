'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getSettings } from '@/ai/flows/settings-management';
import MaintenancePage from '@/app/maintenance/page';
import { usePathname } from 'next/navigation';

export function MaintenanceGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading: authLoading } = useAuth();
  const [isMaintenance, setIsMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    async function checkMaintenance() {
      try {
        const appSettings = await getSettings();
        const security = appSettings.general?.security || (appSettings as any).security;
        if (security?.maintenanceMode) {
          setIsMaintenance(true);
        }
      } catch (err) {
        console.error('Failed to check maintenance mode:', err);
      } finally {
        setLoading(false);
      }
    }

    checkMaintenance();
  }, []);

  // Admin users, admin routes (/admin), and /maintenance itself bypass maintenance mode
  if (isAdmin || pathname.startsWith('/admin') || pathname === '/maintenance') {
    return <>{children}</>;
  }

  if (!loading && isMaintenance) {
    return <MaintenancePage />;
  }

  return <>{children}</>;
}
