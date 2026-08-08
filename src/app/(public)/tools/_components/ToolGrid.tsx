
'use client';

import { useState, useEffect } from 'react';
import { ToolCard } from '@/components/tools/ToolCard';
import { UpgradeProDialog } from '@/components/tools/UpgradeProDialog';
import { useAuth } from '@/hooks/use-auth';
import type { Tool } from '@/ai/flows/tool-management.types';
import { toggleFavoriteTool } from '@/ai/flows/tool-management';
import { useToast } from '@/hooks/use-toast';
import { Package } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export function ToolGrid({ tools }: { tools: Tool[] }) {
  const { user, userData } = useAuth();
  const [favoriteSlugs, setFavoriteSlugs] = useState<Set<string>>(new Set());
  const [isUpgradeDialogOpen, setIsUpgradeDialogOpen] = useState(false);
  const [loadingFavorites, setLoadingFavorites] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (user && userData) {
      setFavoriteSlugs(new Set(userData.favorites || []));
    }
    setLoadingFavorites(false);
  }, [user, userData]);

  const handleToggleFavorite = async (slug: string) => {
    if (!user) return;
    
    const newFavorites = new Set(favoriteSlugs);
    const isCurrentlyFavorite = newFavorites.has(slug);

    if (isCurrentlyFavorite) {
      newFavorites.delete(slug);
    } else {
      newFavorites.add(slug);
    }
    setFavoriteSlugs(newFavorites);

    const result = await toggleFavoriteTool(user.uid, slug);
    if (!result.success) {
      // Revert if the backend update fails
      const revertedFavorites = new Set(favoriteSlugs);
      if (isCurrentlyFavorite) {
        revertedFavorites.add(slug);
      } else {
        revertedFavorites.delete(slug);
      }
      setFavoriteSlugs(revertedFavorites);
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
  };

  if (tools.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground bg-card/50 rounded-2xl border border-dashed border-muted p-8 max-w-md mx-auto my-8">
        <Package className="mx-auto h-12 w-12 mb-3 text-muted-foreground/60" />
        <h3 className="text-lg font-bold text-foreground mb-1">No Tools Found</h3>
        <p className="text-xs text-muted-foreground">Try adjusting your search term or category filters.</p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-5 gap-3 md:gap-5 max-w-[1450px] mx-auto pt-4">
        {loadingFavorites 
         ? [...Array(10)].map((_, i) => <Skeleton key={i} className="h-52 w-full rounded-2xl" />)
         : tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              isFavorite={favoriteSlugs.has(tool.slug)}
              onToggleFavorite={handleToggleFavorite}
              showUpgradeDialog={() => setIsUpgradeDialogOpen(true)}
            />
          ))}
      </div>
      <UpgradeProDialog isOpen={isUpgradeDialogOpen} onOpenChange={setIsUpgradeDialogOpen} />
    </>
  );
}
