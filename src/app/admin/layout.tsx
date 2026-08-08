'use client';

import * as React from 'react';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Logo } from '@/components/common/Logo';
import { ModeToggle } from '@/components/common/ModeToggle';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';
import { AdminSidebarNav } from '@/components/admin/AdminSidebarNav';
import { LogOut, Menu, ShieldCheck, UserCog, Loader2 } from 'lucide-react';
import { LiveClock } from '@/components/common/LiveClock';

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();
  const { user, userData, loading, isAdmin, authResolved } = useAuth();
  
  const isLoginPage = pathname === '/admin/login';

  React.useEffect(() => {
    if (authResolved && !isLoginPage) {
        if (!user) {
            router.replace('/admin/login');
        } else if (userData !== null && !isAdmin) {
            toast({
                title: "Access Restricted",
                description: "You do not have permission to view the admin panel.",
                variant: "destructive"
            });
            router.replace('/dashboard');
        }
    }
  }, [user, userData, authResolved, isLoginPage, isAdmin, router, toast]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/session-logout', { method: 'POST' });
      toast({
        title: "Logged Out",
        description: "Admin session cleared successfully.",
      });
      router.push('/admin/login');
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  if (isLoginPage) return <>{children}</>;
  
  // Only show full-screen block until Firebase Auth resolves (~50ms from cache)
  if (!authResolved) {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
          <Logo className="h-16 w-16 animate-pulse" />
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            <p className="text-lg">Verifying Admin Access...</p>
          </div>
        </div>
    );
  }

  // Auth resolved but redirect in flight (no user or no admin role yet)
  if (!user || (userData !== null && !isAdmin)) {
    return (
        <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
    );
  }

  const mobileNavContent = (
    <>
      <SheetHeader className="text-left border-b p-4">
        <SheetTitle>
          <Link href="/admin" className="flex items-center gap-2 font-semibold">
            <Logo />
            <span className="text-lg">ToolifyAI Admin</span>
          </Link>
        </SheetTitle>
      </SheetHeader>
      <ScrollArea className="flex-1">
        <AdminSidebarNav />
      </ScrollArea>
      <div className="mt-auto p-4 border-t">
        <div className="grid grid-cols-2 gap-2">
          <Button asChild className="w-full justify-center" variant="outline" size="sm">
            <Link href="/admin/profile">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
              Profile
            </Link>
          </Button>
          <Button variant="destructive" onClick={handleLogout} className="w-full justify-center" size="sm">
            <LogOut className="mr-1.5 h-3.5 w-3.5" />
            Logout
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr]">
      {/* Left Sidebar - independent scroll */}
      <div className="hidden border-r bg-muted/40 md:flex md:flex-col h-screen sticky top-0 overflow-hidden">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6 shrink-0">
          <Link href="/admin" className="flex items-center gap-2 font-bold">
            <Logo />
            <span className="text-xl font-bold">ToolifyAI Admin</span>
          </Link>
        </div>
        <ScrollArea className="flex-1 overflow-hidden">
          <AdminSidebarNav />
        </ScrollArea>
        <div className="border-t p-4 shrink-0">
          <div className="grid grid-cols-2 gap-2">
            <Button asChild className="w-full justify-center" variant="outline" size="sm">
              <Link href="/admin/profile">
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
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

      {/* Main Content Area - header sticky, content scrolls */}
      <div className="flex flex-col h-screen overflow-hidden">
        <header className="flex h-14 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 lg:h-[60px] lg:px-6 shrink-0 z-50">
          {/* Mobile Logo */}
          <div className="flex-1 md:hidden">
            <Link href="/admin" className="flex items-center gap-2 font-bold">
              <Logo />
              <span className="font-bold">ToolifyAI Admin</span>
            </Link>
          </div>
          <div className="hidden md:flex flex-1 items-center">
            <LiveClock />
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3 ml-auto">
            <ModeToggle />

            {/* Desktop User Dropdown */}
            <div className="hidden md:flex items-center">
              {(() => {
                const adminAvatarUrl = (userData as any)?.avatar || user?.photoURL || (userData?.email ? `https://i.pravatar.cc/150?u=${encodeURIComponent(userData.email)}` : 'https://i.pravatar.cc/150?u=admin');
                return (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary" size="icon" className="rounded-full overflow-hidden">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={adminAvatarUrl} alt={userData?.firstName || 'Admin'} />
                          <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                            {userData?.firstName?.[0]?.toUpperCase() || 'A'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="sr-only">Toggle user menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {userData ? `${userData.firstName} ${userData.lastName}` : 'Admin'}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {userData?.email || 'admin@example.com'}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push(`/admin/profile`)}>
                    <ShieldCheck className="mr-2 h-4 w-4 text-primary" />
                    <span>Admin Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push(`/admin/users/${user?.uid}`)}>
                    <UserCog className="mr-2 h-4 w-4 text-sky-500" />
                    <span>Edit Admin Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
                );
              })()}
            </div>

            {/* Mobile hamburger menu */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 md:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Admin Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col p-0 w-[280px] sm:w-[300px]">
                <SheetHeader>
                  <SheetTitle className="sr-only">Admin Menu</SheetTitle>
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
