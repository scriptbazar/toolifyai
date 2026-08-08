'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Home, Newspaper, Mail, DollarSign, User, LogOut, Lightbulb, Star, LayoutDashboard, LogIn, UserPlus, History as HistoryIcon, Image as ImageIcon, Settings as SettingsIcon, ChevronRight } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Logo } from './Logo';
import { cn } from '@/lib/utils';
import { ModeToggle } from './ModeToggle';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const mainNavLinks = [
  { href: '/', label: 'Home', icon: Home, color: 'text-indigo-500 bg-indigo-500/10' },
  { href: '/blog', label: 'Blog', icon: Newspaper, color: 'text-purple-500 bg-purple-500/10' },
  { href: '/request-a-tool', label: 'Request a Tool', icon: Lightbulb, color: 'text-amber-500 bg-amber-500/10' },
  { href: '/contact-us', label: 'Contact Us', icon: Mail, color: 'text-sky-500 bg-sky-500/10' },
  { href: '/pricing', label: 'Pricing', icon: DollarSign, color: 'text-emerald-500 bg-emerald-500/10' },
];

export default function Header() {
  const { user, userData, isAdmin, loading } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const pathname = usePathname();
  
  const handleLogout = async () => {
    try {
      await signOut(auth);
      await fetch('/api/auth/session-logout', { method: 'POST' });
      toast({ title: 'Logged out successfully.' });
      window.location.href = '/';
    } catch (error) {
      console.error("Logout error:", error);
    }
  };
  
  const dashboardHref = isAdmin ? '/admin/dashboard' : '/dashboard';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <Logo />
            <span className="font-bold text-xl tracking-tight">ToolifyAI</span>
          </Link>
        </div>

        <nav className="hidden md:flex flex-1 items-center justify-center space-x-1">
          {mainNavLinks.map((link) => (
            <Button
              key={link.href}
              asChild
              variant={pathname === link.href ? 'secondary' : 'ghost'}
              className="font-medium text-sm"
            >
              <Link href={link.href}>
                <link.icon className={cn("mr-2 h-4 w-4", pathname === link.href ? "text-primary" : "text-muted-foreground")} />
                {link.label}
              </Link>
            </Button>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-4">
          <ModeToggle />

          {/* Explicitly check loading state to prevent flickering buttons */}
          {!loading && !user ? (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex font-bold">
                <Link href="/login">
                  <LogIn className="mr-2 h-4 w-4" />
                  Log in
                </Link>
              </Button>
              <Button asChild size="sm" className="font-bold shadow-md bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/signup">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Sign Up
                </Link>
              </Button>
            </div>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full ring-2 ring-primary/20">
                  <Avatar className="h-8 w-8">
                    {(userData?.photoURL || userData?.avatarUrl || user?.photoURL) ? (
                      <AvatarImage src={userData?.photoURL || userData?.avatarUrl || user?.photoURL || ''} alt={userData?.firstName || 'User'} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">{userData?.firstName?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                {/* User Info */}
                <DropdownMenuLabel>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      {(userData?.photoURL || userData?.avatarUrl || user?.photoURL) ? (
                        <AvatarImage src={userData?.photoURL || userData?.avatarUrl || user?.photoURL || ''} alt={userData?.firstName || 'User'} />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">{userData?.firstName?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-0.5 min-w-0">
                      <p className="text-sm font-semibold leading-none truncate">{userData ? `${userData.firstName} ${userData.lastName}` : 'User'}</p>
                      <p className="text-xs leading-none text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                
                {/* Dashboard Option */}
                <DropdownMenuItem asChild>
                  <Link href={dashboardHref} className="cursor-pointer w-full flex items-center font-medium">
                    <LayoutDashboard className="mr-2 h-4 w-4 text-sky-500" />
                    <span>Dashboard</span>
                  </Link>
                </DropdownMenuItem>

                <DropdownMenuSeparator />
                
                {/* Logout Option */}
                <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer font-medium">
                  <LogOut className="mr-2 h-4 w-4 text-red-500" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}

          {/* Mobile Sheet Navigation Menu */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-9 w-9">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[320px] p-0 flex flex-col h-full max-h-[100dvh] overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-br from-primary/15 via-background to-background border-b px-5 py-4 shrink-0">
                  <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                      <Logo className="h-7 w-7" />
                      <span className="font-black text-lg tracking-tight">ToolifyAI</span>
                    </SheetTitle>
                  </SheetHeader>

                  {user && (
                    <div className="flex items-center gap-3 p-2.5 bg-card/80 rounded-xl border border-border/60 mt-3 shadow-xs">
                      <Avatar className="h-9 w-9 ring-2 ring-primary/30 shrink-0">
                        {(userData?.photoURL || userData?.avatarUrl || user?.photoURL) ? (
                          <AvatarImage src={userData?.photoURL || userData?.avatarUrl || user?.photoURL || ''} alt={userData?.firstName || 'User'} />
                        ) : null}
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">{userData?.firstName?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                      </Avatar>
                      <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold truncate">{userData?.firstName ? `${userData.firstName} ${userData.lastName}` : 'User'}</span>
                        <span className="text-[11px] text-muted-foreground truncate">{user.email}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Nav Links */}
                <nav className="flex-1 flex flex-col gap-2 p-4 overflow-y-auto min-h-0">
                  {mainNavLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all duration-200 border shadow-xs',
                        pathname === link.href
                          ? 'bg-primary text-primary-foreground border-primary/30 shadow-md shadow-primary/20 scale-[1.01]'
                          : 'bg-card hover:bg-muted/80 border-border/60 text-foreground hover:scale-[1.01]'
                      )}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className={cn(
                          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all',
                          pathname === link.href ? 'bg-white/20 text-white' : (link.color || 'bg-muted')
                        )}>
                          <link.icon className="h-4.5 w-4.5" />
                        </span>
                        <span>{link.label}</span>
                      </div>
                      <ChevronRight className={cn("h-4 w-4 transition-transform", pathname === link.href ? "text-white" : "text-muted-foreground opacity-60")} />
                    </Link>
                  ))}
                </nav>

                {/* Bottom actions */}
                <div className="mt-auto border-t p-4 shrink-0 bg-background pb-14 sm:pb-6">
                  {!user ? (
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button asChild variant="outline" onClick={() => setIsOpen(false)} className="font-bold h-11 rounded-xl">
                        <Link href="/login">
                          <LogIn className="mr-2 h-4 w-4" />
                          Log in
                        </Link>
                      </Button>
                      <Button asChild onClick={() => setIsOpen(false)} className="font-bold h-11 rounded-xl shadow-md">
                        <Link href="/signup">
                          <UserPlus className="mr-2 h-4 w-4" />
                          Sign Up
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2.5">
                      <Button asChild onClick={() => setIsOpen(false)} className="font-bold h-11 rounded-xl shadow-md bg-primary hover:bg-primary/90 text-white">
                        <Link href={dashboardHref}>
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          Dashboard
                        </Link>
                      </Button>
                      <Button 
                        onClick={() => { setIsOpen(false); handleLogout(); }} 
                        variant="destructive" 
                        className="font-bold h-11 rounded-xl shadow-md bg-red-600 hover:bg-red-700 text-white"
                      >
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                      </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
