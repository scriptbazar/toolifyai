'use client';

import * as React from 'react';
import {
  Home,
  Star,
  Ticket,
  LogOut,
  User,
  Settings,
  History,
  CreditCard,
  Menu,
  Users as UsersIcon,
  FileText,
  Bell,
  MessageSquare,
  LogIn,
  UserPlus
} from 'lucide-react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/common/Logo';
import { ModeToggle } from '@/components/common/ModeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User as FirebaseUser } from 'firebase/auth';
import type { DocumentData } from 'firebase/firestore';
import { NotificationDropdown } from '@/components/dashboard/NotificationDropdown';
import type { Announcement } from '@/ai/flows/announcement-flow.types';
import { LiveClock } from '@/components/common/LiveClock';


const allNavLinks = [
  { href: '/dashboard',           label: 'Dashboard',           icon: Home,        bg: 'bg-sky-100 dark:bg-sky-900/40',      color: 'text-sky-600 dark:text-sky-400' },
  { href: '/my-favorites',        label: 'My Favorites',        icon: Star,        bg: 'bg-yellow-100 dark:bg-yellow-900/40', color: 'text-yellow-600 dark:text-yellow-400' },
  { href: '/my-media',            label: 'My Media',            icon: FileText,    bg: 'bg-orange-100 dark:bg-orange-900/40', color: 'text-orange-600 dark:text-orange-400' },
  { href: '/usage-history',       label: 'Usage History',       icon: History,     bg: 'bg-indigo-100 dark:bg-indigo-900/40', color: 'text-indigo-600 dark:text-indigo-400' },
  { href: '/my-tickets',          label: 'My Tickets',          icon: Ticket,      bg: 'bg-rose-100 dark:bg-rose-900/40',    color: 'text-rose-600 dark:text-rose-400' },
  { href: '/manage-subscription', label: 'Manage Subscription', icon: CreditCard,  bg: 'bg-lime-100 dark:bg-lime-900/40',    color: 'text-lime-600 dark:text-lime-400' },
  { href: '/payment-history',     label: 'Payment History',     icon: CreditCard,  bg: 'bg-green-100 dark:bg-green-900/40',  color: 'text-green-600 dark:text-green-400' },
  { href: '/affiliate-program',   label: 'Affiliate Program',   icon: UsersIcon,   bg: 'bg-teal-100 dark:bg-teal-900/40',    color: 'text-teal-600 dark:text-teal-400' },
  { href: '/settings',            label: 'Profile Settings',    icon: Settings,    bg: 'bg-slate-100 dark:bg-slate-800',     color: 'text-slate-600 dark:text-slate-400' },
  { href: '/login-history',       label: 'Login History',       icon: History,     bg: 'bg-cyan-100 dark:bg-cyan-900/40',    color: 'text-cyan-600 dark:text-cyan-400' },
];


export function DashboardLayoutClient({
  children,
  user,
  userData,
  initialAnnouncements
}: {
  children: React.ReactNode;
  user: FirebaseUser;
  userData: DocumentData | null;
  initialAnnouncements: Announcement[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const [announcements, setAnnouncements] = React.useState(initialAnnouncements);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Make a call to our backend to clear the session cookie
      await fetch('/api/auth/session-logout', { method: 'POST' });
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      // Force redirect to clear cache
      window.location.href = '/login';
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Error",
        description: "Failed to log out. Please try again.",
        variant: "destructive",
      });
    }
  };
  
  const mobileNavContent = (
    <>
      <SheetHeader className="text-left border-b p-4">
         <SheetTitle>
           <Link href="/" className="flex items-center gap-2 font-semibold">
            <Logo />
            <span className="text-lg">ToolifyAI</span>
          </Link>
        </SheetTitle>
      </SheetHeader>
      <ScrollArea className="flex-1">
        <nav className="grid gap-0.5 text-sm font-medium p-4">
          {allNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 transition-all group',
                pathname === link.href
                  ? 'bg-primary text-primary-foreground shadow-md hover:bg-primary/90'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <span className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-all',
                pathname === link.href ? 'bg-white/20' : link.bg
              )}>
                <link.icon className={cn('h-4 w-4', pathname === link.href ? 'text-white' : link.color)} />
              </span>
              <span className="font-medium">{link.label}</span>
            </Link>
          ))}
        </nav>
      </ScrollArea>
       <div className="mt-auto p-4 border-t">
          <div className="grid grid-cols-2 gap-2">
            <Button asChild className="w-full justify-center" variant="outline">
              <Link href="/settings">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </Button>
            <Button variant="destructive" onClick={handleLogout} className="w-full justify-center">
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
    </>
  );

  const sidebarNav = (
    <div className="flex h-screen sticky top-0 overflow-hidden flex-col">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6 shrink-0">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Logo />
          <span className="text-xl font-bold">ToolifyAI</span>
        </Link>
      </div>
      <ScrollArea className="flex-1 overflow-hidden">
        <nav className="grid gap-0.5 items-start text-sm font-medium px-2 lg:px-3 py-3">
          {allNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all group',
                pathname === link.href
                  ? 'bg-primary text-primary-foreground shadow-md hover:bg-primary/90'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <span className={cn(
                'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-all',
                pathname === link.href ? 'bg-white/20' : link.bg
              )}>
                <link.icon className={cn('h-4 w-4', pathname === link.href ? 'text-white' : link.color)} />
              </span>
              <span className="font-medium">{link.label}</span>
            </Link>
          ))}
        </nav>
      </ScrollArea>
      <div className="mt-auto p-4 border-t shrink-0">
        <div className="grid grid-cols-2 gap-2">
          <Button asChild className="w-full justify-center" variant="outline" size="sm">
            <Link href="/settings">
              <User className="mr-1.5 h-3.5 w-3.5" />
              Profile
            </Link>
          </Button>
          <Button variant="destructive" onClick={handleLogout} className="w-full justify-center" size="sm">
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[260px_1fr]">
      {/* Left Sidebar - desktop only, independent scroll */}
      <div className="hidden border-r bg-muted/40 md:block">
        {sidebarNav}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col h-screen overflow-hidden">
        <header className="flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 lg:h-[60px] lg:px-6 shrink-0 z-50">
          {/* Mobile Logo */}
          <div className="flex items-center gap-2 font-semibold md:hidden">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
              <Logo />
              <span className="font-bold text-xl">ToolifyAI</span>
            </Link>
          </div>
          {/* Live Clock - Left side (desktop only) */}
          <div className="hidden md:flex flex-1 items-center">
            <LiveClock />
          </div>
          {/* Right side actions */}
          <div className="flex items-center gap-2 md:gap-4 ml-auto">
            <ModeToggle />
            <div className="flex items-center gap-2">
                <NotificationDropdown 
                    userId={user.uid} 
                    initialAnnouncements={announcements} 
                    onAnnouncementsRead={(readAnnouncements) => setAnnouncements(readAnnouncements)}
                />
                 <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="secondary" size="icon" className="rounded-full">
                       <Avatar className="h-8 w-8">
                         {(() => {
                           const userAvatarSrc = userData?.photoURL || (userData as any)?.avatarUrl || (userData as any)?.avatar || user?.photoURL || (user?.email ? `https://i.pravatar.cc/150?u=${encodeURIComponent(user.email)}` : 'https://i.pravatar.cc/150');
                           return <AvatarImage src={userAvatarSrc} alt={userData?.firstName || 'User'} />;
                         })()}
                         <AvatarFallback className="bg-primary/10 text-primary font-bold">{userData?.firstName?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                       </Avatar>
                      <span className="sr-only">Toggle user menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">
                          {userData ? `${userData.firstName} ${userData.lastName}` : 'User'}
                        </p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {user?.email || ''}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                     <DropdownMenuItem onClick={() => router.push(`/settings`)}>
                      <User className="mr-2 h-4 w-4" />
                      <span>Profile</span>
                    </DropdownMenuItem>
                     <DropdownMenuItem onClick={() => router.push(`/my-favorites`)}>
                      <Star className="mr-2 h-4 w-4" />
                      <span>My Favorites</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout}>
                       <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
             <Sheet>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 md:hidden"
                >
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col p-0">
                 <SheetHeader>
                    <SheetTitle className="sr-only">Menu</SheetTitle>
                 </SheetHeader>
                {mobileNavContent}
              </SheetContent>
            </Sheet>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto flex flex-col gap-4 p-4 lg:gap-6 lg:p-6 bg-muted/40">
           {children}
        </main>
      </div>
    </div>
  );
}