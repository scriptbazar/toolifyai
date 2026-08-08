

'use client';

import { useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { Megaphone } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';
import type { AdvertisementSettings } from '@/ai/flows/settings-management.types';

type AdPlaceholderProps = {
  className?: string;
  adSlotId?: string;
  adSettings: AdvertisementSettings | null;
};

interface UserData {
  planId?: 'free' | 'pro' | 'team';
  role?: 'user' | 'admin';
}

const AdSlot = ({ adCode }: { adCode: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !adCode) return;
    containerRef.current.innerHTML = adCode;

    const scripts = containerRef.current.querySelectorAll('script');
    scripts.forEach((oldScript) => {
      const newScript = document.createElement('script');
      Array.from(oldScript.attributes).forEach((attr) =>
        newScript.setAttribute(attr.name, attr.value)
      );
      newScript.text = oldScript.text;
      oldScript.parentNode?.replaceChild(newScript, oldScript);
    });
  }, [adCode]);

  return <div ref={containerRef} className="w-full flex justify-center items-center overflow-hidden" />;
};


export function AdPlaceholder({ className, adSlotId, adSettings }: AdPlaceholderProps) {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);


  useEffect(() => {
    const checkIsMobile = () => window.innerWidth < 768;
    setIsMobile(checkIsMobile());
    window.addEventListener('resize', () => setIsMobile(checkIsMobile()));

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        try {
          const fetchDocWithTimeout = async () => {
            const fetchPromise = getDoc(userDocRef);
            const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500));
            const snap = await Promise.race([fetchPromise, timeoutPromise]);
            return snap && snap.exists() ? snap.data() : null;
          };
          const data = await fetchDocWithTimeout();
          if (data) {
            setUserData({ planId: data.planId || 'free', role: data.role || 'user' });
          } else {
            setUserData({ planId: 'free', role: 'user' });
          }
        } catch (error) {
          console.error("Failed to fetch user data:", error);
          setUserData({ planId: 'free', role: 'user' });
        }
      } else {
        setUserData({ planId: 'free', role: 'user' }); // Treat non-logged-in users as free users
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <Skeleton className={cn('h-[100px] w-full', className)} />;
  }
  
  const isProUser = userData?.planId === 'pro' || userData?.planId === 'team';
  const isAdmin = userData?.role === 'admin';
  const adType = adSettings?.adType ?? 'none';
  const showAdsToPro = adSettings?.showAdsForPro ?? false;

  // Rule 1: Ads are globally disabled.
  if (adType === 'none') {
    return null;
  }
  
  // Rule 2: Pro users do not see ads, unless specifically enabled. Admins are exempt from this rule for debugging.
  if (isProUser && !showAdsToPro && !isAdmin) {
    return null;
  }

  // Rule 3: Process manual ad slots.
  if (adType === 'manual' && adSlotId) {
    const slot = adSettings?.manualAdSlots?.find(s => s.id === adSlotId);
    
    // If the slot has ad code, render it for everyone (respecting the pro user rule handled above).
    if (slot?.code) {
        const showOn = slot.showOn ?? { desktop: true, mobile: true };
        if ((isMobile && !showOn.mobile) || (!isMobile && !showOn.desktop)) {
            return null; // Don't render if disabled for the current device
        }

      return (
        <div className={cn('ad-slot-container', className)}>
            <AdSlot adCode={slot.code} />
        </div>
      );
    }
    
    // If the slot is empty, only show the placeholder for admins.
    if (isAdmin) {
       return (
          <div
            className={cn(
              'flex w-full min-h-[100px] items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-primary/10 p-4 text-center text-primary',
              className
            )}
          >
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5" />
              <p className="text-sm font-medium">Ad Slot: '{adSlotId}'</p>
            </div>
          </div>
        );
    }

    // For all other cases (slot not found, or user is not admin and slot is empty), render nothing.
    return null;
  }

  // Rule 4: Handle Auto Ads. These are managed by a script in the head,
  // so no specific placeholder needs to be rendered for users.
  return null;
}
