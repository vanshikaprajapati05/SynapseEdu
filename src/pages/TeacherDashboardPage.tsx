import React from 'react';
import { CourseData, Student, Recommendation } from '../data/mockData';
import { ClassOverview } from '../components/ClassOverview';
import { WeeklyTrendsChart } from '../components/WeeklyTrendsChart';
import { LectureTimeline } from '../components/LectureTimeline';
import { TeacherCalendarView } from '../components/TeacherCalendarView';
import { 
  AlertTriangle, 
  BrainCircuit, 
  Sparkles, 
  ArrowRight, 
  Calendar, 
  Users, 
  GraduationCap, 
  Activity,
  ChevronRight,
  Flame,
  Clock,
  CalendarDays
} from 'lucide-react';
import { AvatarBadge } from '../components/AvatarBadge';

interface TeacherDashboardPageProps {
  course: CourseData;
  onNavigateToTab: (tabId: string) => void;
  onSelectStudent: (student: Student) => void;
  onScheduleRevision: (topicName: string) => void;
  onDeployPractice?: (topicName: string) => void;
  onGenerateWeeklyInsight?: (student: Student) => void;
}

export const TeacherDashboardPage: React.FC<TeacherDashboardPageProps> = ({
  course,
  onNavigateToTab,
  onSelectStudent,
  onScheduleRevision,
  onDeployPractice,
  onGenerateWeeklyInsight,
}) => {
  const highRiskStudents = course.students.filter((s) => s.riskCategory === 'High');
  const topStrugglingTopic = course.topics[0];
  const criticalRec = course.recommendations.find((r) => r.priority === 'Critical') || course.recommendations[0];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      
      {/* 1. Key Metrics Strip */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Class Diagnostic Pulse</h2>
            <p className="text-xs text-slate-400">Current cohort health indicators and automated machine learning forecasts</p>
          </div>
          <button
            onClick={() => onNavigateToTab('engagement')}
            className="text-xs text-indigo-400 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            Deep Engagement Sensors <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <ClassOverview course={course} onNavigateToTab={onNavigateToTab} />
      </div>

      {/* 2. Urgent Pedagogical Focus Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Urgent Action 1: At-Risk Students Spotlight */}
        <div className="p-5 rounded-2xl bg-[#0E1526] border border-rose-500/30 flex flex-col justify-between shadow-lg shadow-rose-950/10">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                Intervention Alert
              </span>
              <span className="text-xs font-bold text-rose-300 bg-rose-500/15 px-2 py-0.5 rounded border border-rose-500/30 tabular-nums">
                {highRiskStudents.length} Flagged
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mb-1.5">
              High Risk of Course Incompletion
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Compounded declines in attendance (&lt;65%) and Quiz 5 concept checks.
            </p>

            <div className="space-y-2">
              {highRiskStudents.slice(0, 3).map((std) => (
                <div
                  key={std.id}
                  onClick={() => onSelectStudent(std)}
                  className="p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 flex items-center justify-between cursor-pointer transition-colors group"
                >
                  <div className="flex items-center gap-2">
                    <AvatarBadge name={std.name} size="xs" />
                    <span className="text-xs font-semibold text-white group-hover:text-indigo-300">
                      {std.name}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-rose-400 font-mono tabular-nums">
                    {std.riskScore}% Risk
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('at-risk')}
            className="w-full mt-4 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            Review Complete At-Risk Cohort <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Urgent Action 2: Topic Bottleneck Spotlight */}
        <div className="p-5 rounded-2xl bg-[#0E1526] border border-amber-500/30 flex flex-col justify-between shadow-lg shadow-amber-950/10">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <BrainCircuit className="w-3.5 h-3.5" />
                Primary Curriculum Bottleneck
              </span>
              <span className="text-xs font-bold text-amber-300 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30 tabular-nums">
                Diff: {topStrugglingTopic.difficultyScore}/100
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mb-1.5">
              {topStrugglingTopic.name}
            </h3>
            <p className="text-xs text-slate-400 mb-3 leading-relaxed">
              14 students flagged with activation record tracing gaps on Quiz 5 (class average 56.4%).
            </p>

            <blockquote className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 italic mb-3">
              "{topStrugglingTopic.exampleComments[0]?.quote}"
              <span className="block text-[10px] text-slate-400 mt-1 not-italic font-sans">
                — {topStrugglingTopic.exampleComments[0]?.studentName} (Sentiment: -0.84)
              </span>
            </blockquote>
          </div>

          <button
            onClick={() => onScheduleRevision(topStrugglingTopic.name)}
            className="w-full mt-2 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5" />
            Schedule 20-Min Visual Walkthrough
          </button>
        </div>

        {/* Urgent Action 3: Top AI Recommendation */}
        <div className="p-5 rounded-2xl bg-[#0E1526] border border-indigo-500/30 flex flex-col justify-between shadow-lg shadow-indigo-950/10">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Top AI Action Item
              </span>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30 tabular-nums">
                {criticalRec.potentialImpact}
              </span>
            </div>

            <h3 className="text-sm font-bold text-white mb-1.5">
              {criticalRec.title}
            </h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              {criticalRec.description}
            </p>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Target:</span>
                <span className="font-semibold text-slate-200">{criticalRec.targetGroup}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Status:</span>
                <span className="font-semibold text-amber-400">{criticalRec.status}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigateToTab('recommendations')}
            className="w-full mt-4 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-indigo-600/30"
          >
            Execute in Action Center <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* 3. Interactive Lecture Timeline (Correlates Engagement Spikes with Confusion Timestamps) */}
      <div id="lecture-timeline-section">
        <LectureTimeline
          onScheduleRevision={onScheduleRevision}
          onDeployPractice={onDeployPractice}
        />
      </div>

      {/* 4. Visual Calendar View (Aggregates Scheduled Revision, Meetings & Deadlines with Drag & Drop) */}
      <div id="teacher-calendar-section">
        <TeacherCalendarView
          course={course}
          onSelectStudent={onSelectStudent}
          onOpenScheduleModal={(topic) => onScheduleRevision(topic || topStrugglingTopic.name)}
        />
      </div>

      {/* 5. Longitudinal Weekly Trends */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">Longitudinal Engagement & Attendance Trajectory</h2>
            <p className="text-xs text-slate-400">Correlation between syllabus progression and student attention retention</p>
          </div>
        </div>
        <WeeklyTrendsChart trends={course.weeklyTrends} />
      </div>

    </div>
  );
};
