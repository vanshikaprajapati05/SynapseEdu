import React from 'react';
import { CourseData, Recommendation } from '../data/mockData';
import { TeacherRecommendationsEngine } from '../components/TeacherRecommendationsEngine';
import { 
  Sparkles, 
  Target, 
  CheckCircle2, 
  Calendar, 
  FileText, 
  Mail, 
  Layers 
} from 'lucide-react';

interface RecommendationsPageProps {
  course: CourseData;
  onTriggerAction: (actionType: Recommendation['actionType'], rec: Recommendation) => void;
  onUpdateStatus: (recId: string, status: Recommendation['status']) => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  course,
  onTriggerAction,
  onUpdateStatus,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              AI Pedagogical Recommendations & Action Queue
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Prioritized tactical interventions synthesized to maximize cohort mastery and prevent mid-semester course drop-outs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Action Items</span>
            <span className="text-xl font-extrabold text-white tabular-nums">
              {course.recommendations.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Recommendations Component */}
      <TeacherRecommendationsEngine
        recommendations={course.recommendations}
        onTriggerAction={onTriggerAction}
        onUpdateStatus={onUpdateStatus}
      />

    </div>
  );
};
