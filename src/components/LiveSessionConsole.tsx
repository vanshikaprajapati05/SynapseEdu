import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Activity, 
  AlertTriangle, 
  Play, 
  Square, 
  Users, 
  Volume2, 
  Zap, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  TrendingDown, 
  TrendingUp,
  MessageSquare,
  ThumbsUp,
  HelpCircle,
  BarChart3
} from 'lucide-react';
import { CourseData } from '../data/mockData';

interface LiveSessionConsoleProps {
  course: CourseData;
  onLaunchPoll: () => void;
}

export const LiveSessionConsole: React.FC<LiveSessionConsoleProps> = ({
  course,
  onLaunchPoll,
}) => {
  const [isLiveSession, setIsLiveSession] = useState(true);
  const [sessionDurationSec, setSessionDurationSec] = useState(1440); // 24 minutes in
  const [attentionScore, setAttentionScore] = useState(72);
  const [confusionIndex, setConfusionIndex] = useState(28);
  const [liveReactions, setLiveReactions] = useState<{ id: string; user: string; text: string; time: string; type: 'clear' | 'question' | 'speed' }[]>([
    { id: '1', user: 'Aarav Sharma', text: 'Does relaxation update the distance array even if greater?', time: 'Just now', type: 'question' },
    { id: '2', user: 'Priya Patel', text: 'Understood the min-heap priority queue part!', time: '1m ago', type: 'clear' },
    { id: '3', user: 'Rohan Singhal', text: 'Can we re-trace the negative cycle edge case?', time: '2m ago', type: 'speed' },
  ]);

  // Live timer & telemetry oscillation simulation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLiveSession) {
      interval = setInterval(() => {
        setSessionDurationSec((prev) => prev + 1);
        // Small organic fluctuation
        setAttentionScore((prev) => {
          const delta = (Math.random() - 0.48) * 3;
          return Math.min(94, Math.max(54, Math.round(prev + delta)));
        });
        setConfusionIndex((prev) => {
          const delta = (Math.random() - 0.52) * 3;
          return Math.min(65, Math.max(12, Math.round(prev + delta)));
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isLiveSession]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isConfusionSpike = confusionIndex > 35;

  return (
    <div className="bg-[#0B111E] rounded-2xl border border-slate-800 p-6 shadow-2xl space-y-6">
      
      {/* Session Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div className="flex items-center gap-3">
          <div className={`w-3.5 h-3.5 rounded-full ${isLiveSession ? 'bg-rose-500 animate-ping' : 'bg-slate-600'}`} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Live Classroom Sensor Telemetry: {course.code}
              </h3>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase border ${
                isLiveSession
                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700'
              }`}>
                {isLiveSession ? 'Live Broadcasting' : 'Telemetry Paused'}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Active Topic: <strong className="text-slate-200">Lecture 8 — Graph Shortest Paths & Dijkstra Algorithm</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Real-time Session Clock */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 font-mono text-xs text-indigo-300">
            <Clock className="w-3.5 h-3.5 text-indigo-400" />
            <span>Duration: {formatTimer(sessionDurationSec)}</span>
          </div>

          <button
            onClick={() => setIsLiveSession(!isLiveSession)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all border ${
              isLiveSession
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                : 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
            }`}
          >
            {isLiveSession ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isLiveSession ? 'Pause Telemetry' : 'Resume Telemetry'}</span>
          </button>
        </div>
      </div>

      {/* Real-Time Confusion Spike Alert Banner (Auto-Triggered by ML Engine) */}
      {isConfusionSpike && (
        <div className="p-4 rounded-xl bg-gradient-to-r from-amber-950/80 via-[#1C1608] to-slate-900 border border-amber-500/40 text-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in slide-in-from-top-1 shadow-lg">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0 border border-amber-500/30">
              <AlertTriangle className="w-4 h-4 animate-bounce" />
            </div>
            <div>
              <span className="font-bold text-white block">
                Pedagogical Alert: High Confusion Spike ({confusionIndex}%) at minute 24:00
              </span>
              <span className="text-amber-300 text-[11px]">
                Concept bottleneck detected on <em>"Priority Queue relaxation logic"</em>. 8 students flagged confusion in the last 2 minutes.
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={onLaunchPoll}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer transition-colors shadow-md flex items-center gap-1.5"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Launch Instant 30s Check</span>
            </button>
          </div>
        </div>
      )}

      {/* Real-time Metric Gauges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Live Class Attention Index */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Activity className="w-3.5 h-3.5 text-indigo-400" />
              Class Attention Index
            </span>
            <span className="text-emerald-400 text-[10px] font-bold flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> Healthy
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono tabular-nums">
              {attentionScore}%
            </span>
            <span className="text-xs text-slate-400">gaze & response proxy</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-1000 rounded-full"
              style={{ width: `${attentionScore}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Live Confusion Index */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              Perplexity & Confusion
            </span>
            <span className={`text-[10px] font-bold ${confusionIndex > 30 ? 'text-amber-400' : 'text-slate-400'}`}>
              {confusionIndex > 30 ? 'Spike Alert' : 'Normal'}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-extrabold font-mono tabular-nums ${confusionIndex > 35 ? 'text-amber-400' : 'text-slate-200'}`}>
              {confusionIndex}%
            </span>
            <span className="text-xs text-slate-400">real-time sensor fusion</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 rounded-full ${confusionIndex > 35 ? 'bg-amber-400' : 'bg-slate-400'}`}
              style={{ width: `${confusionIndex}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Active Students Present */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Users className="w-3.5 h-3.5 text-emerald-400" />
              Students Connected
            </span>
            <span className="text-[10px] text-emerald-300 font-mono">92% Turnout</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-white font-mono tabular-nums">
              {course.activeToday || 44}
            </span>
            <span className="text-xs text-slate-400">/ {course.enrolledCount} enrolled</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
              style={{ width: '92%' }}
            />
          </div>
        </div>

        {/* Metric 4: Instructor Speech Cadence */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="flex items-center gap-1.5 font-medium">
              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
              Delivery Pacing
            </span>
            <span className="text-[10px] text-cyan-300 font-mono">Optimal</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-cyan-200 font-mono tabular-nums">
              134
            </span>
            <span className="text-xs text-slate-400">words / min</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-cyan-400 transition-all duration-500 rounded-full"
              style={{ width: '68%' }}
            />
          </div>
        </div>

      </div>

      {/* Bottom Row: Live Student Reaction Stream & AI Pedagogical Copilot Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Live Reaction Stream */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
              Live In-Class Reaction Stream
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">Real-time chat feed</span>
          </div>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {liveReactions.map((r) => (
              <div key={r.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 flex items-start justify-between text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-xs">{r.user}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{r.time}</span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{r.text}</p>
                </div>
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                  r.type === 'question' 
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' 
                    : r.type === 'clear'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                }`}>
                  {r.type}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Pedagogical In-Flight Suggestions */}
        <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-950/40 via-slate-900/90 to-[#0B111E] border border-indigo-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-200 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              AI Pedagogical In-Flight Recommendations
            </h4>
            <span className="text-[10px] text-cyan-300 bg-cyan-500/15 px-2 py-0.5 rounded font-mono font-bold">
              Synthesized
            </span>
          </div>

          <ul className="space-y-2.5 text-xs text-slate-300">
            <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
              <span>
                <strong>Slide 18 Dwell Time (4m 12s)</strong>: Exceeds target baseline. Students benefit when pointer diagrams are annotated with live ink trace.
              </span>
            </li>
            <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-800">
              <span className="w-2 h-2 rounded-full bg-amber-400 mt-1.5 shrink-0" />
              <span>
                <strong>Contrastive Example Needed</strong>: Explicitly demonstrate why Dijkstra fails with negative weight edges vs Bellman-Ford.
              </span>
            </li>
          </ul>
        </div>

      </div>

    </div>
  );
};
