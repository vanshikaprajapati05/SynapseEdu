import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  Mail, 
  FileText, 
  ArrowUpRight, 
  Target,
  ChevronRight,
  Filter
} from 'lucide-react';
import { Recommendation } from '../data/mockData';

interface TeacherRecommendationsEngineProps {
  recommendations: Recommendation[];
  onTriggerAction: (actionType: Recommendation['actionType'], rec: Recommendation) => void;
  onUpdateStatus: (recId: string, status: Recommendation['status']) => void;
}

export const TeacherRecommendationsEngine: React.FC<TeacherRecommendationsEngineProps> = ({
  recommendations,
  onTriggerAction,
  onUpdateStatus,
}) => {
  const [filterPriority, setFilterPriority] = useState<'all' | 'Critical' | 'High' | 'Medium'>('all');
  const [notification, setNotification] = useState<string | null>(null);

  const filteredRecs = recommendations.filter((rec) => {
    if (filterPriority === 'all') return true;
    return rec.priority === filterPriority;
  });

  const handleStatusChange = (rec: Recommendation, newStatus: Recommendation['status']) => {
    onUpdateStatus(rec.id, newStatus);
    setNotification(`Status for "${rec.title.slice(0, 32)}..." updated to ${newStatus}`);
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              AI Pedagogical Recommendations Engine
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
              {recommendations.length} Actionable Interventions
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated pedagogical interventions synthesized from real-time student engagement signals and learning bottleneck detection.
          </p>
        </div>

        {/* Priority Filter */}
        <div className="flex items-center p-1 bg-slate-900 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setFilterPriority('all')}
            className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              filterPriority === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Actions
          </button>
          <button
            onClick={() => setFilterPriority('Critical')}
            className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              filterPriority === 'Critical' ? 'bg-rose-600 text-white' : 'text-rose-400 hover:text-rose-200'
            }`}
          >
            Critical
          </button>
          <button
            onClick={() => setFilterPriority('High')}
            className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              filterPriority === 'High' ? 'bg-amber-600 text-white' : 'text-amber-400 hover:text-amber-200'
            }`}
          >
            High
          </button>
          <button
            onClick={() => setFilterPriority('Medium')}
            className={`px-2.5 py-1 font-medium rounded-md transition-colors cursor-pointer ${
              filterPriority === 'Medium' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Medium
          </button>
        </div>
      </div>

      {notification && (
        <div className="mt-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{notification}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-emerald-400 font-bold">×</button>
        </div>
      )}

      {/* Recommendations Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
        {filteredRecs.map((rec) => {
          const isCritical = rec.priority === 'Critical';
          const isHigh = rec.priority === 'High';

          return (
            <div
              key={rec.id}
              className={`rounded-xl p-5 border flex flex-col justify-between transition-all duration-200 ${
                isCritical 
                  ? 'bg-slate-900/90 border-rose-500/40 hover:border-rose-500/70 shadow-lg shadow-rose-950/10' 
                  : isHigh 
                  ? 'bg-slate-900/80 border-amber-500/30 hover:border-amber-500/60' 
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Priority & Category Tag Line */}
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      isCritical ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                      isHigh ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    }`}>
                      {rec.priority} Priority
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {rec.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="text-slate-400">Status:</span>
                    <select
                      value={rec.status}
                      onChange={(e) => handleStatusChange(rec, e.target.value as Recommendation['status'])}
                      className="bg-slate-950 border border-slate-700 rounded px-1.5 py-0.5 text-xs text-slate-200 cursor-pointer"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                {/* Title */}
                <h3 className="text-sm md:text-base font-bold text-white mb-2 leading-snug">
                  {rec.title}
                </h3>

                {/* Description */}
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {rec.description}
                </p>

                {/* Target & Potential Impact Pill Box */}
                <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80 space-y-1.5 mb-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Target className="w-3.5 h-3.5 text-indigo-400" />
                      Target Group:
                    </span>
                    <span className="font-semibold text-slate-200">{rec.targetGroup}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-400" />
                      Projected Outcome:
                    </span>
                    <span className="font-bold text-emerald-400 tabular-nums">{rec.potentialImpact}</span>
                  </div>
                </div>
              </div>

              {/* Action Button Footer */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                <button
                  onClick={() => onTriggerAction(rec.actionType, rec)}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm ${
                    isCritical 
                      ? 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-900/30'
                  }`}
                >
                  {rec.actionType === 'schedule_session' && <Calendar className="w-3.5 h-3.5" />}
                  {rec.actionType === 'draft_outreach' && <Mail className="w-3.5 h-3.5" />}
                  {rec.actionType === 'generate_practice' && <FileText className="w-3.5 h-3.5" />}
                  <span>{rec.suggestedActionLabel}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
};
