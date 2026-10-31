import React from 'react';
import { 
  Activity, 
  AlertTriangle, 
  GraduationCap, 
  UserCheck, 
  BrainCircuit, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingUp,
  Info
} from 'lucide-react';
import { CourseData } from '../data/mockData';

interface ClassOverviewProps {
  course: CourseData;
  onNavigateToTab: (tabId: string) => void;
}

export const ClassOverview: React.FC<ClassOverviewProps> = ({
  course,
  onNavigateToTab,
}) => {
  const { metrics, enrolledCount, activeToday } = course;

  return (
    <div className="card-perspective-container">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Metric 1: Average Engagement */}
        <div 
          onClick={() => onNavigateToTab('engagement')}
          className="card-3d bg-[#0E1526] hover:bg-[#121B32] border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all pointer-events-none" />
          
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Engagement</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300">
              <Activity className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tabular-nums">
                {metrics.avgEngagement.toFixed(1)}%
              </span>
              <div className="flex items-center text-xs font-semibold text-emerald-400">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+{metrics.engagementDelta}%</span>
              </div>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span>{activeToday} of {enrolledCount} active today</span>
              <span className="text-indigo-400 font-medium group-hover:underline">View details</span>
            </p>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-1.5 rounded-full transition-all duration-700" 
              style={{ width: `${metrics.avgEngagement}%` }}
            />
          </div>
        </div>

        {/* Metric 2: At-Risk Students */}
        <div 
          onClick={() => onNavigateToTab('at-risk')}
          className="card-3d bg-[#0E1526] hover:bg-[#121B32] border border-rose-500/30 hover:border-rose-500/60 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 rounded-full blur-xl group-hover:bg-rose-500/10 transition-all pointer-events-none" />
          
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">At-Risk Students</span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-rose-100 tabular-nums">
                {metrics.atRiskCount}
              </span>
              <span className="text-xs text-rose-400/90 font-medium">
                ({((metrics.atRiskCount / enrolledCount) * 100).toFixed(0)}% of cohort)
              </span>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span className="text-rose-400 font-medium">4 require active intervention</span>
              <span className="text-rose-400 font-medium group-hover:underline">Review</span>
            </p>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-rose-500 h-1.5 rounded-full transition-all duration-700" 
              style={{ width: `${(metrics.atRiskCount / enrolledCount) * 100}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Predicted Class Performance */}
        <div 
          onClick={() => onNavigateToTab('predictions')}
          className="card-3d bg-[#0E1526] hover:bg-[#121B32] border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
          
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Predicted Exam Avg</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <GraduationCap className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tabular-nums">
                {metrics.predictedClassScore.toFixed(1)}%
              </span>
              <span className="text-xs text-slate-400">
                Target: {metrics.targetScore}%
              </span>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span>-2.6% gap to curriculum goal</span>
              <span className="text-amber-400 font-medium group-hover:underline">Simulate</span>
            </p>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden relative">
            <div 
              className="bg-amber-400 h-1.5 rounded-full transition-all duration-700" 
              style={{ width: `${metrics.predictedClassScore}%` }}
            />
          </div>
        </div>

        {/* Metric 4: Class Attendance Rate */}
        <div 
          onClick={() => onNavigateToTab('engagement')}
          className="card-3d bg-[#0E1526] hover:bg-[#121B32] border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
          
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Avg Attendance</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tabular-nums">
                {metrics.avgAttendance.toFixed(1)}%
              </span>
              <div className="flex items-center text-xs font-semibold text-emerald-400">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+{metrics.attendanceDelta}%</span>
              </div>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span>34/38 regular attendees</span>
              <span className="text-emerald-400 font-medium group-hover:underline">Track</span>
            </p>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-emerald-400 h-1.5 rounded-full transition-all duration-700" 
              style={{ width: `${metrics.avgAttendance}%` }}
            />
          </div>
        </div>

        {/* Metric 5: Diagnostic Mastery */}
        <div 
          onClick={() => onNavigateToTab('topics')}
          className="card-3d bg-[#0E1526] hover:bg-[#121B32] border border-slate-800 hover:border-indigo-500/40 rounded-2xl p-5 flex flex-col justify-between cursor-pointer group relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
          
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Diagnostic Mastery</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <BrainCircuit className="w-4 h-4" />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-white tabular-nums">
                {metrics.diagnosticMastery.toFixed(1)}%
              </span>
              <span className="text-xs text-purple-300 font-medium">
                5 Quizzes
              </span>
            </div>
            
            <p className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
              <span className="truncate">Bottleneck: Recursion (56%)</span>
              <span className="text-purple-400 font-medium group-hover:underline">Inspect</span>
            </p>
          </div>

          <div className="w-full bg-slate-800/80 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-purple-500 to-indigo-400 h-1.5 rounded-full transition-all duration-700" 
              style={{ width: `${metrics.diagnosticMastery}%` }}
            />
          </div>
        </div>

      </div>
    </div>
  );
};
