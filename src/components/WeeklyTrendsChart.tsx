import React, { useState } from 'react';
import { 
  TrendingUp, 
  Calendar, 
  Info, 
  Sparkles, 
  Layers, 
  ArrowUpRight,
  AlertTriangle
} from 'lucide-react';
import { WeeklyTrend } from '../data/mockData';

interface WeeklyTrendsChartProps {
  trends: WeeklyTrend[];
}

export const WeeklyTrendsChart: React.FC<WeeklyTrendsChartProps> = ({ trends }) => {
  const [activeMetric, setActiveMetric] = useState<'avgEngagement' | 'avgAttendance' | 'avgQuizScore' | 'atRiskCount'>('avgEngagement');
  const [hoveredWeek, setHoveredWeek] = useState<WeeklyTrend | null>(null);

  // SVG Chart Dimensions
  const width = 800;
  const height = 240;
  const paddingX = 40;
  const paddingY = 30;

  // Metric metadata
  const metricConfigs = {
    avgEngagement: {
      label: 'Engagement Rate',
      unit: '%',
      color: '#6366F1',
      gradientId: 'indigoAreaGrad',
      min: 50,
      max: 100,
    },
    avgAttendance: {
      label: 'Lecture Attendance',
      unit: '%',
      color: '#10B981',
      gradientId: 'emeraldAreaGrad',
      min: 50,
      max: 100,
    },
    avgQuizScore: {
      label: 'Weekly Quiz Mastery',
      unit: '%',
      color: '#F59E0B',
      gradientId: 'amberAreaGrad',
      min: 40,
      max: 100,
    },
    atRiskCount: {
      label: 'At-Risk Students Flagged',
      unit: ' students',
      color: '#F43F5E',
      gradientId: 'roseAreaGrad',
      min: 0,
      max: 10,
    },
  };

  const config = metricConfigs[activeMetric];

  // Calculate coordinates
  const points = trends.map((item, index) => {
    const x = paddingX + (index / (trends.length - 1)) * (width - 2 * paddingX);
    const value = item[activeMetric];
    const normalizedY = (value - config.min) / (config.max - config.min);
    const y = height - paddingY - normalizedY * (height - 2 * paddingY);
    return { x, y, value, item };
  });

  // Build SVG path with Catmull-Rom or cubic bezier smooth curve
  const pathD = points.reduce((acc, point, i, arr) => {
    if (i === 0) return `M ${point.x},${point.y}`;
    const prev = arr[i - 1];
    const cp1x = prev.x + (point.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (point.x - prev.x) / 2;
    const cp2y = point.y;
    return `${acc} C ${cp1x},${cp1y} ${cp2x},${cp2y} ${point.x},${point.y}`;
  }, '');

  // Build area fill path
  const areaD = `${pathD} L ${points[points.length - 1].x},${height - paddingY} L ${points[0].x},${height - paddingY} Z`;

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 relative">
      
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Semester Longitudinal Engagement & Performance Trends
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Tracking longitudinal engagement dynamics across 8 weeks of course progression and lecture topics.
          </p>
        </div>

        {/* Metric Switcher Controls */}
        <div className="flex items-center p-1 bg-slate-900 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setActiveMetric('avgEngagement')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeMetric === 'avgEngagement' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Engagement %
          </button>
          <button
            onClick={() => setActiveMetric('avgAttendance')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeMetric === 'avgAttendance' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Attendance %
          </button>
          <button
            onClick={() => setActiveMetric('avgQuizScore')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeMetric === 'avgQuizScore' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Quiz Mastery %
          </button>
          <button
            onClick={() => setActiveMetric('atRiskCount')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              activeMetric === 'atRiskCount' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            At-Risk Flagged
          </button>
        </div>
      </div>

      {/* Main SVG Chart Stage */}
      <div className="relative pt-6">
        
        {/* Hover Information Callout */}
        {hoveredWeek ? (
          <div className="mb-3 p-3 rounded-xl bg-slate-900/90 border border-indigo-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-150">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 font-bold font-mono text-xs flex items-center justify-center shrink-0">
                {hoveredWeek.week}
              </span>
              <div>
                <span className="text-xs font-bold text-white block">
                  {hoveredWeek.topic}
                </span>
                <span className="text-[11px] text-slate-400">
                  {hoveredWeek.highlightNote}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs font-mono">
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Engagement</span>
                <span className="font-bold text-indigo-400 tabular-nums">{hoveredWeek.avgEngagement}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Attendance</span>
                <span className="font-bold text-emerald-400 tabular-nums">{hoveredWeek.avgAttendance}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">Quiz Avg</span>
                <span className="font-bold text-amber-400 tabular-nums">{hoveredWeek.avgQuizScore}%</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block uppercase">At-Risk</span>
                <span className="font-bold text-rose-400 tabular-nums">{hoveredWeek.atRiskCount}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-3 p-3 rounded-xl bg-slate-900/40 border border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" />
              Hover over any week node on the graph to inspect corresponding lecture topic and formative notes.
            </span>
            <span className="text-amber-400 font-medium hidden sm:inline">
              Week 5 marked critical comprehension dip (Recursion)
            </span>
          </div>
        )}

        {/* SVG Curve Container */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-56 select-none overflow-visible">
            <defs>
              <linearGradient id="indigoAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366F1" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#6366F1" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="amberAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="roseAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid Guideline Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
              const y = paddingY + pct * (height - 2 * paddingY);
              const val = Math.round(config.max - pct * (config.max - config.min));
              return (
                <g key={i}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={width - paddingX}
                    y2={y}
                    stroke="#1E293B"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                  <text
                    x={paddingX - 10}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="JetBrains Mono"
                  >
                    {val}{config.unit.includes('%') ? '%' : ''}
                  </text>
                </g>
              );
            })}

            {/* Week 5 Anomaly Region highlight */}
            <rect
              x={points[4]?.x - 30}
              y={paddingY}
              width={60}
              height={height - 2 * paddingY}
              fill="rgba(244, 63, 94, 0.06)"
              rx="6"
            />
            <text
              x={points[4]?.x}
              y={paddingY - 10}
              textAnchor="middle"
              fill="#F43F5E"
              fontSize="9"
              fontWeight="bold"
            >
              ⚠ Critical Dip
            </text>

            {/* Area Fill */}
            <path
              d={areaD}
              fill={`url(#${config.gradientId})`}
              className="transition-all duration-500"
            />

            {/* Stroke Line */}
            <path
              d={pathD}
              fill="none"
              stroke={config.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-all duration-500"
            />

            {/* Data Point Nodes */}
            {points.map((pt, i) => {
              const isHovered = hoveredWeek?.weekNumber === pt.item.weekNumber;
              return (
                <g key={i}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 6 : 4}
                    fill="#090D16"
                    stroke={config.color}
                    strokeWidth={isHovered ? 3 : 2}
                    className="transition-all duration-150 cursor-pointer"
                    onMouseEnter={() => setHoveredWeek(pt.item)}
                    onMouseLeave={() => setHoveredWeek(null)}
                  />

                  {/* Week label below */}
                  <text
                    x={pt.x}
                    y={height - paddingY + 18}
                    textAnchor="middle"
                    fill={isHovered ? '#FFFFFF' : '#94A3B8'}
                    fontSize="11"
                    fontWeight={isHovered ? 'bold' : 'normal'}
                    fontFamily="JetBrains Mono"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredWeek(pt.item)}
                    onMouseLeave={() => setHoveredWeek(null)}
                  >
                    {pt.item.week}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

      </div>

    </div>
  );
};
