import React, { useState, useEffect, useMemo } from 'react';
import { 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Award, 
  BookOpen, 
  Layers, 
  Plus, 
  Trash2, 
  Filter, 
  ArrowUpRight, 
  FileText, 
  Cpu, 
  Target, 
  Flame,
  CheckSquare,
  Square,
  ChevronRight,
  TrendingUp,
  Percent,
  Download
} from 'lucide-react';
import { AuthUser } from '../types/auth';

export interface AssessmentItem {
  id: string;
  title: string;
  category: 'Examination' | 'Lab Practical' | 'Diagnostic Quiz' | 'Course Project' | 'Continuous Evaluation';
  dueDate: string;
  dueTime: string;
  daysRemainingText: string;
  weight: string;
  marks?: number;
  syllabusModule: string;
  urgent: boolean;
  actionTab?: 'pyq' | 'mcq' | 'practice' | 'visualizer' | 'syllabus' | 'chatbot';
  actionLabel?: string;
  isCustom?: boolean;
}

const DEFAULT_ASSESSMENTS: AssessmentItem[] = [
  {
    id: 'as-1',
    title: 'Mid-Semester Written Examination 2026 (30 Marks Paper)',
    category: 'Examination',
    dueDate: 'Oct 12, 2026',
    dueTime: '10:00 AM - 11:00 AM',
    daysRemainingText: 'In 5 days · Major Exam',
    weight: '20% of Course Grade',
    marks: 30,
    syllabusModule: 'Modules 1-5: Recursion, Trees & Asymptotics',
    urgent: true,
    actionTab: 'pyq',
    actionLabel: 'Solve 30-Marks PYQ Paper',
  },
  {
    id: 'as-2',
    title: 'Lab Practical 3: Call Stack & Recursion Unwinding in C++',
    category: 'Lab Practical',
    dueDate: 'Oct 09, 2026',
    dueTime: '11:59 PM',
    daysRemainingText: 'Due in 2 days',
    weight: '5% of Course Grade',
    marks: 15,
    syllabusModule: 'Module 4: Recursion & Memory Frames',
    urgent: true,
    actionTab: 'visualizer',
    actionLabel: 'Open Call Stack Visualizer',
  },
  {
    id: 'as-3',
    title: 'Diagnostic Quiz 5: Tree Traversals & Node Depth',
    category: 'Diagnostic Quiz',
    dueDate: 'Oct 14, 2026',
    dueTime: '10:00 AM',
    daysRemainingText: 'In 7 days',
    weight: '5% of Course Grade',
    marks: 10,
    syllabusModule: 'Module 5: Binary Trees & AVL Rotations',
    urgent: false,
    actionTab: 'mcq',
    actionLabel: 'Take Objective MCQs',
  },
  {
    id: 'as-4',
    title: 'Term Project Phase 1: Graph Shortest Path Visualizer Proposal',
    category: 'Course Project',
    dueDate: 'Oct 20, 2026',
    dueTime: '5:00 PM',
    daysRemainingText: 'In 13 days',
    weight: '10% of Course Grade',
    marks: 25,
    syllabusModule: 'Module 7: Graph Algorithms & Dijkstra',
    urgent: false,
    actionTab: 'chatbot',
    actionLabel: 'Discuss with AI Tutor',
  },
  {
    id: 'as-5',
    title: 'Weekly Continuous Assessment & Exit Ticket Reflection',
    category: 'Continuous Evaluation',
    dueDate: 'Oct 08, 2026',
    dueTime: '8:00 PM',
    daysRemainingText: 'Due Tomorrow',
    weight: 'Part of Attendance Credit',
    marks: 5,
    syllabusModule: 'Module 4: Lecture 7-8 Summary',
    urgent: true,
    actionTab: 'syllabus',
    actionLabel: 'View Syllabus Milestone',
  },
  {
    id: 'as-6',
    title: 'End-Semester Final Comprehensive Examination',
    category: 'Examination',
    dueDate: 'Nov 24, 2026',
    dueTime: '9:00 AM - 12:00 PM',
    daysRemainingText: 'In 48 days · Semester End',
    weight: '50% of Course Grade',
    marks: 50,
    syllabusModule: 'Comprehensive Modules 1 to 8',
    urgent: false,
    actionTab: 'pyq',
    actionLabel: 'Practice 30M Past Exam Papers',
  },
];

interface AcademicDeadlinesManagerProps {
  currentUser: AuthUser;
  onNavigateTab: (tabId: string) => void;
}

export const AcademicDeadlinesManager: React.FC<AcademicDeadlinesManagerProps> = ({
  currentUser,
  onNavigateTab,
}) => {
  const STORAGE_TASKS_KEY = `synapse_student_tasks_${currentUser.id}`;
  const STORAGE_COMPLETED_KEY = `synapse_student_completed_${currentUser.id}`;

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('All');
  
  // Custom user tasks
  const [customAssessments, setCustomAssessments] = useState<AssessmentItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_TASKS_KEY);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  });

  // Completed tasks map
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_COMPLETED_KEY);
      if (!raw) return {};
      return JSON.parse(raw);
    } catch {
      return {};
    }
  });

  // Modal for adding personal study deadline
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<AssessmentItem['category']>('Continuous Evaluation');
  const [newDueDate, setNewDueDate] = useState('');
  const [newDueTime, setNewDueTime] = useState('11:59 PM');
  const [newWeight, setNewWeight] = useState('Personal Study Goal');

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(customAssessments));
    } catch (e) {
      console.warn('Storage write notice:', e);
    }
  }, [customAssessments, STORAGE_TASKS_KEY]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(completedMap));
    } catch (e) {
      console.warn('Storage write notice:', e);
    }
  }, [completedMap, STORAGE_COMPLETED_KEY]);

  const allAssessments = useMemo(() => {
    return [...DEFAULT_ASSESSMENTS, ...customAssessments];
  }, [customAssessments]);

  const filteredAssessments = useMemo(() => {
    return allAssessments.filter(item => {
      if (activeCategoryFilter === 'All') return true;
      if (activeCategoryFilter === 'Examinations') return item.category === 'Examination';
      if (activeCategoryFilter === 'Labs') return item.category === 'Lab Practical';
      if (activeCategoryFilter === 'Quizzes') return item.category === 'Diagnostic Quiz';
      if (activeCategoryFilter === 'Projects') return item.category === 'Course Project';
      return true;
    });
  }, [allAssessments, activeCategoryFilter]);

  const completedCount = allAssessments.filter(a => completedMap[a.id]).length;
  const completionPercentage = allAssessments.length > 0 ? Math.round((completedCount / allAssessments.length) * 100) : 0;

  const toggleTask = (id: string) => {
    setCompletedMap(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleAddCustomDeadline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newItem: AssessmentItem = {
      id: `custom-task-${Date.now()}`,
      title: newTitle.trim(),
      category: newCategory,
      dueDate: newDueDate || 'Next Week',
      dueTime: newDueTime || '11:59 PM',
      daysRemainingText: 'Personal Goal',
      weight: newWeight || 'Personal Study Goal',
      syllabusModule: 'Self-Directed Revision',
      urgent: false,
      isCustom: true,
    };

    setCustomAssessments(prev => [newItem, ...prev]);
    setNewTitle('');
    setNewDueDate('');
    setShowAddModal(false);
  };

  const handleDeleteCustomTask = (id: string) => {
    setCustomAssessments(prev => prev.filter(a => a.id !== id));
    const copy = { ...completedMap };
    delete copy[id];
    setCompletedMap(copy);
  };

  const exportScheduleICS = () => {
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SynapseEdu//AcademicDeadlines//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    allAssessments.forEach(task => {
      icsContent.push('BEGIN:VEVENT');
      icsContent.push(`SUMMARY:${task.title}`);
      icsContent.push(`DESCRIPTION:${task.syllabusModule} (Weight: ${task.weight})`);
      icsContent.push(`CATEGORIES:${task.category}`);
      icsContent.push(`UID:synapse-${task.id}@synapseedu.internal`);
      icsContent.push('END:VEVENT');
    });

    icsContent.push('END:VCALENDAR');
    const blob = new Blob([icsContent.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `CS201_Academic_Deadlines_${new Date().toISOString().slice(0, 10)}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Term Assessment Blueprint */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-[#0E172A] to-slate-900 border border-indigo-500/25 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                Semester Examination & Evaluation Schedule
              </span>
              <span className="text-xs text-slate-400 font-mono">CS 201 · Fall 2026</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Academic Deadlines & Assessment Milestone Hub
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Track major Mid-Sem & End-Sem examinations, weekly diagnostic quizzes, C++ lab practicals, and course projects. Connect directly to preparation tools and manage your personal study deadlines.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              onClick={exportScheduleICS}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 cursor-pointer transition-colors"
              title="Download calendar (.ics) to import into Google Calendar or Outlook"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Export Calendar (.ics)</span>
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Personal Study Goal</span>
            </button>
          </div>
        </div>

        {/* Evaluation Weightage Bar */}
        <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">CIE Internal Weight</span>
            <span className="text-sm font-extrabold text-indigo-400 tabular-nums">50% Total</span>
            <span className="text-[10px] text-slate-500 block">Mid-Sem + Labs + Quizzes</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">SEE Final Exam</span>
            <span className="text-sm font-extrabold text-emerald-400 tabular-nums">50% Total</span>
            <span className="text-[10px] text-slate-500 block">Comprehensive Written Paper</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Completion Rate</span>
            <span className="text-sm font-extrabold text-cyan-400 tabular-nums">{completionPercentage}%</span>
            <span className="text-[10px] text-slate-500 block">{completedCount} of {allAssessments.length} Completed</span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">Next Major Deadline</span>
            <span className="text-sm font-extrabold text-amber-400 truncate block">Mid-Sem Exam</span>
            <span className="text-[10px] text-slate-500 block">Oct 12, 2026 (30 Marks)</span>
          </div>
        </div>
      </div>

      {/* Assessment Architecture & Format Distinction Card */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-[#0D1527] to-slate-900 border border-slate-800 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono">
              Assessment Format Architecture: University PYQ vs Objective MCQs
            </h3>
          </div>
          <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            Two Distinct Assessment Engines
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {/* Engine 1: 30M University Written PYQ */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-purple-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-purple-300 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-purple-400" />
                1. University 30-Marks PYQ Written Paper
              </span>
              <span className="text-[10px] font-mono bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded">
                30 Marks · 60 Mins
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Formatted exactly as the university semester paper:
              <br />• <strong>Section A (10 Marks):</strong> 5 Short-answer conceptual questions (2M each).
              <br />• <strong>Section B (10 Marks):</strong> 2 Long algorithmic problems in C++ (5M each).
              <br />• <strong>Section C (10 Marks):</strong> 1 Comprehensive real-world case study (10M).
              <br />Includes 60-min simulation timer, step-by-step marking rubrics, model solutions, and downloadable printable PDF.
            </p>
            <button
              onClick={() => onNavigateTab('pyq')}
              className="mt-1 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <span>Solve 30-Marks PYQ Paper</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Engine 2: Objective MCQ Drills */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/30 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-cyan-400" />
                2. Objective MCQ Drill Bank
              </span>
              <span className="text-[10px] font-mono bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded">
                Rapid Knowledge Drills
              </span>
            </div>
            <p className="text-slate-400 leading-relaxed text-[11px]">
              Targeted multiple-choice drills for quick conceptual verification:
              <br />• Instant feedback with detailed pedagogical reasoning for every option.
              <br />• Topic-by-topic filtering (Recursion, Trees, Asymptotics, Stacks).
              <br />• Timed drills, accuracy streaks, and difficulty tiers (Easy/Medium/Hard).
            </p>
            <button
              onClick={() => onNavigateTab('mcq')}
              className="mt-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
            >
              <span>Practice Objective MCQs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Filter Tabs Bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: 'All', label: 'All Tasks & Assessments' },
            { id: 'Examinations', label: 'Examinations (Mid/End-Sem)' },
            { id: 'Labs', label: 'Lab Practicals' },
            { id: 'Quizzes', label: 'Diagnostic Quizzes' },
            { id: 'Projects', label: 'Course Projects' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveCategoryFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                activeCategoryFilter === tab.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Progress Pill */}
        <div className="text-xs text-slate-400 flex items-center gap-2">
          <span>{completedCount} of {filteredAssessments.length} Completed</span>
          <div className="w-20 bg-slate-800 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-emerald-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Assessments List */}
      <div className="space-y-3.5">
        {filteredAssessments.map((task) => {
          const isDone = completedMap[task.id] || false;

          let badgeColor = 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
          if (task.category === 'Examination') badgeColor = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
          if (task.category === 'Lab Practical') badgeColor = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
          if (task.category === 'Course Project') badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/30';

          return (
            <div
              key={task.id}
              className={`p-5 rounded-2xl bg-[#0E1526] border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm hover:border-slate-700/80 ${
                isDone
                  ? 'opacity-60 border-slate-800/60 bg-slate-950/40'
                  : task.urgent
                  ? 'border-indigo-500/40 shadow-indigo-950/10'
                  : 'border-slate-800'
              }`}
            >
              <div className="flex items-start gap-3.5">
                {/* Complete Checkbox */}
                <button
                  onClick={() => toggleTask(task.id)}
                  className="mt-0.5 text-slate-500 hover:text-emerald-400 transition-colors cursor-pointer"
                  title={isDone ? 'Mark as Incomplete' : 'Mark as Completed'}
                >
                  {isDone ? (
                    <CheckSquare className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Square className="w-5 h-5" />
                  )}
                </button>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${badgeColor}`}>
                      {task.category}
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                      isDone
                        ? 'bg-slate-800 text-slate-400'
                        : task.urgent
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                        : 'bg-slate-900 text-slate-300 border border-slate-800'
                    }`}>
                      {task.daysRemainingText}
                    </span>

                    <span className="text-xs text-indigo-400 font-mono font-medium">
                      Weight: {task.weight}
                    </span>

                    {task.marks && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {task.marks} Marks
                      </span>
                    )}

                    {task.isCustom && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                        Personal Study Goal
                      </span>
                    )}
                  </div>

                  <h3 className={`text-sm font-bold ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>
                    {task.title}
                  </h3>

                  <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                    <span>
                      Scheduled Due: <strong className="text-slate-300">{task.dueDate}</strong> at {task.dueTime}
                    </span>
                    <span>•</span>
                    <span className="text-slate-400 font-medium">
                      Syllabus: <span className="text-slate-300">{task.syllabusModule}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 md:self-center self-end">
                {task.actionTab && !isDone && (
                  <button
                    onClick={() => onNavigateTab(task.actionTab!)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/60 border border-indigo-500/40 text-indigo-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors shadow-sm"
                  >
                    <span>{task.actionLabel || 'Prepare Now'}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
                  </button>
                )}

                {task.isCustom && (
                  <button
                    onClick={() => handleDeleteCustomTask(task.id)}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition-colors cursor-pointer"
                    title="Delete custom deadline"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Custom Study Deadline Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0E1526] border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-400" />
                Add Personal Study Deadline or Milestone
              </h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomDeadline} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Goal / Milestone Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete AVL tree balance factor practice"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as AssessmentItem['category'])}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Continuous Evaluation">Study Revision</option>
                    <option value="Examination">Exam Preparation</option>
                    <option value="Lab Practical">Lab Practice</option>
                    <option value="Diagnostic Quiz">Quiz Drill</option>
                    <option value="Course Project">Project Sprint</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Target Date
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Oct 11, 2026"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Target Weight / Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Prep for 30-Marks Midterm"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3.5 py-2 rounded-xl text-xs text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shadow-md shadow-indigo-600/30"
                >
                  Save Study Deadline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
