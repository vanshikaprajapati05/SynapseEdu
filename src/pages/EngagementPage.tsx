import React, { useState } from 'react';
import { CourseData } from '../data/mockData';
import { EngagementMetrics } from '../components/EngagementMetrics';
import { LiveSessionConsole } from '../components/LiveSessionConsole';
import { 
  Activity, 
  Radio, 
  Sparkles, 
  Eye, 
  Users, 
  Clock, 
  Zap, 
  CheckCircle2, 
  TrendingUp, 
  AlertCircle 
} from 'lucide-react';

interface EngagementPageProps {
  course: CourseData;
  onLaunchPulsePoll: () => void;
  onSelectTierFilter: (tier: 'all' | 'High' | 'Medium' | 'Low') => void;
}

export const EngagementPage: React.FC<EngagementPageProps> = ({
  course,
  onLaunchPulsePoll,
  onSelectTierFilter,
}) => {
  const [selectedSensorChannel, setSelectedSensorChannel] = useState<'all' | 'polls' | 'attention' | 'attendance'>('all');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Class Engagement Analytics & Sensor Streams
            </h1>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Real-Time Feed (36 Devices Active)
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Multi-modal observation pipeline integrating live classroom pulse polls, active IDE keystroke latency, and LMS interaction density.
          </p>
        </div>

        <button
          onClick={onLaunchPulsePoll}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0"
        >
          <Radio className="w-4 h-4 text-indigo-200 animate-pulse" />
          Broadcast 60-Sec In-Class Poll
        </button>
      </div>

      {/* Real-time In-Flight Lecture Telemetry & Confusion Spike Detector Console */}
      <LiveSessionConsole
        course={course}
        onLaunchPoll={onLaunchPulsePoll}
      />

      {/* Main Visual Breakdown Component */}
      <EngagementMetrics
        course={course}
        onSelectTierFilter={onSelectTierFilter}
        onLaunchLivePoll={onLaunchPulsePoll}
      />

      {/* Real-Time Attention Dynamics Heatmap Grid */}
      <div className="p-6 rounded-2xl bg-[#0E1526] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              Lecture Attention Distribution Matrix (Live Session)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Simulated attention indices across classroom rows (Packard 101 Lecture Hall)
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500" /> High Attention (85-100%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-indigo-500" /> Moderate (65-84%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded bg-rose-500" /> Disengaged (&lt;65%)
            </span>
          </div>
        </div>

        {/* Visual Seating Hall Simulation */}
        <div className="grid grid-cols-6 sm:grid-cols-12 gap-2 pt-2">
          {course.students.map((student, idx) => {
            const isLow = student.attentionIndex < 60;
            const isMed = student.attentionIndex >= 60 && student.attentionIndex < 80;
            const colorClass = isLow
              ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
              : isMed
              ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
              : 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300';

            return (
              <div
                key={student.id}
                className={`p-2 rounded-lg border text-center transition-transform hover:scale-105 cursor-pointer ${colorClass}`}
                title={`${student.name}: ${student.attentionIndex}% Attention (${student.riskCategory} Risk)`}
              >
                <span className="text-[10px] font-bold block truncate">{student.name.split(' ')[0]}</span>
                <span className="text-xs font-extrabold font-mono tabular-nums">{student.attentionIndex}%</span>
              </div>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <strong>AI Observation:</strong> Attention indices remain elevated during live code demos (88%), with measurable dips during theoretical asymptote proofs (62%).
          </span>
          <span className="text-indigo-400 font-semibold text-[11px]">Recommended: Insert 2-min live poll every 18 mins</span>
        </div>
      </div>

    </div>
  );
};
