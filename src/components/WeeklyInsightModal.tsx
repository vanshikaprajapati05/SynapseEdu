import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Clock, 
  User, 
  ChevronRight, 
  ChevronLeft, 
  Mail, 
  Printer, 
  BookOpen, 
  Share2,
  BrainCircuit,
  Award,
  CheckSquare
} from 'lucide-react';
import { Student, CourseData } from '../data/mockData';
import { 
  getStudentWeeklyInsight, 
  downloadWeeklyInsightPDF, 
  WeeklyInsightSummary 
} from '../utils/weeklyInsightGenerator';
import { AvatarBadge } from './AvatarBadge';

interface WeeklyInsightModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  course: CourseData;
  onSelectOtherStudent?: (student: Student) => void;
}

export const WeeklyInsightModal: React.FC<WeeklyInsightModalProps> = ({
  isOpen,
  onClose,
  student,
  course,
  onSelectOtherStudent,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});

  if (!isOpen || !student) return null;

  const summary: WeeklyInsightSummary = getStudentWeeklyInsight(student, course);

  // Download PDF handler
  const handleDownloadPDF = async () => {
    try {
      setIsGenerating(true);
      await downloadWeeklyInsightPDF(student, course);
      setActionNotice(`Weekly Insight PDF for ${student.name} downloaded successfully!`);
      setTimeout(() => setActionNotice(null), 4000);
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      setActionNotice('Failed to generate PDF. Please try again.');
      setTimeout(() => setActionNotice(null), 4000);
    } finally {
      setIsGenerating(false);
    }
  };

  // Next / Previous student navigation
  const currentIndex = course.students.findIndex((s) => s.id === student.id);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < course.students.length - 1;

  const handlePrev = () => {
    if (hasPrev && onSelectOtherStudent) {
      onSelectOtherStudent(course.students[currentIndex - 1]);
    }
  };

  const handleNext = () => {
    if (hasNext && onSelectOtherStudent) {
      onSelectOtherStudent(course.students[currentIndex + 1]);
    }
  };

  const toggleTask = (taskId: string) => {
    setCompletedTasks((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div 
        className="bg-[#0B1120] border border-slate-800 rounded-3xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Top Floating Feedback Toast */}
        {actionNotice && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-xl flex items-center gap-2 border border-emerald-400/40 animate-in fade-in slide-in-from-top-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-200" />
            <span>{actionNotice}</span>
          </div>
        )}

        {/* Modal Top Bar */}
        <div className="p-5 border-b border-slate-800 bg-[#0E1526] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Student Weekly Insight Summary
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Week {summary.weekNumber} Official Dossier
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {course.code}: {course.title} • {summary.reportDate}
              </p>
            </div>
          </div>

          {/* Quick Controls & Close */}
          <div className="flex items-center gap-2">
            {onSelectOtherStudent && (
              <div className="hidden sm:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800 mr-2 text-xs">
                <button
                  onClick={handlePrev}
                  disabled={!hasPrev}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  title="Previous student"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono text-slate-400 px-1">
                  {currentIndex + 1} of {course.students.length}
                </span>
                <button
                  onClick={handleNext}
                  disabled={!hasNext}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                  title="Next student"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? 'Generating PDF...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Preview Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Printable Sheet Emulation Container */}
          <div className="bg-[#090D16] border border-slate-800/90 rounded-2xl p-6 sm:p-8 space-y-6 shadow-inner text-slate-200">
            
            {/* 1. Student Header Card */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
              <div className="flex items-center gap-3.5">
                <AvatarBadge name={student.name} size="xl" />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold text-white tracking-tight">
                      {student.name}
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      summary.riskCategory === 'High'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : summary.riskCategory === 'Moderate'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    }`}>
                      {summary.riskCategory} Risk Tier ({student.riskScore}/100)
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">
                    {student.email} • ID: {student.id}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Last Active: {student.lastActive} • Current Intervention: {student.interventionStatus}
                  </p>
                </div>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[10px] uppercase font-mono text-slate-400 tracking-wider block">Academic Trajectory</span>
                <span className={`text-sm font-extrabold flex items-center sm:justify-end gap-1 ${
                  summary.performanceTrend === 'Critical Risk' || summary.performanceTrend === 'Declining'
                    ? 'text-rose-400'
                    : summary.performanceTrend === 'Improving'
                    ? 'text-emerald-400'
                    : 'text-amber-400'
                }`}>
                  {summary.performanceTrend === 'Critical Risk' || summary.performanceTrend === 'Declining' ? (
                    <TrendingDown className="w-4 h-4" />
                  ) : (
                    <TrendingUp className="w-4 h-4" />
                  )}
                  {summary.performanceTrend} ({summary.trendDelta})
                </span>
                <span className="text-[11px] text-slate-400 font-mono mt-0.5 block">
                  Lead Faculty: {summary.instructorName}
                </span>
              </div>
            </div>

            {/* 2. Highlight: Performance Trend & Diagnostic Vital Signs */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                1. Performance Trend & Engagement Vital Signs
              </h4>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Lecture Attendance</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black text-white font-mono">{summary.attendanceRate}%</span>
                    <span className="text-[10px] text-slate-400 font-mono">/ Avg {summary.classAvgAttendance}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${summary.attendanceRate < 70 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${summary.attendanceRate}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Quiz Mastery Avg</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black text-white font-mono">{summary.avgQuizScore}%</span>
                    <span className="text-[10px] text-slate-400 font-mono">/ Avg {summary.classAvgQuiz}%</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${summary.avgQuizScore < 65 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                      style={{ width: `${summary.avgQuizScore}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Attention Index</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black text-white font-mono">{summary.attentionIndex}%</span>
                    <span className="text-[10px] text-slate-400 font-mono">Live sensors</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${summary.attentionIndex < 60 ? 'bg-amber-500' : 'bg-cyan-500'}`}
                      style={{ width: `${summary.attentionIndex}%` }}
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Forecasted Final</span>
                  <div className="flex items-baseline gap-1.5 mt-1">
                    <span className="text-xl font-black text-white font-mono">{summary.predictedExamScore}%</span>
                    <span className="text-[10px] text-emerald-400 font-mono font-semibold">Target: 80%+</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${summary.predictedExamScore < 70 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${summary.predictedExamScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Quiz Trend History Row */}
              <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  Diagnostic Quiz Timeline:
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  {summary.recentQuizzes.map((q, idx) => (
                    <span
                      key={idx}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border ${
                        q.score >= 80
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                          : q.score >= 65
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                          : 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                      }`}
                    >
                      {q.quiz}: {q.score}%
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Highlight: Missed Topics & Conceptual Bottlenecks */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  2. Identified Missed Topics & Conceptual Gaps ({summary.missedTopics.length})
                </h4>
                <span className="text-[11px] text-slate-400">
                  Aggregated from quizzes, lab submissions, and exit reflections
                </span>
              </div>

              <div className="space-y-3">
                {summary.missedTopics.map((top, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2 relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
                        <h5 className="text-xs font-bold text-white">
                          {top.topic}
                        </h5>
                        <span className="text-[10px] text-slate-400">
                          ({top.module})
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                        {top.severity} Gap • {top.masteryScore}% Mastery
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      <strong>Cognitive Diagnostic:</strong> {top.gapDescription}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-400 border-t border-rose-500/20">
                      <span><strong>Evidence:</strong> {top.diagnosticMisses}</span>
                      <span className="text-indigo-300"><strong>Recommended Fix:</strong> {top.suggestedAction}</span>
                    </div>

                    {top.studentQuote && (
                      <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-[11px] text-slate-300 italic">
                        "{top.studentQuote}"
                        <span className="block text-[10px] text-slate-400 not-italic mt-0.5">
                          — Submitted student doubt reflection
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Highlight: Personalized Recommendations for the Upcoming Week */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-300" />
                  3. Personalized Roadmap for Upcoming Week (Week 6)
                </h4>
                <span className="text-[11px] text-slate-400">
                  Targeted milestones to restore trajectory before midterms
                </span>
              </div>

              <div className="space-y-2.5">
                {summary.upcomingWeekRecommendations.map((plan) => {
                  const isChecked = !!completedTasks[plan.id];
                  return (
                    <div
                      key={plan.id}
                      onClick={() => toggleTask(plan.id)}
                      className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isChecked
                          ? 'bg-emerald-950/20 border-emerald-500/40 opacity-75'
                          : 'bg-slate-900/90 hover:bg-slate-850 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isChecked
                            ? 'bg-emerald-500 border-emerald-400 text-white'
                            : 'border-slate-600 bg-slate-800 hover:border-indigo-400'
                        }`}>
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">
                              {plan.title}
                            </span>
                            <span className="text-[10px] font-semibold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                              {plan.category}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            {plan.description}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-xs font-bold text-emerald-400 block font-mono">
                          {plan.targetImpact}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Est: {plan.estimatedTime}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 5. Faculty Advisory Note */}
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-2">
              <span className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-indigo-300" />
                Faculty Advisory Note (Prof. Rajesh Kothari)
              </span>
              <p className="text-xs text-slate-300 italic leading-relaxed">
                "{summary.facultyEncouragementNote}"
              </p>
              <div className="pt-2 flex items-center justify-between text-[10px] text-slate-400 border-t border-indigo-500/20">
                <span>Office: Bharti Building, Room 402 • Walk-in Hours: Wed 3:00 - 5:00 PM</span>
                <span>Signature: Prof. Rajesh Kothari, CSE Dept.</span>
              </div>
            </div>

          </div>

        </div>

        {/* Modal Footer with Actions */}
        <div className="p-4 border-t border-slate-800 bg-[#0E1526] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Ready for one-click student dispatch & printable vector PDF download</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                window.print();
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-800 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Preview</span>
            </button>

            <button
              onClick={() => {
                setActionNotice(`Weekly Insight PDF dispatched to ${student.email}`);
                setTimeout(() => setActionNotice(null), 3500);
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-800 cursor-pointer transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email to Student</span>
            </button>

            <button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Download className="w-4 h-4" />
              <span>{isGenerating ? 'Generating Vector PDF...' : 'Download Official PDF'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
