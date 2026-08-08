'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import type { ToolCategoryDetails } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { ChevronRight } from 'lucide-react';

type CategoryCardProps = {
  category: ToolCategoryDetails;
};

export function CategoryCard({ category }: CategoryCardProps) {
  const { id, name, Icon, color } = category;

  return (
    <Link href={`/tools?category=${id}`} className="group block h-full">
      <Card className={cn(
        "relative h-full rounded-2xl transition-all duration-500 ease-out hover:shadow-[0_20px_40px_-15px_rgba(139,92,246,0.25)] hover:-translate-y-2 p-6 flex flex-col items-center text-center border border-border/80 hover:border-primary/50 bg-card/80 backdrop-blur-xl overflow-hidden",
        color.border
      )}>
        {/* Shimmer light beam on hover */}
        <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full bg-gradient-to-r from-transparent via-white/10 dark:via-white/5 to-transparent transition-transform duration-1000 ease-in-out" />

        <div className={cn(
          "relative flex items-center justify-center h-16 w-16 mb-4 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 shadow-md",
          color.bg
        )}>
          <Icon className={cn(
            "h-8 w-8 transition-all duration-300 group-hover:scale-110",
            color.text
          )} />
        </div>

        <CardContent className="p-0 flex flex-col flex-grow justify-between items-center space-y-2">
          <h3 className="text-base font-bold tracking-tight group-hover:text-primary transition-colors">
            {name.replace(' Tools', '')}
          </h3>
          <span className="inline-flex items-center text-xs font-semibold text-muted-foreground group-hover:text-primary transition-colors">
            Explore category <ChevronRight className="h-3.5 w-3.5 ml-1 transition-transform group-hover:translate-x-1" />
          </span>
        </CardContent>
      </Card>
    </Link>
  );
}
