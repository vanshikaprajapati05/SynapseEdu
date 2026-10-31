import React from 'react';
import { CourseData, Student } from '../data/mockData';
import { AtRiskStudentsPanel } from '../components/AtRiskStudentsPanel';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Calendar, 
  Mail, 
  Sparkles, 
  Users, 
  FileText,
  TrendingDown
} from 'lucide-react';

interface AtRiskPageProps {
  course: CourseData;
  onSelectStudent: (student: Student) => void;
  onScheduleMeeting: (student: Student) => void;
  onSendInterventionPack: (student: Student) => void;
  onGenerateWeeklyInsight?: (student: Student) => void;
  currentFilter: 'all' | 'High' | 'Moderate' | 'Low';
  onChangeFilter: (filter: 'all' | 'High' | 'Moderate' | 'Low') => void;
}

export const AtRiskPage: React.FC<AtRiskPageProps> = ({
  course,
  onSelectStudent,
  onScheduleMeeting,
  onSendInterventionPack,
  onGenerateWeeklyInsight,
  currentFilter,
  onChangeFilter,
}) => {
  const highRiskStudents = course.students.filter(s => s.riskCategory === 'High');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-rose-500/30">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              At-Risk Student Intervention Cohort
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold tabular-nums">
              {highRiskStudents.length} Students Require Immediate Outreach
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Continuously updated early-warning telemetry detecting grade decay vectors, attendance disengagement, and negative exit-ticket sentiment before students fall behind.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onScheduleMeeting(highRiskStudents[0])}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-rose-950/40"
          >
            <Calendar className="w-3.5 h-3.5" />
            Batch Schedule 1:1 Interventions
          </button>
        </div>
      </div>

      {/* Main Panel Component with Card & Table views */}
      <AtRiskStudentsPanel
        students={course.students}
        onSelectStudent={onSelectStudent}
        onScheduleMeeting={onScheduleMeeting}
        onSendInterventionPack={onSendInterventionPack}
        onGenerateWeeklyInsight={onGenerateWeeklyInsight}
        currentFilter={currentFilter}
        onChangeFilter={onChangeFilter}
      />

    </div>
  );
};
