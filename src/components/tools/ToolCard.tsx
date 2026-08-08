'use client';

import { forwardRef, useMemo } from 'react';
import Link from 'next/link';
import type { Tool } from '@/ai/flows/tool-management.types';
import { Star, HelpCircle, ArrowUpRight, type LucideProps } from 'lucide-react';
import { Badge } from '../ui/badge';
import { cn } from '@/lib/utils';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { toolCategories } from '@/lib/constants';

import {
  CaseUpper, Hash, Eraser, SearchCode, Repeat, FileText, ArrowLeftRight, Smile,
  Wand2, Baseline, CheckCircle, PenLine, Binary, MessageSquare, FileCode,
  FilePlus2, FileX2, Scissors, Printer, Eye, Image, Type, Minimize2, Maximize2,
  Lock, Unlock, FileSearch, BookOpen, FileOutput, RotateCcw, Layers,
  Code, Code2, Braces, Terminal, Cpu, Globe, Wifi, Shield, Database, Server,
  Calculator, BarChart, PieChart, TrendingUp, DollarSign, Percent,
  Calendar, Clock, Timer, AlarmClock, Watch, Sun, Moon, Zap,
  Camera, Video, Music, Headphones, Mic, Volume2, Play, Pause,
  Map, Navigation, Compass, Crosshair, Target, Flag, Bookmark, Tag,
  Mail, Phone, MessageCircle, Send, Bell, AlertTriangle, Info,
  User, Users, UserCheck, UserPlus, Crown, Award, Star as StarIcon,
  Heart, ThumbsUp, Share2, Link as LinkIcon, Download, Upload, Cloud,
  Search, Filter, SlidersHorizontal, Settings, Wrench as ToolIcon,
  QrCode, Barcode, Fingerprint, Key, Wallet, CreditCard,
  Ruler, Gauge, Activity, Atom, FlaskConical, Microscope,
  Palette, Brush, Pen, Pencil, Crop, ZoomIn, ZoomOut,
  Table, Grid, List, Layout, Columns, Rows, AlignLeft,
  ChevronRight, ArrowRight, ArrowUp, RefreshCw, Shuffle, Copy,
  Trash, Edit, Plus, Minus, X, Check, CheckSquare,
  Package, Box, Archive, FolderOpen, Folder, File,
  Lightbulb, Sparkles, Bot, Rocket, Flame, Leaf, Droplets,
  Bitcoin, CircleDollarSign, Banknote, Receipt,
  Building, Home, Car, Plane, Train, Ship,
  Dumbbell, HeartPulse, Stethoscope, Pill, Apple,
  GraduationCap, BookMarked, NotebookPen, PenSquare,
  Wrench, Hammer, Drill, Cog, Bolt,
  Soup, UtensilsCrossed, Coffee, Wine,
  Gamepad2, Joystick, Dice5, Trophy,
  TreePine, Mountain, Waves, CloudRain,
  Shirt, ShoppingBag, ShoppingCart, Store,
  SquareCode, FileJson, FileSpreadsheet,
  ScanText, AlignJustify, CaseSensitive, WholeWord,
  Ampersand, AtSign, Asterisk,
  ToggleLeft, ToggleRight, SwitchCamera,
  TextCursorInput, FormInput, ClipboardList, Clipboard,
  Ratio, Scaling, Move, MousePointer,
  HardDrive, MemoryStick, Usb, Bluetooth, Cast,
  MonitorSmartphone, Smartphone, Tablet, Monitor, Tv,
  Regex, Variable, FunctionSquare,
  Highlighter, Underline, Bold, Italic, Strikethrough,
  AlignCenter, AlignRight, IndentIncrease,
  LineChart, ScatterChart, AreaChart,
  Languages, Earth, MapPin,
  FileImage, FileVideo, FileAudio,
  PenTool as PenToolIcon,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  CaseUpper, Hash, Eraser, SearchCode, Repeat, FileText, ArrowLeftRight, Smile,
  Wand2, Baseline, CheckCircle, PenLine, Binary, MessageSquare, FileCode,
  FilePlus2, FileX2, Scissors, Printer, Eye, Image, Type, Minimize2, Maximize2,
  Lock, Unlock, FileSearch, BookOpen, FileOutput, RotateCcw, Layers,
  Code, Code2, Braces, Terminal, Cpu, Globe, Wifi, Shield, Database, Server,
  Calculator, BarChart, PieChart, TrendingUp, DollarSign, Percent,
  Calendar, Clock, Timer, AlarmClock, Watch, Sun, Moon, Zap,
  Camera, Video, Music, Headphones, Mic, Volume2, Play, Pause,
  Map, Navigation, Compass, Crosshair, Target, Flag, Bookmark, Tag,
  Mail, Phone, MessageCircle, Send, Bell, AlertTriangle, Info,
  User, Users, UserCheck, UserPlus, Crown, Award, Star: StarIcon,
  Heart, ThumbsUp, Share2, Link: LinkIcon, Download, Upload, Cloud,
  Search, Filter, SlidersHorizontal, Settings, Tool: ToolIcon,
  QrCode, Barcode, Fingerprint, Key, Wallet, CreditCard,
  Ruler, Gauge, Activity, Atom, FlaskConical, Microscope,
  Palette, Brush, Pen, Pencil, Crop, ZoomIn, ZoomOut,
  Table, Grid, List, Layout, Columns, Rows, AlignLeft,
  ChevronRight, ArrowRight, ArrowUp, RefreshCw, Shuffle, Copy,
  Trash, Edit, Plus, Minus, X, Check, CheckSquare,
  Package, Box, Archive, FolderOpen, Folder, File,
  Lightbulb, Sparkles, Bot, Rocket, Flame, Leaf, Droplets,
  Bitcoin, CircleDollarSign, Banknote, Receipt,
  Building, Home, Car, Plane, Train, Ship,
  Dumbbell, HeartPulse, Stethoscope, Pill, Apple,
  GraduationCap, BookMarked, NotebookPen, PenSquare,
  Wrench, Hammer, Drill, Cog, Bolt,
  Soup, UtensilsCrossed, Coffee, Wine,
  Gamepad2, Joystick, Dice5, Trophy,
  TreePine, Mountain, Waves, CloudRain,
  Shirt, ShoppingBag, ShoppingCart, Store,
  SquareCode, FileJson, FileSpreadsheet,
  ScanText, AlignJustify, CaseSensitive, WholeWord,
  Ampersand, AtSign, Asterisk,
  ToggleLeft, ToggleRight, SwitchCamera,
  TextCursorInput, FormInput, ClipboardList, Clipboard,
  Ratio, Scaling, Move, MousePointer,
  HardDrive, MemoryStick, Usb, Bluetooth, Cast,
  MonitorSmartphone, Smartphone, Tablet, Monitor, Tv,
  Regex, Variable, FunctionSquare,
  Highlighter, Underline, Bold, Italic, Strikethrough,
  AlignCenter, AlignRight, IndentIncrease,
  LineChart, ScatterChart, AreaChart,
  Languages, Earth, MapPin,
  FileImage, FileVideo, FileAudio,
  PenToolIcon, HelpCircle,
};

function getLucideIcon(name: string): React.ComponentType<LucideProps> {
  return ICON_MAP[name] ?? ICON_MAP[name?.replace('Icon', '')] ?? HelpCircle;
}

type ToolCardProps = {
  tool: Tool;
  isFavorite: boolean;
  onToggleFavorite: (slug: string) => void;
  showUpgradeDialog: () => void;
};

const getStatusBadge = (status: Tool['status']) => {
    switch (status) {
        case 'Maintenance':
            return <Badge className="bg-yellow-500/90 text-white shadow-sm z-10 text-[10px] font-bold">Maintenance</Badge>;
        case 'Coming Soon':
            return <Badge className="bg-blue-500/90 text-white shadow-sm z-10 text-[10px] font-bold">Coming Soon</Badge>;
        case 'New Version':
            return <Badge className="bg-emerald-500/90 text-white shadow-sm z-10 text-[10px] font-bold">New</Badge>;
        case 'Beta':
            return <Badge className="bg-orange-500/90 text-white shadow-sm z-10 text-[10px] font-bold">Beta</Badge>;
        default:
            return null;
    }
};

export function ToolCard({ tool, isFavorite, onToggleFavorite, showUpgradeDialog }: ToolCardProps) {
  const { name, description, slug, status, plan, category } = tool;
  const { user } = useAuth();
  const Icon = useMemo(() => getLucideIcon(tool.icon), [tool.icon]);

  const statusBadge = getStatusBadge(status);
  const { toast } = useToast();
  const router = useRouter();

  const categoryInfo = toolCategories.find(c => c.id === category);
  const iconColors = categoryInfo?.color || {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
    glow: 'shadow-primary/20',
    gradient: 'from-primary to-primary/60'
  };

  const isClickable = status === 'Active' || status === 'New Version' || status === 'Beta';
  const userAny = user as any;
  const isProUser = userAny?.role === 'admin' || userAny?.planId === 'pro' || userAny?.planId === 'team';

  const handleFavoriteClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
        toast({ title: "Login Required", description: "Please log in to add favorites.", variant: "destructive" });
        return;
    }
    onToggleFavorite(slug);
  };

  const handleCardClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (!user) {
          e.preventDefault();
          router.push(`/login?redirectUrl=/tools/${slug}`);
          return;
      }
      if (plan === 'Pro' && !isProUser) {
          e.preventDefault();
          showUpgradeDialog();
      }
  };

  const CardContent = forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>((props, ref) => (
    <div ref={ref} {...props} className={cn(
        "relative group h-full w-full",
        !isClickable && "cursor-not-allowed opacity-60"
      )}>
      <div className="relative flex h-full flex-col justify-between rounded-2xl border bg-card/90 p-3.5 sm:p-5 text-left transition-all duration-300 active:scale-[0.98] border-muted hover:border-primary/40 hover:-translate-y-1.5 hover:shadow-xl shadow-sm hover:shadow-primary/10">
        
        {/* Top Badges & Actions */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-1.5">
            {statusBadge}
            {plan === 'Pro' && (
              <Badge className="bg-gradient-to-r from-amber-500 to-amber-600 text-white font-black text-[10px] shadow-sm">PRO</Badge>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className={cn("h-7 w-7 rounded-full transition-opacity", user ? "opacity-40 group-hover:opacity-100 hover:bg-muted" : "opacity-0")}
            onClick={handleFavoriteClick}
            aria-label="Toggle favorite"
          >
            <Star className={cn("h-4 w-4", isFavorite ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
          </Button>
        </div>

        {/* Center Icon & Title Info */}
        <div className="space-y-3 flex-1">
          <div className="flex items-center gap-3.5">
            <div className={cn(
              "relative flex h-13 w-13 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-1 shrink-0 p-0.5 ring-2 ring-white/20 dark:ring-white/10 group-hover:ring-primary/50 shadow-lg",
              `bg-gradient-to-br ${iconColors.gradient}`,
              iconColors.glow
            )}>
              <div className="w-full h-full bg-black/15 dark:bg-white/10 backdrop-blur-md rounded-[14px] flex items-center justify-center border border-white/30 shadow-inner">
                <Icon className="h-6 w-6 text-white stroke-[2.2px] drop-shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />
              </div>
            </div>

            <div>
              <h3 className="text-base font-bold group-hover:text-primary transition-colors leading-snug line-clamp-1">
                {name}
              </h3>
              <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">
                {categoryInfo?.name || category}
              </p>
            </div>
          </div>

          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed pt-1">
            {description}
          </p>
        </div>

        {/* Bottom Hover Arrow Indicator */}
        <div className="mt-4 pt-3 border-t border-muted/50 flex items-center justify-between text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors">
          <span>Use Tool</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>

      </div>
    </div>
  ));
  CardContent.displayName = 'CardContent';

  if (isClickable) {
      return (
        <Link href={`/tools/${slug}`} passHref className="h-full">
          <CardContent onClick={handleCardClick} />
        </Link>
      );
  }

  return <CardContent />;
}
