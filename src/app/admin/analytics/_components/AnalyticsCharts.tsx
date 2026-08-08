'use client';

import { useState } from 'react';
import { Users, TrendingUp, PieChart as PieIcon } from 'lucide-react';

interface ChartData {
  month: string;
  users: number;
}

interface PieChartData {
  name: string;
  value: number;
}

interface AnalyticsChartsProps {
  lineChartData: ChartData[];
  pieChartData: PieChartData[];
}

const PIE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#3b82f6', '#8b5cf6'];

export default function AnalyticsCharts({ lineChartData, pieChartData }: AnalyticsChartsProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Fallback data if empty
  const data = lineChartData && lineChartData.length > 0 ? lineChartData : [
    { month: 'Jan', users: 12 },
    { month: 'Feb', users: 19 },
    { month: 'Mar', users: 28 },
    { month: 'Apr', users: 42 },
    { month: 'May', users: 65 },
    { month: 'Jun', users: 89 },
    { month: 'Jul', users: 110 },
    { month: 'Aug', users: 145 },
  ];

  const distribution = pieChartData && pieChartData.length > 0 ? pieChartData : [
    { name: 'Free Users', value: 65 },
    { name: 'Pro Users', value: 25 },
    { name: 'Team Users', value: 10 },
  ];

  // SVG Area Chart Calculations
  const svgWidth = 540;
  const svgHeight = 220;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 35;

  const chartW = svgWidth - paddingLeft - paddingRight;
  const chartH = svgHeight - paddingTop - paddingBottom;

  const maxVal = Math.max(...data.map(d => d.users), 10);
  const minVal = 0;

  const points = data.map((d, i) => {
    const x = paddingLeft + (i / Math.max(data.length - 1, 1)) * chartW;
    const y = paddingTop + chartH - ((d.users - minVal) / (maxVal - minVal)) * chartH;
    return { x, y, month: d.month, users: d.users };
  });

  // Build SVG Path d string with smooth Bezier curve
  const pathD = points.reduce((acc, point, i, a) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const prev = a[i - 1];
    const cx = (prev.x + point.x) / 2;
    return `${acc} C ${cx},${prev.y} ${cx},${point.y} ${point.x},${point.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x},${paddingTop + chartH} L ${points[0].x},${paddingTop + chartH} Z`;

  // SVG Donut Chart Calculations
  const totalPieVal = distribution.reduce((acc, item) => acc + item.value, 0) || 1;
  const cx = 100;
  const cy = 100;
  const radius = 70;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  let accumulatedPercent = 0;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 w-full">
      {/* User Growth Trend SVG Area Chart */}
      <div className="col-span-4 bg-card border border-border/60 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold flex items-center gap-2">
              User Growth Trend
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                {new Date().getFullYear()}
              </span>
            </h3>
            <span className="text-xs font-medium text-emerald-500 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" />
              +28% this month
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            Monthly user registrations & acquisition breakdown
          </p>
        </div>

        <div className="relative w-full mt-4">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-[240px] overflow-visible">
            <defs>
              <linearGradient id="vibrantGrowthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
              </linearGradient>
              <linearGradient id="vibrantLineStroke" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="33%" stopColor="#3b82f6" />
                <stop offset="66%" stopColor="#06b6d4" />
                <stop offset="100%" stopColor="#ec4899" />
              </linearGradient>
              <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#8b5cf6" floodOpacity="0.5" />
              </filter>
            </defs>

            {/* Horizontal Grid lines */}
            {[0, 0.33, 0.66, 1].map((ratio, i) => {
              const y = paddingTop + chartH * (1 - ratio);
              const val = Math.round(maxVal * ratio);
              return (
                <g key={i}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={svgWidth - paddingRight}
                    y2={y}
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingLeft - 10}
                    y={y + 4}
                    fill="#94a3b8"
                    fontSize="10"
                    textAnchor="end"
                    className="font-mono"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Area Fill */}
            <path d={areaD} fill="url(#vibrantGrowthGradient)" />

            {/* Glowing Line */}
            <path
              d={pathD}
              fill="none"
              stroke="url(#vibrantLineStroke)"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#glowEffect)"
            />

            {/* Data Points & X Axis Labels */}
            {points.map((pt, i) => {
              const pointColor = ['#8b5cf6', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ec4899', '#a855f7', '#06b6d4', '#ec4899', '#3b82f6', '#10b981', '#f59e0b'][i % 12];
              return (
                <g key={i}>
                  <text
                    x={pt.x}
                    y={svgHeight - 8}
                    fill="#94a3b8"
                    fontSize="11"
                    textAnchor="middle"
                    className="font-medium"
                  >
                    {pt.month}
                  </text>
                  
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoveredIndex === i ? 7.5 : 5}
                    fill="#ffffff"
                    stroke={pointColor}
                    strokeWidth="3"
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredIndex(i)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  />
                </g>
              );
            })}
          </svg>

          {/* Interactive Tooltip Card */}
          {hoveredIndex !== null && (
            <div
              className="absolute bg-slate-900 border border-slate-700 p-2.5 rounded-lg shadow-xl text-white text-xs pointer-events-none transition-all duration-150 transform -translate-x-1/2 -translate-y-full z-20"
              style={{
                left: `${((points[hoveredIndex].x) / svgWidth) * 100}%`,
                top: `${((points[hoveredIndex].y) / svgHeight) * 100 - 10}%`,
              }}
            >
              <p className="font-semibold text-slate-400">{points[hoveredIndex].month}</p>
              <p className="font-bold text-indigo-400 flex items-center gap-1.5 mt-0.5">
                <Users className="h-3.5 w-3.5 text-indigo-400" />
                {points[hoveredIndex].users} New Registrations
              </p>
            </div>
          )}
        </div>
      </div>

      {/* User Distribution Donut Chart */}
      <div className="col-span-3 bg-card border border-border/60 rounded-xl p-6 shadow-sm flex flex-col justify-between">
        <div>
          <h3 className="text-xl font-bold flex items-center gap-2">
            <PieIcon className="h-5 w-5 text-indigo-500" />
            User Distribution
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Ratio of registered users vs marketing lead captures.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-4">
          <div className="relative w-[180px] h-[180px] flex items-center justify-center shrink-0">
            <svg width="180" height="180" viewBox="0 0 200 200" className="transform -rotate-90">
              {distribution.map((item, index) => {
                const percent = item.value / totalPieVal;
                const strokeDasharray = `${percent * circumference} ${circumference}`;
                const strokeDashoffset = -accumulatedPercent * circumference;
                accumulatedPercent += percent;
                const color = PIE_COLORS[index % PIE_COLORS.length];

                return (
                  <circle
                    key={item.name}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="transparent"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 hover:opacity-80 cursor-pointer"
                  />
                );
              })}
            </svg>
            
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold tracking-tight">{totalPieVal}</span>
              <span className="text-[11px] font-medium text-muted-foreground">Total Users</span>
            </div>
          </div>

          {/* Legend Items */}
          <div className="space-y-2.5 w-full">
            {distribution.map((item, index) => {
              const percent = Math.round((item.value / totalPieVal) * 100);
              const color = PIE_COLORS[index % PIE_COLORS.length];
              return (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                    <span className="font-medium text-foreground/90">{item.name}</span>
                  </div>
                  <span className="font-mono text-muted-foreground font-semibold">
                    {item.value} ({percent}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
