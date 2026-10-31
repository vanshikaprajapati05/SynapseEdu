import React, { useState } from 'react';
import { 
  Users, 
  Sparkles, 
  HelpCircle, 
  ArrowUpRight, 
  Radio, 
  ChevronRight,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { CourseData } from '../data/mockData';

interface EngagementMetricsProps {
  course: CourseData;
  onSelectTierFilter: (tier: 'all' | 'High' | 'Medium' | 'Low') => void;
  onLaunchLivePoll: () => void;
}

export const EngagementMetrics: React.FC<EngagementMetricsProps> = ({
  course,
  onSelectTierFilter,
  onLaunchLivePoll,
}) => {
  const { engagementBreakdown, metrics, enrolledCount } = course;
  const [activeSegment, setActiveSegment] = useState<'high' | 'medium' | 'low' | null>(null);

  // SVG calculations for smooth donut ring
  const size = 180;
  const strokeWidth = 18;
  const center = size / 2;
  const radius = center - strokeWidth;
  const circumference = 2 * Math.PI * radius;

  const highOffset = 0;
  const highStroke = (engagementBreakdown.high.percentage / 100) * circumference;

  const mediumOffset = -highStroke;
  const mediumStroke = (engagementBreakdown.medium.percentage / 100) * circumference;

  const lowOffset = -(highStroke + mediumStroke);
  const lowStroke = (engagementBreakdown.low.percentage / 100) * circumference;

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-tight">Class Engagement Analytics</h2>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live Sensor Feed
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time synthesis of student attention indices, formative quiz response latencies, and lecture interaction.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onLaunchLivePoll}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-indigo-600/30"
          >
            <Radio className="w-3.5 h-3.5 text-indigo-200 animate-pulse" />
            Launch 60-Sec Pulse Poll
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
        
        {/* Left Column: Visual Donut Chart Breakdown */}
        <div className="lg:col-span-5 flex flex-col sm:flex-row items-center justify-center gap-6 p-4 rounded-xl bg-slate-900/60 border border-slate-800/60">
          
          <div className="relative flex items-center justify-center">
            <svg width={size} height={size} className="transform -rotate-90">
              {/* Background track */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                stroke="#1e293b"
                strokeWidth={strokeWidth}
                fill="none"
              />
              
              {/* High Engagement (Emerald / Cyan) */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                stroke="url(#emeraldGradient)"
                strokeWidth={activeSegment === 'high' ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${highStroke} ${circumference}`}
                strokeDashoffset={highOffset}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setActiveSegment('high')}
                onMouseLeave={() => setActiveSegment(null)}
              />

              {/* Medium Engagement (Indigo) */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                stroke="url(#indigoGradient)"
                strokeWidth={activeSegment === 'medium' ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${mediumStroke} ${circumference}`}
                strokeDashoffset={mediumOffset}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setActiveSegment('medium')}
                onMouseLeave={() => setActiveSegment(null)}
              />

              {/* Low Engagement (Rose / Amber) */}
              <circle
                cx={center}
                cy={center}
                r={radius}
                stroke="#F43F5E"
                strokeWidth={activeSegment === 'low' ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${lowStroke} ${circumference}`}
                strokeDashoffset={lowOffset}
                strokeLinecap="round"
                fill="none"
                className="transition-all duration-300 cursor-pointer"
                onMouseEnter={() => setActiveSegment('low')}
                onMouseLeave={() => setActiveSegment(null)}
              />

              <defs>
                <linearGradient id="emeraldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#06B6D4" />
                </linearGradient>
                <linearGradient id="indigoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#818CF8" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center Stat */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-3xl font-extrabold text-white tabular-nums tracking-tight">
                {metrics.avgEngagement.toFixed(0)}%
              </span>
              <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">
                Predicted Avg
              </span>
            </div>
          </div>

          {/* Quick Legend / Distribution Stats */}
          <div className="flex flex-col gap-2.5 w-full sm:w-auto">
            <button
              onClick={() => onSelectTierFilter('High')}
              onMouseEnter={() => setActiveSegment('high')}
              onMouseLeave={() => setActiveSegment(null)}
              className={`p-2 rounded-lg text-left transition-all cursor-pointer ${
                activeSegment === 'high' ? 'bg-emerald-500/15 border border-emerald-500/30' : 'hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-xs font-semibold text-slate-200">High Engagement</span>
                </div>
                <span className="text-xs font-bold text-white tabular-nums">
                  {engagementBreakdown.high.percentage}% ({engagementBreakdown.high.count})
                </span>
              </div>
            </button>

            <button
              onClick={() => onSelectTierFilter('Medium')}
              onMouseEnter={() => setActiveSegment('medium')}
              onMouseLeave={() => setActiveSegment(null)}
              className={`p-2 rounded-lg text-left transition-all cursor-pointer ${
                activeSegment === 'medium' ? 'bg-indigo-500/15 border border-indigo-500/30' : 'hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                  <span className="text-xs font-semibold text-slate-200">Medium Engagement</span>
                </div>
                <span className="text-xs font-bold text-white tabular-nums">
                  {engagementBreakdown.medium.percentage}% ({engagementBreakdown.medium.count})
                </span>
              </div>
            </button>

            <button
              onClick={() => onSelectTierFilter('Low')}
              onMouseEnter={() => setActiveSegment('low')}
              onMouseLeave={() => setActiveSegment(null)}
              className={`p-2 rounded-lg text-left transition-all cursor-pointer ${
                activeSegment === 'low' ? 'bg-rose-500/15 border border-rose-500/30' : 'hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="text-xs font-semibold text-rose-300">Low Engagement</span>
                </div>
                <span className="text-xs font-bold text-rose-300 tabular-nums">
                  {engagementBreakdown.low.percentage}% ({engagementBreakdown.low.count})
                </span>
              </div>
            </button>
          </div>

        </div>

        {/* Right Column: Breakdown Cards with Actionable Insights */}
        <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          
          {/* Card 1: High Tier Insight */}
          <div 
            onClick={() => onSelectTierFilter('High')}
            className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/20 hover:border-emerald-500/50 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">Top Tier</span>
                <span className="text-xs font-extrabold text-white tabular-nums bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  {engagementBreakdown.high.count} Students
                </span>
              </div>
              <h4 className="text-sm font-semibold text-slate-100 group-hover:text-emerald-300 transition-colors">
                Consistent Accelerators
              </h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {engagementBreakdown.high.description}
              </p>
            </div>
            
            <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Avg attention index: <strong className="text-emerald-400 tabular-nums">91%</strong></span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          {/* Card 2: Medium Tier Insight */}
          <div 
            onClick={() => onSelectTierFilter('Medium')}
            className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/20 hover:border-indigo-500/50 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider">Core Middle</span>
                <span className="text-xs font-extrabold text-white tabular-nums bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {engagementBreakdown.medium.count} Students
                </span>
              </div>
              <h4 className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                Steady But Passive
              </h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {engagementBreakdown.medium.description}
              </p>
            </div>
            
            <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Avg attention index: <strong className="text-indigo-400 tabular-nums">71%</strong></span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

          {/* Card 3: Low Tier / At Risk */}
          <div 
            onClick={() => onSelectTierFilter('Low')}
            className="p-4 rounded-xl bg-slate-900/80 border border-rose-500/30 hover:border-rose-500/60 transition-all cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider">Intervention Needed</span>
                <span className="text-xs font-extrabold text-rose-300 tabular-nums bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30">
                  {engagementBreakdown.low.count} Students
                </span>
              </div>
              <h4 className="text-sm font-semibold text-slate-100 group-hover:text-rose-300 transition-colors">
                Disengaged / At-Risk
              </h4>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {engagementBreakdown.low.description}
              </p>
            </div>
            
            <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Avg attention index: <strong className="text-rose-400 tabular-nums">49%</strong></span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
