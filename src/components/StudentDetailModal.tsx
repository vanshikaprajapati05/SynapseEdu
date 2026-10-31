import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  Calendar, 
  Mail, 
  CheckCircle, 
  TrendingDown, 
  TrendingUp, 
  FileText, 
  Clock, 
  User, 
  MessageSquare, 
  Sparkles,
  Award,
  ChevronRight,
  Target,
  CheckSquare,
  Plus,
  Trash2,
  CheckCircle2,
  Database
} from 'lucide-react';
import { Student, CourseData, COURSES } from '../data/mockData';
import { AvatarBadge } from './AvatarBadge';
import { downloadMarksheetPDF } from '../utils/marksheetGenerator';
import { saveMarksheetOverrideToFirestore } from '../services/firestoreService';

export interface PersonalLearningGoal {
  id: string;
  title: string;
  targetMetric: string;
  dueDate: string;
  category: 'Concept Mastery' | 'Attendance' | 'Practice' | 'Lab Assignment';
  status: 'In Progress' | 'Achieved' | 'Needs Attention';
  progress: number; // 0-100%
  notes?: string;
}

interface StudentDetailModalProps {
  student: Student | null;
  course?: CourseData;
  onClose: () => void;
  onScheduleMeeting: (student: Student) => void;
  onSendInterventionPack: (student: Student) => void;
  onUpdateStatus: (studentId: string, status: Student['interventionStatus']) => void;
  onGenerateWeeklyInsight?: (student: Student) => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  student,
  course,
  onClose,
  onScheduleMeeting,
  onSendInterventionPack,
  onUpdateStatus,
  onGenerateWeeklyInsight,
}) => {
  if (!student) return null;

  const [notes, setNotes] = useState('');
  const [isDownloadingMarksheet, setIsDownloadingMarksheet] = useState(false);
  
  // Real-time Marksheet Overrides State
  const [quizScore, setQuizScore] = useState<number>(student.avgQuizScore || 70);
  const [labScore, setLabScore] = useState<number>(Math.min(100, (student.avgQuizScore || 70) + 6));
  const [midtermScore, setMidtermScore] = useState<number>(student.predictedExamScore || 65);
  const [customRemarks, setCustomRemarks] = useState<string>('Demonstrates steady conceptual grasp. Focus on tree recursion invariants before finals.');
  const [savingMarksheet, setSavingMarksheet] = useState(false);
  const [marksheetSavedNotice, setMarksheetSavedNotice] = useState(false);

  const [savedNotes, setSavedNotes] = useState<string[]>([
    'Oct 01: Flagged for recursion quiz drop (38%). TA follow-up queued.',
    'Sep 24: Missed office hours appointment without prior cancellation.'
  ]);

  // Personal Learning Goals State
  const [goals, setGoals] = useState<PersonalLearningGoal[]>([
    {
      id: 'goal-1',
      title: 'Resolve Recursive Activation Record & Stack Tracing Gaps',
      targetMetric: 'Score >= 75% on Quiz 6',
      dueDate: 'Oct 09, 2026',
      category: 'Concept Mastery',
      status: 'In Progress',
      progress: 45,
      notes: 'Focus on mutual recursion return address preservation in RAM.',
    },
    {
      id: 'goal-2',
      title: 'Complete 5 Curated PYQ Stack Frame Problems',
      targetMetric: '5/5 problems solved with explanation',
      dueDate: 'Oct 06, 2026',
      category: 'Practice',
      status: student.avgQuizScore < 60 ? 'Needs Attention' : 'In Progress',
      progress: 60,
      notes: 'Submit code and activation record tree diagrams to TA portal.',
    },
    {
      id: 'goal-3',
      title: 'Restore Lecture Attendance to 75%+ Target',
      targetMetric: 'Attend 100% of next 6 sessions',
      dueDate: 'Oct 16, 2026',
      category: 'Attendance',
      status: student.attendanceRate < 70 ? 'Needs Attention' : 'In Progress',
      progress: student.attendanceRate,
      notes: 'Required for minimum exam eligibility.',
    },
  ]);

  const [isAddingGoal, setIsAddingGoal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalMetric, setNewGoalMetric] = useState('');
  const [newGoalDueDate, setNewGoalDueDate] = useState('Oct 12, 2026');
  const [newGoalCategory, setNewGoalCategory] = useState<PersonalLearningGoal['category']>('Concept Mastery');
  const [goalFeedback, setGoalFeedback] = useState<string | null>(null);

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;

    const newGoal: PersonalLearningGoal = {
      id: `goal-${Date.now()}`,
      title: newGoalTitle.trim(),
      targetMetric: newGoalMetric.trim() || 'Attain 75% mastery',
      dueDate: newGoalDueDate,
      category: newGoalCategory,
      status: 'In Progress',
      progress: 0,
      notes: 'Custom milestone set by Lead Faculty.',
    };

    setGoals((prev) => [newGoal, ...prev]);
    setIsAddingGoal(false);
    setNewGoalTitle('');
    setNewGoalMetric('');
    setGoalFeedback(`Goal "${newGoal.title}" added to ${student.name}'s plan!`);
    setTimeout(() => setGoalFeedback(null), 3500);
  };

  const handleUpdateGoalProgress = (goalId: string, progress: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const updatedStatus = progress >= 100 ? 'Achieved' : g.status === 'Achieved' ? 'In Progress' : g.status;
          return { ...g, progress, status: updatedStatus };
        }
        return g;
      })
    );
  };

  const handleToggleGoalStatus = (goalId: string) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const nextStatus = g.status === 'In Progress' ? 'Achieved' : g.status === 'Achieved' ? 'Needs Attention' : 'In Progress';
          const nextProgress = nextStatus === 'Achieved' ? 100 : g.progress === 100 ? 50 : g.progress;
          return { ...g, status: nextStatus, progress: nextProgress };
        }
        return g;
      })
    );
  };

  const handleDeleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    setGoalFeedback('Milestone removed.');
    setTimeout(() => setGoalFeedback(null), 2500);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim()) return;
    setSavedNotes([`Oct 01: ${notes}`, ...savedNotes]);
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* Header Bar */}
        <div className="sticky top-0 bg-[#0E1526]/95 backdrop-blur-md px-6 py-4 border-b border-slate-800 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="relative">
              <AvatarBadge name={student.name} size="lg" />
              <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[#0E1526] flex items-center justify-center text-[9px] font-bold text-white ${
                student.riskScore > 70 ? 'bg-rose-500' : student.riskScore > 40 ? 'bg-amber-500' : 'bg-emerald-500'
              }`}>
                !
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{student.name}</h3>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  student.riskCategory === 'High' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' :
                  student.riskCategory === 'Moderate' ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' :
                  'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {student.riskCategory} Risk ({student.riskScore}%)
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">{student.email} · Last active {student.lastActive}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Key Risk Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Attendance</span>
              <p className="text-xl font-extrabold text-white mt-1 tabular-nums">{student.attendanceRate}%</p>
              <span className="text-[10px] text-rose-400 font-medium">Critical deficit (&lt;75%)</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Avg Quiz Score</span>
              <p className="text-xl font-extrabold text-white mt-1 tabular-nums">{student.avgQuizScore}%</p>
              <span className="text-[10px] text-rose-400 font-medium">-24% below class avg</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Predicted Exam</span>
              <p className="text-xl font-extrabold text-amber-400 mt-1 tabular-nums">{student.predictedExamScore}%</p>
              <span className="text-[10px] text-slate-400">At-risk of D/F grade</span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Attention Index</span>
              <p className="text-xl font-extrabold text-white mt-1 tabular-nums">{student.attentionIndex}%</p>
              <span className="text-[10px] text-slate-400">Low in-class polling</span>
            </div>
          </div>

          {/* AI Risk Factor Analysis */}
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wider">AI Root Cause Drivers</h4>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {student.keyReasons.map((reason, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-1.5 shrink-0" />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Student Exit Feedback & Sentiment */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                Latest Student Exit-Ticket Reflection
              </span>
              <span className="text-[11px] text-rose-400 font-medium">Negative Sentiment Detected</span>
            </div>
            <blockquote className="text-xs text-slate-300 italic border-l-2 border-indigo-500 pl-3 py-1">
              "{student.studentFeedback}"
            </blockquote>
          </div>

          {/* Recent Quiz Performance Timeline */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-400" />
              Recent Formative Diagnostic Trend
            </h4>
            <div className="grid grid-cols-5 gap-2">
              {student.recentQuizzes.map((q, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-center">
                  <span className="text-[10px] text-slate-400 block truncate">{q.quiz}</span>
                  <span className={`text-base font-extrabold tabular-nums block mt-1 ${
                    q.score < 60 ? 'text-rose-400' : q.score < 75 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {q.score}%
                  </span>
                  <span className="text-[9px] text-slate-400">{q.date}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Personal Learning Goals & Academic Milestones (for At-Risk Students) */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-[#11192C] to-[#0E1526] border border-emerald-500/30 space-y-4 shadow-lg shadow-emerald-950/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <Target className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    Personal Learning Goals & Academic Milestones
                    <span className="text-[10px] font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      {goals.filter(g => g.status === 'Achieved').length} of {goals.length} Achieved
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Individualized recovery checkpoints monitored weekly by faculty to lift student out of the {student.riskCategory} Risk band.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsAddingGoal(!isAddingGoal)}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/20 transition-all shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Goal</span>
              </button>
            </div>

            {/* Goal feedback notice */}
            {goalFeedback && (
              <div className="bg-emerald-600/90 text-white text-xs p-2 rounded-xl text-center font-medium flex items-center justify-center gap-1.5 animate-in fade-in">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-200" />
                <span>{goalFeedback}</span>
              </div>
            )}

            {/* Inline Add Goal Form */}
            {isAddingGoal && (
              <form onSubmit={handleCreateGoal} className="p-4 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-3 text-xs animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-emerald-400" /> Define New Academic Milestone
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsAddingGoal(false)}
                    className="text-slate-400 hover:text-white"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1 font-medium">Goal Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Master Binary Tree Level-Order BFS"
                      value={newGoalTitle}
                      onChange={(e) => setNewGoalTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 font-medium">Target Success Metric</label>
                    <input
                      type="text"
                      placeholder="e.g. Score >= 75% on Quiz 6"
                      value={newGoalMetric}
                      onChange={(e) => setNewGoalMetric(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-400 block mb-1 font-medium">Category</label>
                    <select
                      value={newGoalCategory}
                      onChange={(e) => setNewGoalCategory(e.target.value as PersonalLearningGoal['category'])}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      <option value="Concept Mastery">Concept Mastery</option>
                      <option value="Practice">Practice</option>
                      <option value="Attendance">Attendance</option>
                      <option value="Lab Assignment">Lab Assignment</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-400 block mb-1 font-medium">Target Deadline</label>
                    <input
                      type="text"
                      value={newGoalDueDate}
                      onChange={(e) => setNewGoalDueDate(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer shadow-md shadow-emerald-600/30"
                  >
                    Save Milestone
                  </button>
                </div>
              </form>
            )}

            {/* Goals List */}
            <div className="space-y-3">
              {goals.map((goal) => {
                const isAchieved = goal.status === 'Achieved';
                const isAttention = goal.status === 'Needs Attention';

                return (
                  <div
                    key={goal.id}
                    className={`p-3.5 rounded-xl border transition-all ${
                      isAchieved
                        ? 'bg-emerald-950/20 border-emerald-500/40'
                        : isAttention
                        ? 'bg-rose-950/20 border-rose-500/40'
                        : 'bg-slate-900/80 border-slate-800'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleGoalStatus(goal.id)}
                          className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors cursor-pointer ${
                            isAchieved
                              ? 'bg-emerald-500 border-emerald-400 text-white'
                              : 'border-slate-700 bg-slate-800 hover:border-emerald-400 text-slate-400'
                          }`}
                          title="Toggle Status (In Progress -> Achieved -> Needs Attention)"
                        >
                          {isAchieved && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>

                        <div>
                          <span className="text-xs font-bold text-white block">
                            {goal.title}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Target: <strong className="text-slate-200">{goal.targetMetric}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                          goal.category === 'Concept Mastery' ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' :
                          goal.category === 'Practice' ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' :
                          goal.category === 'Attendance' ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30' :
                          'bg-purple-500/15 text-purple-300 border-purple-500/30'
                        }`}>
                          {goal.category}
                        </span>

                        <button
                          onClick={() => handleToggleGoalStatus(goal.id)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border cursor-pointer ${
                            isAchieved
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : isAttention
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                          }`}
                        >
                          {goal.status}
                        </button>

                        <button
                          onClick={() => handleDeleteGoal(goal.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 cursor-pointer"
                          title="Remove Goal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Interactive Progress Slider */}
                    <div className="space-y-1 pt-1 border-t border-slate-800/80">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>Milestone Progress: <strong className="text-white">{goal.progress}%</strong></span>
                        <span>Due: {goal.dueDate}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="5"
                          value={goal.progress}
                          onChange={(e) => handleUpdateGoalProgress(goal.id, parseInt(e.target.value))}
                          className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                        <span className="text-[10px] text-slate-400 font-mono w-8 text-right">{goal.progress}%</span>
                      </div>
                    </div>

                    {goal.notes && (
                      <p className="text-[10px] text-slate-400 italic mt-1.5 bg-slate-950/40 p-1.5 rounded">
                        Faculty Note: {goal.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Center */}
          <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h4 className="text-xs font-bold text-indigo-300 uppercase tracking-wider">Recommended Intervention Plan</h4>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <span className="text-slate-400">Current Status:</span>
                <select
                  value={student.interventionStatus}
                  onChange={(e) => onUpdateStatus(student.id, e.target.value as Student['interventionStatus'])}
                  className="bg-slate-900 border border-indigo-500/40 rounded px-2 py-0.5 text-indigo-200 text-xs font-medium cursor-pointer"
                >
                  <option value="Action Required">Action Required</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>

            <p className="text-xs text-slate-300">
              {student.assignedIntervention || 'Immediate 1:1 conceptual review on Recursion activation records and memory tracing.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                onClick={() => {
                  onScheduleMeeting(student);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                Schedule 1:1 Intervention Call
              </button>

              <button
                onClick={() => {
                  onSendInterventionPack(student);
                  onClose();
                }}
                className="px-4 py-2 rounded-xl btn-secondary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Mail className="w-3.5 h-3.5 text-indigo-400" />
                Send Diagnostic Review Pack
              </button>

              <button
                onClick={async () => {
                  try {
                    setIsDownloadingMarksheet(true);
                    await downloadMarksheetPDF(student, course || COURSES[0]);
                  } catch (e) {
                    console.error('Error downloading marksheet:', e);
                  } finally {
                    setIsDownloadingMarksheet(false);
                  }
                }}
                disabled={isDownloadingMarksheet}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/30 transition-all"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{isDownloadingMarksheet ? 'Building...' : 'Marksheet PDF'}</span>
              </button>

              {onGenerateWeeklyInsight && (
                <button
                  onClick={() => {
                    onGenerateWeeklyInsight(student);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-600/30 transition-all"
                >
                  <FileText className="w-3.5 h-3.5" />
                  Weekly Insight PDF
                </button>
              )}
            </div>
          </div>

          {/* Real-time Marksheet & Assessment Score Editor */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3.5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                <Database className="w-3.5 h-3.5 text-indigo-400" />
                Real-Time Marksheet & Assessment Editor
              </h4>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded font-mono font-bold">
                Cloud Sync
              </span>
            </div>

            {marksheetSavedNotice && (
              <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Marksheet updated in cloud database! Student portal synchronized.</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                  Quiz Score (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={quizScore}
                  onChange={(e) => setQuizScore(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                  Lab Practical (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={labScore}
                  onChange={(e) => setLabScore(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                  Midterm Exam (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={midtermScore}
                  onChange={(e) => setMidtermScore(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                Faculty Pedagogical Remarks
              </label>
              <textarea
                rows={2}
                value={customRemarks}
                onChange={(e) => setCustomRemarks(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={async () => {
                  setSavingMarksheet(true);
                  try {
                    await saveMarksheetOverrideToFirestore({
                      id: `ms-${student.id}`,
                      studentId: student.id,
                      courseId: course?.id || 'cs-201-sec-b',
                      quizMarks: Number(quizScore),
                      labMarks: Number(labScore),
                      midtermMarks: Number(midtermScore),
                      facultyRemarks: customRemarks,
                      updatedAt: new Date().toISOString(),
                    });
                    setMarksheetSavedNotice(true);
                    setTimeout(() => setMarksheetSavedNotice(false), 3500);
                  } catch (err) {
                    console.error('Error saving marksheet:', err);
                  } finally {
                    setSavingMarksheet(false);
                  }
                }}
                disabled={savingMarksheet}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shadow-md shadow-indigo-600/30 transition-all flex items-center gap-1.5"
              >
                <Database className="w-3.5 h-3.5" />
                <span>{savingMarksheet ? 'Saving to Cloud...' : 'Save to Cloud Database'}</span>
              </button>
            </div>
          </div>

          {/* Teacher Case Notes */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-3">
            <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Faculty Intervention Log
            </h4>
            
            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                type="text"
                placeholder="Log observation or action taken..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl btn-secondary text-xs font-semibold cursor-pointer"
              >
                Add Note
              </button>
            </form>

            <div className="space-y-1.5 pt-1">
              {savedNotes.map((note, idx) => (
                <p key={idx} className="text-xs text-slate-400 bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 font-mono">
                  {note}
                </p>
              ))}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl btn-secondary text-xs font-semibold cursor-pointer"
          >
            Close Dossier
          </button>
        </div>

      </div>
    </div>
  );
};
