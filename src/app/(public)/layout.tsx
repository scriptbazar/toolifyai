

'use client';

import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';
import { AdBlockerDetector } from '@/components/common/AdBlockerDetector';
import { MaintenanceGuard } from '@/components/common/MaintenanceGuard';
import { FloatingQuickOrb } from '@/components/common/FloatingQuickOrb';

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MaintenanceGuard>
      <div className="relative flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-background">{children}</main>
        <Footer />
        <AdBlockerDetector />
        <FloatingQuickOrb />
      </div>
    </MaintenanceGuard>
  );
}
