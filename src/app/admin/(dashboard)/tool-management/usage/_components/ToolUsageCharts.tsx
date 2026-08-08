'use client';

import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, ShieldCheck } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface ToolUsageStat {
  toolName: string;
  count: number;
}

interface ToolUsageChartsProps {
  stats: ToolUsageStat[];
}

const BAR_COLORS = ['#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#f97316'];

export default function ToolUsageCharts({ stats }: ToolUsageChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const topStats = stats.slice(0, 8);
  const maxCount = Math.max(...topStats.map(s => s.count), 1);

  if (!mounted) {
    return (
      <div className="h-[320px] w-full bg-card border border-border/60 rounded-xl animate-pulse" />
    );
  }

  return (
    <div className="space-y-4">
      {/* Visual Bar Representation */}
      <div className="space-y-3">
        {topStats.map((item, index) => {
          const percentage = Math.round((item.count / maxCount) * 100);
          const color = BAR_COLORS[index % BAR_COLORS.length];

          return (
            <div key={item.toolName} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="truncate max-w-[220px] text-foreground/90 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  {item.toolName}
                </span>
                <span className="text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded text-[11px]">
                  {item.count.toLocaleString()} uses ({percentage}%)
                </span>
              </div>
              
              <div className="h-2.5 w-full bg-muted/60 rounded-full overflow-hidden p-0.5 border border-border/30">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${Math.max(percentage, 6)}%`,
                    backgroundColor: color,
                    boxShadow: `0 0 10px ${color}40`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
