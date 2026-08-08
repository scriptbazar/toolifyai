'use client';

import React from 'react';

export interface PieChartItem {
  name: string;
  value: number;
  color: string;
}

interface SimplePieChartProps {
  data: PieChartItem[];
  formatCurrency?: (val: number) => string;
}

export function SimplePieChart({ data, formatCurrency }: SimplePieChartProps) {
  const total = data.reduce((sum, item) => sum + (isNaN(item.value) ? 0 : item.value), 0);
  if (total <= 0) {
    return (
      <div className="flex items-center justify-center h-48 text-sm text-muted-foreground">
        No breakdown data available
      </div>
    );
  }

  let cumulativeAngle = 0;

  const slices = data.map((item) => {
    const val = isNaN(item.value) ? 0 : item.value;
    const percentage = val / total;
    const angle = percentage * 360;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + angle;
    cumulativeAngle += angle;

    const x1 = 100 + 68 * Math.cos((Math.PI * (startAngle - 90)) / 180);
    const y1 = 100 + 68 * Math.sin((Math.PI * (startAngle - 90)) / 180);
    const x2 = 100 + 68 * Math.cos((Math.PI * (endAngle - 90)) / 180);
    const y2 = 100 + 68 * Math.sin((Math.PI * (endAngle - 90)) / 180);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const pathData = percentage >= 0.999
      ? `M 100 32 A 68 68 0 1 1 99.99 32 Z`
      : `M 100 100 L ${x1.toFixed(2)} ${y1.toFixed(2)} A 68 68 0 ${largeArcFlag} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;

    return {
      ...item,
      percentage: (percentage * 100).toFixed(1),
      pathData,
    };
  });

  return (
    <div className="flex flex-col items-center justify-center space-y-4 w-full h-full py-2">
      <div className="relative w-44 h-44 sm:w-52 sm:h-52">
        <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-lg transform -rotate-90">
          {slices.map((slice, i) => (
            <path
              key={i}
              d={slice.pathData}
              fill={slice.color}
              className="transition-all duration-300 hover:opacity-80 cursor-pointer"
            >
              <title>{`${slice.name}: ${formatCurrency ? formatCurrency(slice.value) : slice.value} (${slice.percentage}%)`}</title>
            </path>
          ))}
          {/* Inner Donut Hole for Modern Look */}
          <circle cx="100" cy="100" r="42" className="fill-card stroke-border" strokeWidth="1" />
        </svg>
      </div>

      {/* Legend & Breakdown Badges */}
      <div className="flex flex-wrap justify-center gap-2.5 text-xs font-semibold">
        {slices.map((item, i) => (
          <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/60 border shadow-xs">
            <span className="w-3 h-3 rounded-full shrink-0 shadow-xs" style={{ backgroundColor: item.color }} />
            <span className="text-muted-foreground">{item.name}:</span>
            <span className="font-bold text-foreground">{item.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
