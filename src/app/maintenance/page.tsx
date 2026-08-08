
'use client';

import { useEffect, useState } from 'react';
import { getSettings } from '@/ai/flows/settings-management';
import { type SecuritySettings } from '@/ai/flows/settings-management.types';
import { Logo } from '@/components/common/Logo';
import { Construction, Loader2, Wrench } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CountdownTimer } from '@/components/common/CountdownTimer';

export default function MaintenancePage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SecuritySettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMaintenanceSettings() {
      try {
        const appSettings = await getSettings();
        const securitySettings = appSettings.general?.security;
        if (securitySettings) {
           if (securitySettings.maintenanceModeUntil && typeof securitySettings.maintenanceModeUntil === 'string') {
              (securitySettings as any).maintenanceModeUntil = new Date(securitySettings.maintenanceModeUntil);
           }
          setSettings(securitySettings);
        }
      } catch (error) {
        console.error('Failed to load settings:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchMaintenanceSettings();
  }, []);

  const handleTimerEnd = () => {
    router.push('/');
  };

  if (loading) {
     return (
       <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-4">
           <Loader2 className="h-10 w-10 animate-spin text-primary" />
       </div>
     );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-200px)] p-4 text-center">
        <Wrench className="h-16 w-16 text-primary mb-4 animate-bounce" />
        <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-2">
            Under Maintenance
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground mb-8">
            {settings?.maintenanceModeMessage || "We're currently performing scheduled maintenance to improve our services. We'll be back online shortly. Thank you for your patience!"}
        </p>

        {settings?.maintenanceModeUntil && (
           <CountdownTimer
            expiryDate={new Date(settings.maintenanceModeUntil)}
            onTimerEnd={handleTimerEnd}
            className="flex space-x-4 md:space-x-8"
          >
           {(timeLeft) => (
             Object.entries(timeLeft).map(([interval, value]) => {
                if (value === 0 && interval !== 'seconds' && timeLeft.days === 0 && (interval !== 'minutes' || timeLeft.hours === 0)) {
                  return null;
                }
                return (
                  <div key={interval} className="flex flex-col items-center">
                    <span className="text-4xl md:text-6xl font-bold text-primary tabular-nums">
                      {String(value).padStart(2, '0')}
                    </span>
                    <span className="text-sm uppercase text-muted-foreground">{interval}</span>
                  </div>
                );
              }).filter(Boolean)
           )}
          </CountdownTimer>
        )}
    </div>
  );
}
