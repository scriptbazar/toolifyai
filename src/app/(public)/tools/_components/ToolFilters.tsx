'use client';

import { useMemo, useCallback, useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Search, LayoutGrid, X } from 'lucide-react';
import { toolCategories } from '@/lib/constants';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { type Tool } from '@/ai/flows/tool-management.types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ToolFiltersProps {
  tools: Tool[];
}

export function ToolFilters({ tools }: ToolFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const initialQuery = searchParams.get('q') || '';
  const initialCategory = searchParams.get('category') || 'all';
  const [searchTerm, setSearchTerm] = useState(initialQuery);

  useEffect(() => {
    setSearchTerm(searchParams.get('q') || '');
  }, [searchParams]);

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set(name, value);
      } else {
        params.delete(name);
      }
      return params.toString();
    },
    [searchParams]
  );

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    const queryString = createQueryString('q', val);
    router.push(queryString ? `/tools?${queryString}` : '/tools');
  };

  const handleCategoryChange = (category: string) => {
     const queryString = createQueryString('category', category === 'all' ? '' : category);
     router.push(queryString ? `/tools?${queryString}` : '/tools');
  };

  const categoryCounts = useMemo(() => {
    const counts: { [key: string]: number } = { all: tools.length };
    tools.forEach(tool => {
        counts[tool.category] = (counts[tool.category] || 0) + 1;
    });
    return counts;
  }, [tools]);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="mt-8 space-y-6 max-w-4xl mx-auto">
      {/* Search Input Bar with Category Dropdown Inside */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground z-10" />
        <Input
          ref={inputRef}
          value={searchTerm}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder="Search 100+ tools... (Press '/' to search)"
          className="w-full pl-12 pr-4 sm:pr-56 h-14 text-base rounded-full shadow-lg border-2 border-muted focus:border-primary transition-all bg-card/90"
        />
        
        {/* Category Dropdown inside Search Box */}
        <div className="absolute right-2 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 z-20">
          {searchTerm && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => handleSearchChange('')}
              className="h-8 w-8 rounded-full text-muted-foreground hover:text-foreground mr-1"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          
          <Select value={initialCategory} onValueChange={handleCategoryChange}>
            <SelectTrigger className="w-auto h-10 rounded-full shadow-inner bg-muted/80 border-0 hover:bg-muted transition-colors px-4 text-xs font-semibold">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="max-h-80">
              <SelectItem value="all">
                <div className="flex items-center gap-2 font-semibold">
                  <LayoutGrid className="h-4 w-4 text-primary" />
                  <span>All Categories ({categoryCounts.all || 0})</span>
                </div>
              </SelectItem>
              {toolCategories.map(cat => (
                <SelectItem key={cat.id} value={cat.id}>
                  <div className="flex items-center gap-2">
                    <cat.Icon className={cn("h-4 w-4", cat.color?.text)} />
                    <span className="font-medium">{cat.name} ({categoryCounts[cat.id] || 0})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Mobile Category - Native select (uses phone's native picker, no positioning issues) */}
      <div className="block sm:hidden max-w-2xl mx-auto">
        <div className="relative">
          <LayoutGrid className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary pointer-events-none z-10" />
          <select
            value={initialCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full h-12 pl-9 pr-4 rounded-xl border-2 border-muted bg-card text-foreground text-sm font-semibold appearance-none cursor-pointer focus:outline-none focus:border-primary transition-all shadow-md"
          >
            <option value="all">All Categories ({categoryCounts.all || 0})</option>
            {toolCategories.map(cat => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({categoryCounts[cat.id] || 0})
              </option>
            ))}
          </select>
          <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  );
}
