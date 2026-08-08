'use client';

import {
  Home,
  LineChart,
  Settings,
  Users,
  PenSquare,
  Package,
  History,
  GitCommitVertical,
  Megaphone,
  Mail,
  BookText,
  Ticket,
  FileText as FileTextIcon,
  PlusCircle,
  LayoutGrid,
  BarChart3,
  Cog,
  UserPlus,
  SlidersHorizontal,
  ListChecks,
  CreditCard,
  Footprints,
  HelpCircle,
  PanelLeft,
  Lightbulb,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const navLinks = [
  { href: '/admin/dashboard',          label: 'Dashboard',          icon: Home,               bg: 'bg-sky-100 dark:bg-sky-900/40',       color: 'text-sky-600 dark:text-sky-400' },
  { href: '/admin/users',              label: 'User Management',    icon: Users,              bg: 'bg-violet-100 dark:bg-violet-900/40', color: 'text-violet-600 dark:text-violet-400' },
  { href: '/admin/analytics',          label: 'Analytics',          icon: LineChart,          bg: 'bg-amber-100 dark:bg-amber-900/40',   color: 'text-amber-600 dark:text-amber-400' },
  { href: '/admin/ticket-management',  label: 'Ticket Management',  icon: Ticket,             bg: 'bg-rose-100 dark:bg-rose-900/40',     color: 'text-rose-600 dark:text-rose-400' },
  { href: '/admin/announcement',       label: 'Announcement',       icon: Megaphone,          bg: 'bg-cyan-100 dark:bg-cyan-900/40',     color: 'text-cyan-600 dark:text-cyan-400' },
  { href: '/admin/payment-history',    label: 'Payment History',    icon: History,            bg: 'bg-lime-100 dark:bg-lime-900/40',     color: 'text-lime-600 dark:text-lime-400' },
  { href: '/admin/affiliate-management', label: 'Affiliate Mgmt',  icon: GitCommitVertical,  bg: 'bg-emerald-100 dark:bg-emerald-900/40', color: 'text-emerald-600 dark:text-emerald-400' },
  { href: '/admin/review-management',  label: 'Review Management',  icon: TrendingUp,         bg: 'bg-orange-100 dark:bg-orange-900/40', color: 'text-orange-600 dark:text-orange-400' },
  { href: '/admin/advertisement',      label: 'Advertisement',      icon: Megaphone,          bg: 'bg-pink-100 dark:bg-pink-900/40',     color: 'text-pink-600 dark:text-pink-400' },
];

const toolManagementLinks = [
  { href: '/admin/tools',                     icon: Package,    label: 'All Tools',      bg: 'bg-slate-100 dark:bg-slate-800',      color: 'text-slate-600 dark:text-slate-400' },
  { href: '/admin/tools/new',                 icon: PlusCircle, label: 'Add New Tool',   bg: 'bg-green-100 dark:bg-green-900/40',   color: 'text-green-600 dark:text-green-400' },
  { href: '/admin/tool-management/requests',  icon: Lightbulb,  label: 'Tool Requests',  bg: 'bg-yellow-100 dark:bg-yellow-900/40', color: 'text-yellow-600 dark:text-yellow-400' },
  { href: '/admin/tool-management/usage',     icon: TrendingUp, label: 'Tool Usage',     bg: 'bg-blue-100 dark:bg-blue-900/40',     color: 'text-blue-600 dark:text-blue-400' },
];

const blogManagementLinks = [
  { href: '/admin/blog/all-posts', icon: FileTextIcon, label: 'All Posts',     bg: 'bg-sky-100 dark:bg-sky-900/40',     color: 'text-sky-600 dark:text-sky-400' },
  { href: '/admin/blog/add-new',   icon: PlusCircle,   label: 'Add New Post',  bg: 'bg-green-100 dark:bg-green-900/40', color: 'text-green-600 dark:text-green-400' },
  { href: '/admin/blog/categories',icon: LayoutGrid,   label: 'Categories',    bg: 'bg-orange-100 dark:bg-orange-900/40', color: 'text-orange-600 dark:text-orange-400' },
  { href: '/admin/blog/comments',  icon: MessageSquare,label: 'Comments',      bg: 'bg-amber-100 dark:bg-amber-900/40', color: 'text-amber-600 dark:text-amber-400' },
];

const emailManagementLinks = [
  { href: '/admin/email/templates',   icon: FileTextIcon, label: 'Email Templates', bg: 'bg-indigo-100 dark:bg-indigo-900/40', color: 'text-indigo-600 dark:text-indigo-400' },
  { href: '/admin/email/subscribers', icon: UserPlus,     label: 'Subscribers',     bg: 'bg-teal-100 dark:bg-teal-900/40',     color: 'text-teal-600 dark:text-teal-400' },
  { href: '/admin/email/compose',     icon: PenSquare,    label: 'Compose',         bg: 'bg-rose-100 dark:bg-rose-900/40',     color: 'text-rose-600 dark:text-rose-400' },
  { href: '/admin/email/all-emails',  icon: History,      label: 'All Emails',      bg: 'bg-slate-100 dark:bg-slate-800',      color: 'text-slate-600 dark:text-slate-400' },
  { href: '/admin/email/reports',     icon: BarChart3,    label: 'Email Reports',   bg: 'bg-cyan-100 dark:bg-cyan-900/40',     color: 'text-cyan-600 dark:text-cyan-400' },
  { href: '/admin/email/settings',    icon: Cog,          label: 'Mail Settings',   bg: 'bg-lime-100 dark:bg-lime-900/40',     color: 'text-lime-600 dark:text-lime-400' },
];

const settingsLinks = [
  { href: '/admin/settings/site',      icon: SlidersHorizontal, label: 'Site Settings',      bg: 'bg-gray-100 dark:bg-gray-800',        color: 'text-gray-600 dark:text-gray-400' },
  { href: '/admin/settings/homepage',  icon: Home,              label: 'Homepage Settings',  bg: 'bg-sky-100 dark:bg-sky-900/40',       color: 'text-sky-600 dark:text-sky-400' },
  { href: '/admin/settings/plan',      icon: ListChecks,        label: 'Plan Management',    bg: 'bg-violet-100 dark:bg-violet-900/40', color: 'text-violet-600 dark:text-violet-400' },
  { href: '/admin/settings/payment',   icon: CreditCard,        label: 'Payment Settings',   bg: 'bg-green-100 dark:bg-green-900/40',   color: 'text-green-600 dark:text-green-400' },
  { href: '/admin/settings/page',      icon: FileTextIcon,      label: 'Page Management',    bg: 'bg-blue-100 dark:bg-blue-900/40',     color: 'text-blue-600 dark:text-blue-400' },
  { href: '/admin/settings/affiliate', icon: GitCommitVertical, label: 'Affiliate Settings', bg: 'bg-emerald-100 dark:bg-emerald-900/40', color: 'text-emerald-600 dark:text-emerald-400' },
  { href: '/admin/settings/sidebar',   icon: PanelLeft,         label: 'Sidebar Management', bg: 'bg-orange-100 dark:bg-orange-900/40', color: 'text-orange-600 dark:text-orange-400' },
  { href: '/admin/settings/footer',    icon: Footprints,        label: 'Footer Management',  bg: 'bg-rose-100 dark:bg-rose-900/40',     color: 'text-rose-600 dark:text-rose-400' },
  { href: '/admin/settings/faqs',      icon: HelpCircle,        label: 'FAQs Management',    bg: 'bg-amber-100 dark:bg-amber-900/40',   color: 'text-amber-600 dark:text-amber-400' },
];

// Icon wrapped in a colored rounded square
function NavIcon({ icon: Icon, bg, color, active }: { icon: React.ElementType; bg: string; color: string; active: boolean }) {
  return (
    <span className={cn(
      'flex h-7 w-7 shrink-0 items-center justify-center rounded-md transition-all',
      active ? 'bg-white/20' : bg,
    )}>
      <Icon className={cn('h-4 w-4', active ? 'text-white' : color)} />
    </span>
  );
}

const accordionMeta: Record<string, { bg: string; color: string }> = {
  'Tool Management': { bg: 'bg-fuchsia-100 dark:bg-fuchsia-900/40', color: 'text-fuchsia-600 dark:text-fuchsia-400' },
  'Email Management': { bg: 'bg-red-100 dark:bg-red-900/40',       color: 'text-red-600 dark:text-red-400' },
  'Blog Management': { bg: 'bg-purple-100 dark:bg-purple-900/40',  color: 'text-purple-600 dark:text-purple-400' },
  'Settings':         { bg: 'bg-gray-100 dark:bg-gray-800',         color: 'text-gray-600 dark:text-gray-400' },
};

const NavAccordion = ({ title, icon: Icon, links, isActive, ...props }: any) => {
  const meta = accordionMeta[title] ?? { bg: 'bg-muted', color: 'text-muted-foreground' };

  return (
    <Accordion type="single" collapsible defaultValue={isActive ? title : undefined} {...props}>
      <AccordionItem value={title} className="border-b-0">
        <AccordionTrigger className={cn(
          'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground hover:no-underline',
          isActive && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
        )}>
          <div className="flex items-center gap-3">
            <NavIcon icon={Icon} bg={meta.bg} color={meta.color} active={isActive} />
            <span className="font-medium">{title}</span>
          </div>
        </AccordionTrigger>
        <AccordionContent className="pt-1 pl-3">
          <SubmenuItems links={links} />
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

const SubmenuItems = ({ links }: { links: { href: string; icon: React.ElementType; label: string; bg: string; color: string }[] }) => {
  const pathname = usePathname();
  return (
    <nav className="grid gap-0.5">
      {links.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground',
              isActive && 'bg-accent text-accent-foreground font-medium'
            )}
          >
            <NavIcon icon={link.icon} bg={link.bg} color={link.color} active={isActive} />
            <span className="text-sm">{link.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export function AdminSidebarNav() {
  const pathname = usePathname();

  const isToolRouteActive = pathname.startsWith('/admin/tools') || pathname.startsWith('/admin/tool-management');
  const isBlogRouteActive = pathname.startsWith('/admin/blog');
  const isEmailRouteActive = pathname.startsWith('/admin/email');
  const isSettingsRouteActive = pathname.startsWith('/admin/settings');

  return (
    <nav className="grid items-start gap-0.5 px-2 text-sm font-medium lg:px-3 py-3">
      {navLinks.map((link) => {
        const isActive = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground',
              isActive && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
            )}
          >
            <NavIcon icon={link.icon} bg={link.bg} color={link.color} active={isActive} />
            <span className="font-medium">{link.label}</span>
          </Link>
        );
      })}
      <NavAccordion title="Tool Management"  icon={Package}  links={toolManagementLinks}  isActive={isToolRouteActive} />
      <NavAccordion title="Email Management" icon={Mail}     links={emailManagementLinks} isActive={isEmailRouteActive} />
      <NavAccordion title="Blog Management"  icon={BookText} links={blogManagementLinks}  isActive={isBlogRouteActive} />
      <NavAccordion title="Settings"         icon={Settings} links={settingsLinks}         isActive={isSettingsRouteActive} />
    </nav>
  );
}
