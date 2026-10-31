import React, { useState } from 'react';
import { 
  Sparkles, 
  GraduationCap, 
  Activity, 
  CheckCircle2, 
  AlertTriangle, 
  FileText, 
  Calendar, 
  Send, 
  BrainCircuit, 
  ArrowUpRight, 
  LogOut, 
  Clock, 
  HelpCircle,
  BookOpen,
  Download,
  Menu,
  X,
  Bot,
  MessageSquare,
  Award,
  CheckSquare,
  Printer,
  ChevronRight,
  Filter,
  TrendingUp,
  Percent,
  Calculator,
  CalendarCheck,
  AlertCircle,
  FileCheck,
  ListOrdered,
  Radio,
  Cpu,
  Scan
} from 'lucide-react';
import { AuthUser } from '../types/auth';
import { CourseData, Student } from '../data/mockData';
import { StudentDoubtChatbot } from './StudentDoubtChatbot';
import { PracticeQuestionsSection } from './PracticeQuestionsSection';
import { PYQPaperView } from './PYQPaperView';
import { AlgorithmVisualizer } from './AlgorithmVisualizer';
import { StudentFocusCoach } from './StudentFocusCoach';
import { AcademicDeadlinesManager } from './AcademicDeadlinesManager';
import { downloadWeeklyInsightPDF } from '../utils/weeklyInsightGenerator';
import { 
  getStudentMarksheet, 
  getStudentAttendanceLog, 
  downloadMarksheetPDF, 
  StudentMarksheet, 
  AttendanceRecord 
} from '../utils/marksheetGenerator';
import { AvatarBadge } from './AvatarBadge';
import { RealTimeStatusBadge } from './RealTimeStatusBadge';
import { 
  submitAttendanceLeaveRequest, 
  subscribeToAttendanceRequests, 
  subscribeToLivePolls, 
  castLivePollVote,
  AttendanceRequestRecord,
  LivePollRecord 
} from '../services/firestoreService';

interface StudentPortalProps {
  currentUser: AuthUser;
  course: CourseData;
  onLogout: () => void;
  onSwitchUser: () => void;
  onStudentSubmitFeedback: (feedback: string) => void;
}

export const StudentPortal: React.FC<StudentPortalProps> = ({
  currentUser,
  course,
  onLogout,
  onSwitchUser,
  onStudentSubmitFeedback,
}) => {
  // Find current student data in course, or generate personalized record for newly registered student
  const studentData: Student = course.students.find(
    (s) => s.id === currentUser.studentId || s.email.toLowerCase() === currentUser.email.toLowerCase()
  ) || {
    id: currentUser.studentId || `std-${currentUser.id.slice(0, 6)}`,
    name: currentUser.name,
    email: currentUser.email,
    avatar: currentUser.avatar || '',
    riskScore: currentUser.riskScore ?? 28,
    riskCategory: 'Low',
    engagementCategory: 'High',
    attendanceRate: 100.0,
    avgQuizScore: 85.0,
    predictedExamScore: currentUser.predictedExamScore ?? 88.0,
    attentionIndex: 90,
    keyReasons: ['Newly registered student', `Enrolled in ${course.code}`],
    studentFeedback: 'Looking forward to the course material and lab sessions.',
    recentQuizzes: [
      { quiz: 'Q1: Arrays & Pointers', score: 85, date: 'Week 1' }
    ],
    interventionStatus: 'Resolved',
    lastActive: 'Just now'
  };

  type StudentTab = 'pulse' | 'attendance' | 'marksheet' | 'syllabus' | 'deadlines' | 'chatbot' | 'practice' | 'pyq' | 'mcq' | 'feedback' | 'sessions' | 'visualizer' | 'focus_coach';
  const [activeTab, setActiveTab] = useState<StudentTab>('pulse');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Marksheet & Attendance Data
  const marksheet = getStudentMarksheet(studentData, course);
  const baseAttendanceLog = getStudentAttendanceLog(studentData);
  const [attendanceRequests, setAttendanceRequests] = useState<AttendanceRequestRecord[]>([]);
  const [livePolls, setLivePolls] = useState<LivePollRecord[]>([]);
  const [votedPolls, setVotedPolls] = useState<Record<string, number>>({});

  // Real-time Firestore & REST API subscriptions
  React.useEffect(() => {
    const unsubPolls = subscribeToLivePolls(course.id, (polls) => {
      setLivePolls(polls.filter(p => p.status === 'Active'));
    });

    const unsubReqs = subscribeToAttendanceRequests((reqs) => {
      setAttendanceRequests(reqs.filter(r => r.studentId === studentData.id || r.studentName === studentData.name));
    });

    return () => {
      if (unsubPolls) unsubPolls();
      if (unsubReqs) unsubReqs();
    };
  }, [course.id, studentData.id, studentData.name]);

  // Merge approved leave requests into attendance log in real time
  const attendanceLog = baseAttendanceLog.map((rec) => {
    const matchedReq = attendanceRequests.find(r => r.lectureNumber === rec.lectureNumber);
    if (matchedReq) {
      if (matchedReq.status === 'Approved') {
        return {
          ...rec,
          status: 'Excused' as AttendanceRecord['status'],
          notes: `Excused Leave Approved: ${matchedReq.reason}`,
        };
      } else if (matchedReq.status === 'Pending') {
        return {
          ...rec,
          notes: `Leave Request Pending Review: ${matchedReq.reason}`,
        };
      }
    }
    return rec;
  });

  const [attendanceFilter, setAttendanceFilter] = useState<'All' | 'Present' | 'Absent' | 'Late' | 'Excused'>('All');
  const [showExcuseModal, setShowExcuseModal] = useState(false);
  const [excuseLectureNum, setExcuseLectureNum] = useState<number>(7);
  const [excuseReason, setExcuseReason] = useState('');
  const [excuseSubmitted, setExcuseSubmitted] = useState(false);

  // Target Grade Simulator State
  const [simulatedExamScore, setSimulatedExamScore] = useState<number>(studentData.predictedExamScore || 70);

  // Interactive Syllabus Checklist State
  const [revisedModules, setRevisedModules] = useState<Record<string, boolean>>({
    'mod-1': true,
    'mod-2': true,
    'mod-3': true,
    'mod-4': true,
    'mod-5': false,
    'mod-6': false,
    'mod-7': false,
  });

  // Interactive Deadlines State
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({
    'task-1': true,
    'task-2': false,
    'task-3': false,
    'task-4': false,
  });

  // Feedback State
  const [exitTicketText, setExitTicketText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState(false);
  const [isDownloadingMarksheet, setIsDownloadingMarksheet] = useState(false);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exitTicketText.trim()) return;
    onStudentSubmitFeedback(exitTicketText);
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setFeedbackSubmitted(false);
      setExitTicketText('');
    }, 4000);
  };

  const handleExcuseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!excuseReason.trim()) return;
    setExcuseSubmitted(true);

    const targetLecture = attendanceLog.find(a => a.lectureNumber === excuseLectureNum);
    await submitAttendanceLeaveRequest({
      id: `lr-${Date.now()}`,
      studentId: studentData.id,
      studentName: studentData.name,
      studentEmail: studentData.email,
      lectureNumber: excuseLectureNum,
      lectureTopic: targetLecture?.topic || `Lecture ${excuseLectureNum}`,
      lectureDate: targetLecture?.date || new Date().toLocaleDateString(),
      reason: excuseReason,
      status: 'Pending',
    });

    setTimeout(() => {
      setExcuseSubmitted(false);
      setShowExcuseModal(false);
      setExcuseReason('');
      setSessionNotice(`Attendance leave request for Lecture #${excuseLectureNum} saved to cloud database and sent to Prof. Rajesh Kothari.`);
      setTimeout(() => setSessionNotice(null), 4000);
    }, 800);
  };

  const handleVotePoll = async (pollId: string, optionId: number) => {
    setVotedPolls(prev => ({ ...prev, [pollId]: optionId }));
    await castLivePollVote(pollId, optionId);
    setSessionNotice('Your response has been counted in real time!');
    setTimeout(() => setSessionNotice(null), 3000);
  };

  // Filter attendance items
  const filteredAttendance = attendanceLog.filter((item) => {
    if (attendanceFilter === 'All') return true;
    return item.status === attendanceFilter;
  });

  // Attendance metrics
  const totalClasses = attendanceLog.length;
  const attendedClasses = attendanceLog.filter((a) => a.status === 'Present' || a.status === 'Late').length;
  const absentClasses = attendanceLog.filter((a) => a.status === 'Absent').length;
  const isAttendanceAtRisk = studentData.attendanceRate < 75;

  // Safe buffer calculation
  // How many more classes can they miss without dropping below 75% of (total + remaining)?
  // Assuming a 30-lecture semester:
  const totalSemesterClasses = 30;
  const maxAllowableAbsences = Math.floor(totalSemesterClasses * 0.25); // e.g. 7
  const absencesRemaining = Math.max(0, maxAllowableAbsences - absentClasses);

  const isAtRisk = studentData.riskScore > 70;

  // Navigation Items with simple, friendly English
  const navItems = [
    { id: 'pulse', label: 'My Learning Pulse', icon: Activity, badge: null },
    { id: 'attendance', label: 'My Attendance Record', icon: CalendarCheck, badge: `${studentData.attendanceRate}%` },
    { id: 'marksheet', label: 'Academic Marksheet', icon: Award, badge: marksheet.finalLetterGrade },
    { id: 'syllabus', label: 'Course Syllabus', icon: BookOpen, badge: 'Roadmap' },
    { id: 'deadlines', label: 'Upcoming Deadlines', icon: Clock, badge: 'Tasks' },
    { id: 'pyq', label: '30M University PYQ Paper', icon: FileText, badge: '30 Marks' },
    { id: 'mcq', label: 'Objective MCQ Drills', icon: CheckSquare, badge: 'Drills' },
    { id: 'visualizer', label: 'Call Stack Visualizer', icon: Cpu, badge: 'Interactive' },
    { id: 'focus_coach', label: 'Vision Focus Coach', icon: Scan, badge: 'Edge CV' },
    { id: 'chatbot', label: 'AI Doubt Solver', icon: Bot, badge: 'AI' },
    { id: 'feedback', label: 'Exit Ticket & Help', icon: MessageSquare, badge: null },
    { id: 'sessions', label: 'Upcoming Support', icon: Calendar, badge: null },
  ];

  // Course modules for syllabus roadmap
  const syllabusModules = [
    {
      id: 'mod-1',
      title: 'Module 1: Asymptotic Analysis & Algorithm Complexity',
      topics: ['Big-O, Omega, and Theta notations', 'Worst-case, average-case analysis', 'Space vs time trade-offs'],
      status: 'Completed',
      mastery: 92,
      lectures: 'Lectures 1 - 2',
    },
    {
      id: 'mod-2',
      title: 'Module 2: Dynamic Arrays & Linked Data Structures',
      topics: ['Amortized array doubling', 'Singly and doubly linked lists', 'Fast-slow pointer cycle detection'],
      status: 'Completed',
      mastery: 88,
      lectures: 'Lectures 3 - 4',
    },
    {
      id: 'mod-3',
      title: 'Module 3: Stacks, Queues & Ring Buffers',
      topics: ['LIFO and FIFO mechanics', 'Balanced parenthesis parsing', 'Circular queue array implementations'],
      status: 'Completed',
      mastery: 84,
      lectures: 'Lectures 5 - 6',
    },
    {
      id: 'mod-4',
      title: 'Module 4: Recursion & Call Stack Memory Frames',
      topics: ['Activation records & stack frame unwinding', 'Divide-and-conquer recurrences', 'Backtracking patterns'],
      status: 'In Progress',
      mastery: 45,
      isFocus: true,
      lectures: 'Lectures 7 - 8',
    },
    {
      id: 'mod-5',
      title: 'Module 5: Binary Trees & Balanced AVL Rotations',
      topics: ['Preorder, inorder, postorder traversals', 'Binary Search Tree invariants', 'LL, RR, LR, RL tree rotations'],
      status: 'In Progress',
      mastery: 62,
      isFocus: true,
      lectures: 'Lectures 9 - 11',
    },
    {
      id: 'mod-6',
      title: 'Module 6: Binary Heaps & Priority Queues',
      topics: ['Min-heap and max-heap array representations', 'Heapify up and down procedures', 'Heap sort analysis'],
      status: 'Upcoming',
      mastery: 0,
      lectures: 'Lectures 12 - 13',
    },
    {
      id: 'mod-7',
      title: 'Module 7: Graph Traversal & Shortest Path Trees',
      topics: ['Adjacency matrix vs adjacency list', 'Breadth-First Search (BFS)', 'Depth-First Search (DFS) & Dijkstra'],
      status: 'Upcoming',
      mastery: 0,
      lectures: 'Lectures 14 - 16',
    },
  ];

  // Upcoming deadlines
  const deadlinesList = [
    {
      id: 'task-1',
      title: 'Lab Assignment 3: Call Stack Simulation in C++',
      category: 'Lab Practical',
      dueDate: 'Oct 04, 2026',
      dueTime: '11:59 PM',
      daysLeft: 'Due Tomorrow',
      weight: '5% of total grade',
      urgent: true,
    },
    {
      id: 'task-2',
      title: 'Diagnostic Quiz 5: Tree Traversals & Node Depth',
      category: 'Diagnostic Quiz',
      dueDate: 'Oct 07, 2026',
      dueTime: '10:00 AM',
      daysLeft: 'In 5 days',
      weight: '4% of total grade',
      urgent: false,
    },
    {
      id: 'task-3',
      title: 'Midterm Project Proposal: Graph Shortest Path Visualizer',
      category: 'Course Project',
      dueDate: 'Oct 14, 2026',
      dueTime: '5:00 PM',
      daysLeft: 'In 12 days',
      weight: '10% of total grade',
      urgent: false,
    },
    {
      id: 'task-4',
      title: 'Weekly Lecture Reflection & Exit Ticket for Module 4',
      category: 'Participation',
      dueDate: 'Oct 03, 2026',
      dueTime: '8:00 PM',
      daysLeft: 'Due Today',
      weight: 'Weekly Attendance Credit',
      urgent: true,
    },
  ];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col lg:flex-row font-sans">
      
      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Mobile Top Header */}
      <div className="lg:hidden flex items-center justify-between p-3.5 bg-[#0A0E1A] border-b border-slate-800 sticky top-0 z-30">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px]">
            <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div>
            <span className="font-bold text-white text-sm">SynapseEdu</span>
            <span className="text-[10px] text-slate-400 block -mt-1">Student Portal</span>
          </div>
        </div>

        {/* Right Side: AI Tutor on the left side of three horizontal lines */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('chatbot')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-indigo-600/30 cursor-pointer border border-indigo-400/40"
            title="Open AI Doubt Tutor"
          >
            <Bot className="w-3.5 h-3.5 text-cyan-200" />
            <span>AI Tutor</span>
          </button>

          {/* Three Horizontal Lines Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Open Menu (Three Horizontal Lines)"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Left-Hand Side Student Navigation Sidebar */}
      <aside 
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 bg-[#0A0E1A] border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-in-out ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Student Brand Header */}
        <div className="p-4 border-b border-slate-800/80">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-indigo-400" />
              </div>
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1">
                Synapse<span className="text-indigo-400">Edu</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-1 font-mono uppercase tracking-wider">
                Student Portal
              </span>
            </div>
          </div>

          <div className="px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">Current Course</span>
            <span className="font-semibold text-white block truncate">{course.code}: {course.title}</span>
            <span className="text-[10px] text-indigo-400 block mt-0.5">Faculty: Prof. Rajesh Kothari</span>
          </div>
        </div>

        {/* Middle: All Navigation Buttons on the Left Hand Side */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 custom-scrollbar">
          <div className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Student Menu
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as StudentTab);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono shrink-0 ${
                    isActive 
                      ? 'bg-indigo-800/60 text-indigo-100 border border-indigo-400/30' 
                      : item.badge.includes('%') && parseInt(item.badge) < 75
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Quick PDF Actions */}
          <div className="pt-3 pb-1.5 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Official Documents
          </div>

          <button
            onClick={async () => {
              try {
                setIsDownloadingMarksheet(true);
                await downloadMarksheetPDF(studentData, course);
                setSessionNotice('Your Official Marksheet PDF has been generated and downloaded!');
                setTimeout(() => setSessionNotice(null), 4000);
              } catch (e) {
                console.error('Error generating marksheet PDF:', e);
              } finally {
                setIsDownloadingMarksheet(false);
              }
            }}
            disabled={isDownloadingMarksheet}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition-colors cursor-pointer mb-1"
          >
            <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span className="truncate">{isDownloadingMarksheet ? 'Building PDF...' : 'Download Marksheet PDF'}</span>
          </button>

          <button
            onClick={async () => {
              try {
                setIsDownloadingPDF(true);
                await downloadWeeklyInsightPDF(studentData, course);
                setSessionNotice('Your Weekly Insight PDF has been generated and downloaded!');
                setTimeout(() => setSessionNotice(null), 4000);
              } catch (e) {
                console.error('Error generating insight PDF:', e);
              } finally {
                setIsDownloadingPDF(false);
              }
            }}
            disabled={isDownloadingPDF}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="truncate">{isDownloadingPDF ? 'Generating...' : 'Download Weekly Report'}</span>
          </button>
        </div>

        {/* Down: Student Profile & Dedicated Log Out Button at the Bottom */}
        <div className="p-3 border-t border-slate-800/80 bg-[#090D17]">
          {/* Student Profile Card (NO PROFILE PIC - Using Initials Badge) */}
          <div className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <AvatarBadge name={studentData.name} size="sm" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block truncate">{studentData.name}</span>
                <span className="text-[10px] text-slate-400 font-mono block truncate">{studentData.email}</span>
              </div>
            </div>
            <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-500/30 uppercase tracking-wide shrink-0">
              Student
            </span>
          </div>

          {/* Switch Account & Log Out Buttons at the bottom */}
          <div className="space-y-1.5">
            <button
              onClick={onSwitchUser}
              className="w-full py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-medium cursor-pointer transition-colors text-center"
            >
              Switch Account
            </button>

            {/* Dedicated Log Out Button at Down/Bottom */}
            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/25 text-xs font-bold transition-all cursor-pointer shadow-sm group"
              title="Log Out of Student Account"
            >
              <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Student Hub Workspace Stage */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Desktop Top Header: AI Tutor kept to right hand side, left side of three horizontal lines */}
        <header className="sticky top-0 z-30 bg-[#080C15]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all hidden lg:block">
          <div className="flex items-center justify-between gap-4">
            
            {/* Active Page Breadcrumb */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                {course.code}
              </span>
              <span className="text-slate-600">/</span>
              <h2 className="text-sm font-bold text-white capitalize">
                {navItems.find(n => n.id === activeTab)?.label || 'Student Learning Hub'}
              </h2>
            </div>

            {/* Right Side: Real-time badge, AI Tutor, & Profile */}
            <div className="flex items-center gap-2.5">
              <RealTimeStatusBadge />

              <button
                onClick={() => setActiveTab('chatbot')}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer border border-indigo-400/40 group shrink-0"
                title="Open AI Doubt Tutor (Left side of three horizontal lines)"
              >
                <Bot className="w-4 h-4 text-cyan-200 group-hover:rotate-12 transition-transform" />
                <span className="font-extrabold tracking-wide">AI Tutor</span>
                <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded font-mono text-cyan-100">
                  Ask AI
                </span>
              </button>

              {/* Student Profile Info */}
              <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
                <AvatarBadge name={studentData.name} size="xs" />
                <div className="text-left hidden xl:block">
                  <span className="text-xs font-bold text-white block max-w-[120px] truncate">{studentData.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono block">Roll #{marksheet.rollNumber}</span>
                </div>
              </div>
            </div>

          </div>
        </header>

        {/* Main Student Hub Workspace */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-6 space-y-6">
        
        {/* Top Notification Toast */}
        {sessionNotice && (
          <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between gap-2 animate-in fade-in shadow-lg">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{sessionNotice}</span>
            </div>
            <button onClick={() => setSessionNotice(null)} className="font-bold hover:text-white">✕</button>
          </div>
        )}

        {/* Real-time In-Class Live Poll Broadcast for Students */}
        {livePolls.length > 0 && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/80 via-[#0E172A] to-slate-900 border border-indigo-500/40 shadow-xl space-y-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                </span>
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-indigo-400" />
                  Live In-Class Pulse Poll Active
                </span>
              </div>
              <span className="text-[10px] font-mono text-indigo-300 bg-indigo-500/15 px-2 py-0.5 rounded border border-indigo-500/30">
                {livePolls[0].totalVotes} Student Responses
              </span>
            </div>

            <p className="text-sm font-semibold text-white">
              "{livePolls[0].question}"
            </p>

            {/* Voting Options */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              {livePolls[0].options?.map((opt) => {
                const isSelected = votedPolls[livePolls[0].id] === opt.id;
                const pct = livePolls[0].totalVotes > 0 ? Math.round((opt.votes / livePolls[0].totalVotes) * 100) : 0;
                return (
                  <button
                    key={opt.id}
                    onClick={() => handleVotePoll(livePolls[0].id, opt.id)}
                    className={`p-3 rounded-xl text-left border transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-indigo-600/30 border-indigo-400 text-white shadow-md'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                    }`}
                  >
                    <div 
                      className="absolute inset-0 bg-indigo-500/15 pointer-events-none transition-all duration-500" 
                      style={{ width: `${pct}%` }} 
                    />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="text-xs font-medium">{opt.text}</span>
                      <span className="text-xs font-mono font-bold text-indigo-300 ml-2">{pct}%</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 1: ATTENDANCE RECORD (NEW REQUESTED FEATURE)                         */}
        {/* ========================================================================= */}
        {activeTab === 'attendance' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Attendance Overview Card */}
            <div className="bg-[#0E1526] p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <CalendarCheck className="w-5 h-5 text-indigo-400" />
                  <h1 className="text-xl font-bold text-white tracking-tight">
                    My Attendance Record & Lecture Logs
                  </h1>
                </div>
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                  Review your confirmed lecture attendance, excused leaves, and mandatory university eligibility criteria (75% minimum required for end-semester exams).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  onClick={() => setShowExcuseModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Request Leave / Excuse</span>
                </button>

                <button
                  onClick={() => {
                    const csvContent = [
                      ['Lecture #', 'Date', 'Topic', 'Status', 'Attention Score'].join(','),
                      ...attendanceLog.map(a => [a.lectureNumber, `"${a.date}"`, `"${a.topic}"`, a.status, `${a.attentionScore}%`].join(','))
                    ].join('\n');
                    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.setAttribute('href', url);
                    link.setAttribute('download', `${studentData.name}_Attendance_Record.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    setSessionNotice('Attendance record CSV downloaded successfully.');
                    setTimeout(() => setSessionNotice(null), 3500);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Log (.CSV)</span>
                </button>
              </div>
            </div>

            {/* 4 Attendance Metric Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#0E1526] border border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Overall Attendance
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className={`text-3xl font-extrabold tabular-nums ${
                    studentData.attendanceRate >= 75 ? 'text-emerald-400' : 'text-rose-400'
                  }`}>
                    {studentData.attendanceRate}%
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ 100%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2.5 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full ${studentData.attendanceRate >= 75 ? 'bg-emerald-400' : 'bg-rose-500'}`}
                    style={{ width: `${studentData.attendanceRate}%` }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0E1526] border border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Attended Lectures
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-3xl font-extrabold text-white tabular-nums">
                    {attendedClasses}
                  </span>
                  <span className="text-xs text-slate-400">of {totalClasses} classes</span>
                </div>
                <p className="text-[11px] text-emerald-400 mt-2 font-medium">
                  {Math.round((attendedClasses / totalClasses) * 100)}% active attendance
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0E1526] border border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Missed / Unexcused
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className={`text-3xl font-extrabold tabular-nums ${
                    absentClasses > 2 ? 'text-rose-400' : 'text-amber-400'
                  }`}>
                    {absentClasses}
                  </span>
                  <span className="text-xs text-slate-400">lectures missed</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-2">
                  Lecture recordings available
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#0E1526] border border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Exam Safe Buffer
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className={`text-3xl font-extrabold tabular-nums ${
                    absencesRemaining <= 1 ? 'text-rose-400' : 'text-indigo-400'
                  }`}>
                    {absencesRemaining}
                  </span>
                  <span className="text-xs text-slate-400">safe skips remaining</span>
                </div>
                <p className={`text-[11px] mt-2 font-medium ${
                  isAttendanceAtRisk ? 'text-rose-400' : 'text-slate-400'
                }`}>
                  {isAttendanceAtRisk ? 'Action needed: At risk of debarment' : 'Currently safe for finals'}
                </p>
              </div>
            </div>

            {/* Attendance Alert Notice if at risk */}
            {isAttendanceAtRisk && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-rose-300 uppercase tracking-wider">
                    Attention Required: University Attendance Threshold Warning
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Your attendance is currently at <strong>{studentData.attendanceRate}%</strong>, which is below the mandatory <strong>75%</strong> requirement. You need to attend the next <strong>3 consecutive lectures</strong> without absence to restore your academic eligibility.
                  </p>
                </div>
              </div>
            )}

            {/* Date-by-Date Attendance Log Table */}
            <div className="bg-[#0E1526] rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
              <div className="p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">Lecture-by-Lecture Attendance Log</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Recorded live during each classroom session</p>
                </div>

                {/* Filter buttons */}
                <div className="flex items-center gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800 overflow-x-auto">
                  {(['All', 'Present', 'Absent', 'Late', 'Excused'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setAttendanceFilter(filter)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        attendanceFilter === filter
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Lecture #</th>
                      <th className="py-3 px-4">Date & Time</th>
                      <th className="py-3 px-4">Topic Covered</th>
                      <th className="py-3 px-4">Attendance Status</th>
                      <th className="py-3 px-4">Attention Index</th>
                      <th className="py-3 px-4">Remarks & Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredAttendance.map((rec) => (
                      <tr key={rec.lectureNumber} className="hover:bg-slate-850/60 transition-colors">
                        <td className="py-3 px-4 font-bold text-white">Lecture {rec.lectureNumber}</td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-slate-200 block">{rec.date}</span>
                          <span className="text-[10px] text-slate-400">{rec.time}</span>
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <span className="font-medium text-slate-200 block truncate">{rec.topic}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${
                            rec.status === 'Present'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : rec.status === 'Absent'
                              ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                              : rec.status === 'Late'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              rec.status === 'Present' ? 'bg-emerald-400' :
                              rec.status === 'Absent' ? 'bg-rose-400' :
                              rec.status === 'Late' ? 'bg-amber-400' : 'bg-cyan-400'
                            }`} />
                            {rec.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {rec.attentionScore > 0 ? (
                            <span className="font-mono font-bold text-slate-200 tabular-nums">
                              {rec.attentionScore}%
                            </span>
                          ) : (
                            <span className="text-slate-500 font-mono">-</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-400 text-[11px]">
                          {rec.notes}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ACADEMIC MARKSHEET & GRADES (NEW REQUESTED FEATURE)               */}
        {/* ========================================================================= */}
        {activeTab === 'marksheet' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Marksheet Header Bar */}
            <div className="bg-[#0E1526] p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Award className="w-5 h-5 text-indigo-400" />
                  <h1 className="text-xl font-bold text-white tracking-tight">
                    Official Academic Marksheet & Grade Statement
                  </h1>
                </div>
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                  Provisional statement of weighted scores, coursework assessment breakdown, and overall grade point average (GPA) for Semester III.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  onClick={async () => {
                    try {
                      setIsDownloadingMarksheet(true);
                      await downloadMarksheetPDF(studentData, course);
                      setSessionNotice('Official Marksheet PDF downloaded successfully.');
                      setTimeout(() => setSessionNotice(null), 4000);
                    } catch (err) {
                      console.error('Error downloading marksheet:', err);
                    } finally {
                      setIsDownloadingMarksheet(false);
                    }
                  }}
                  disabled={isDownloadingMarksheet}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isDownloadingMarksheet ? 'Building PDF...' : 'Download Official PDF'}</span>
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>

            {/* Official Report Card Preview Container */}
            <div className="bg-[#0A0E1A] p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-6 shadow-2xl">
              
              {/* Marksheet Top Header */}
              <div className="border-b border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <AvatarBadge name={marksheet.studentName} size="xl" />
                  <div>
                    <h2 className="text-lg font-extrabold text-white">{marksheet.studentName}</h2>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">
                      Roll Number: <strong className="text-slate-200">{marksheet.rollNumber}</strong> • {marksheet.department}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Course: <strong className="text-indigo-300">{marksheet.courseCode} - {marksheet.courseTitle}</strong>
                    </p>
                  </div>
                </div>

                <div className="text-right sm:border-l sm:border-slate-800 sm:pl-6">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">
                    Cumulative Letter Grade
                  </span>
                  <div className="flex items-center justify-end gap-2 mt-1">
                    <span className="text-3xl font-extrabold text-indigo-400">
                      {marksheet.finalLetterGrade}
                    </span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      GPA {marksheet.gpa} / 10.0
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 block mt-1 font-mono">
                    Class Rank: #{marksheet.classRank} of {marksheet.totalStudents} students
                  </span>
                </div>
              </div>

              {/* Assessment Breakdown Table */}
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                  Coursework Assessment Breakdown
                </h3>

                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-900 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                      <tr>
                        <th className="py-3 px-4">Assessment Item</th>
                        <th className="py-3 px-3 text-center">Weight</th>
                        <th className="py-3 px-3 text-center">Max Marks</th>
                        <th className="py-3 px-3 text-center">Marks Scored</th>
                        <th className="py-3 px-3 text-center">Class Average</th>
                        <th className="py-3 px-3 text-center">Grade</th>
                        <th className="py-3 px-4">Instructor Feedback</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70 text-slate-300">
                      {marksheet.assessments.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-850/50">
                          <td className="py-3.5 px-4 font-semibold text-white">
                            {a.name}
                            <span className="text-[10px] text-slate-400 block font-normal mt-0.5">
                              {a.category}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono font-medium text-slate-300">
                            {a.weight}%
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono text-slate-400">
                            {a.maxMarks}
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono font-bold text-white">
                            <span className={a.obtainedMarks < 65 ? 'text-amber-400' : 'text-emerald-400'}>
                              {a.obtainedMarks}
                            </span>
                          </td>
                          <td className="py-3.5 px-3 text-center font-mono text-slate-400">
                            {a.classAverage}%
                          </td>
                          <td className="py-3.5 px-3 text-center">
                            <span className="px-2 py-0.5 rounded font-bold text-indigo-300 bg-indigo-500/20 border border-indigo-500/30">
                              {a.letterGrade}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-slate-400 text-[11px] max-w-xs">
                            {a.feedback}
                          </td>
                        </tr>
                      ))}

                      {/* Cumulative Total Row */}
                      <tr className="bg-slate-900/90 font-bold border-t border-slate-700">
                        <td className="py-3 px-4 text-white">Cumulative Weighted Total</td>
                        <td className="py-3 px-3 text-center font-mono text-indigo-400">100%</td>
                        <td className="py-3 px-3 text-center font-mono text-slate-300">{marksheet.totalMaxMarks}</td>
                        <td className="py-3 px-3 text-center font-mono text-emerald-400 text-sm">
                          {marksheet.totalObtainedMarks}
                        </td>
                        <td className="py-3 px-3 text-center font-mono text-slate-400">75%</td>
                        <td className="py-3 px-3 text-center">
                          <span className="px-2.5 py-1 rounded bg-indigo-600 text-white font-extrabold">
                            {marksheet.finalLetterGrade}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-300 text-[11px]">
                          Cumulative Percentage: {marksheet.cumulativePercentage}%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Remarks & Academic Standing Block */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Faculty Pedagogical Remarks
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    Lead Faculty: {marksheet.instructorName}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed italic">
                  "{marksheet.facultyRemarks}"
                </p>
              </div>

              {/* What-If Final Exam Grade Simulator */}
              <div className="p-5 rounded-xl bg-gradient-to-r from-indigo-950/40 via-slate-900 to-indigo-950/20 border border-indigo-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calculator className="w-4 h-4 text-indigo-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Interactive Final Exam Target Calculator
                    </h4>
                  </div>
                  <span className="text-[11px] text-indigo-300 font-medium">
                    Adjust slider to see your target grade
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300">Hypothetical Final Exam Score:</span>
                      <strong className="text-indigo-400 font-mono text-sm">{simulatedExamScore}%</strong>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={100}
                      value={simulatedExamScore}
                      onChange={(e) => setSimulatedExamScore(parseInt(e.target.value))}
                      className="w-full accent-indigo-500 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center shrink-0 min-w-[140px]">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase">Estimated Final Grade</span>
                    <span className="text-xl font-black text-emerald-400 block mt-0.5">
                      {simulatedExamScore >= 85 ? 'Grade A' : simulatedExamScore >= 75 ? 'Grade B+' : simulatedExamScore >= 65 ? 'Grade B' : 'Grade C+'}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-mono">
                      GPA: {(simulatedExamScore >= 85 ? 9.2 : simulatedExamScore >= 75 ? 8.1 : 7.2).toFixed(1)} / 10
                    </span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: COURSE SYLLABUS & ROADMAP (EXTRA REQUESTED FEATURE)               */}
        {/* ========================================================================= */}
        {activeTab === 'syllabus' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="bg-[#0E1526] p-6 rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen className="w-5 h-5 text-indigo-400" />
                  <h1 className="text-xl font-bold text-white tracking-tight">
                    Course Syllabus & Topic Learning Roadmap
                  </h1>
                </div>
                <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
                  Track your understanding of each course module, mark topics as revised, and access targeted practice questions for tricky concepts.
                </p>
              </div>

              <button
                onClick={() => setActiveTab('practice')}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all shrink-0"
              >
                <BrainCircuit className="w-4 h-4 text-indigo-200" />
                <span>Practice Weak Topics</span>
              </button>
            </div>

            {/* Syllabus Modules List */}
            <div className="space-y-3">
              {syllabusModules.map((mod) => {
                const isRevised = revisedModules[mod.id] || false;
                return (
                  <div
                    key={mod.id}
                    className={`p-5 rounded-2xl bg-[#0E1526] border transition-all ${
                      mod.isFocus 
                        ? 'border-rose-500/40 shadow-lg shadow-rose-950/20' 
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            mod.status === 'Completed'
                              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              : mod.status === 'In Progress'
                              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {mod.status}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">{mod.lectures}</span>
                          {mod.isFocus && (
                            <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[10px] font-bold uppercase">
                              Needs Review
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-bold text-white">{mod.title}</h3>
                      </div>

                      {/* Checkbox button */}
                      <button
                        onClick={() => setRevisedModules(prev => ({ ...prev, [mod.id]: !isRevised }))}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-all ${
                          isRevised
                            ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-700'
                        }`}
                      >
                        <CheckSquare className={`w-3.5 h-3.5 ${isRevised ? 'text-emerald-400' : 'text-slate-500'}`} />
                        <span>{isRevised ? 'Marked as Revised' : 'Mark as Revised'}</span>
                      </button>
                    </div>

                    {/* Subtopics bullet chips */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
                      {mod.topics.map((t, idx) => (
                        <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-900/90 text-slate-300 text-[11px] border border-slate-800">
                          • {t}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: UPCOMING DEADLINES & TASKS (EXTRA REQUESTED FEATURE)               */}
        {/* ========================================================================= */}
        {activeTab === 'deadlines' && (
          <div className="animate-in fade-in duration-150">
            <AcademicDeadlinesManager
              currentUser={currentUser}
              onNavigateTab={(tab) => setActiveTab(tab as any)}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: MY LEARNING PULSE (HOME DASHBOARD)                                 */}
        {/* ========================================================================= */}
        {activeTab === 'pulse' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            {/* Welcome Banner */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900/90 via-[#0E1726]/90 to-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-indigo-400 font-mono tracking-wider uppercase">
                    Student Dashboard
                  </span>
                  <span className="text-slate-600">·</span>
                  <span className="text-xs text-slate-400 font-medium">
                    {course.code}: {course.title}
                  </span>
                </div>
                <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
                  Welcome back, {studentData.name}!
                </h1>
                <p className="text-xs text-slate-400 mt-1 max-w-xl">
                  Track your attendance, view your official marksheet, practice challenging topics, and download your weekly progress insights.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Current Projected Exam</span>
                  <span className={`text-2xl font-extrabold tabular-nums ${
                    studentData.predictedExamScore < 65 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {studentData.predictedExamScore}%
                  </span>
                </div>

                <button
                  onClick={() => setActiveTab('marksheet')}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-indigo-600/30"
                >
                  <Award className="w-4 h-4 text-indigo-200" />
                  <span>View Marksheet</span>
                </button>
              </div>
            </div>

            {/* At-Risk Warning Banner if student has high risk */}
            {isAtRisk && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-rose-500/20 text-rose-300 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-rose-200 uppercase tracking-wider">
                      Targeted Learning Support Recommended
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Your diagnostic scores on <strong className="text-white">Recursion & Call Stack Activation Records</strong> are flagged. Prof. Rajesh Kothari has scheduled an open review session this Thursday at 4:00 PM.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('sessions')}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold whitespace-nowrap cursor-pointer transition-colors shadow-md shadow-rose-950/40"
                >
                  View Session Details
                </button>
              </div>
            )}

            {/* Student 4 Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div 
                onClick={() => setActiveTab('attendance')}
                className="p-4 rounded-xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <p className="text-2xl font-extrabold text-white mt-1.5 tabular-nums">
                  {studentData.attendanceRate}%
                </p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full ${studentData.attendanceRate < 75 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                    style={{ width: `${studentData.attendanceRate}%` }}
                  />
                </div>
              </div>

              <div 
                onClick={() => setActiveTab('marksheet')}
                className="p-4 rounded-xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Diagnostic Quizzes</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <p className="text-2xl font-extrabold text-white mt-1.5 tabular-nums">
                  {studentData.avgQuizScore}%
                </p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className={`h-1.5 rounded-full ${studentData.avgQuizScore < 60 ? 'bg-amber-500' : 'bg-indigo-500'}`}
                    style={{ width: `${studentData.avgQuizScore}%` }}
                  />
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#0E1526] border border-slate-800">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">In-Class Attention</span>
                <p className="text-2xl font-extrabold text-white mt-1.5 tabular-nums">
                  {studentData.attentionIndex}%
                </p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className="h-1.5 rounded-full bg-cyan-400"
                    style={{ width: `${studentData.attentionIndex}%` }}
                  />
                </div>
              </div>

              <div 
                onClick={() => setActiveTab('marksheet')}
                className="p-4 rounded-xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/40 cursor-pointer transition-all group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Projected Final Exam</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <p className="text-2xl font-extrabold text-emerald-400 mt-1.5 tabular-nums">
                  {studentData.predictedExamScore}%
                </p>
                <div className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden">
                  <div 
                    className="h-1.5 rounded-full bg-emerald-400"
                    style={{ width: `${studentData.predictedExamScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                onClick={() => setActiveTab('attendance')}
                className="p-4 rounded-2xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/50 text-left transition-all cursor-pointer group"
              >
                <CalendarCheck className="w-5 h-5 text-indigo-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white group-hover:text-indigo-300">View Detailed Attendance</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Check missed lectures and request excused leaves</p>
              </button>

              <button
                onClick={() => setActiveTab('marksheet')}
                className="p-4 rounded-2xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/50 text-left transition-all cursor-pointer group"
              >
                <Award className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white group-hover:text-emerald-300">Check My Marksheet</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Review scores, GPA and download official report slip</p>
              </button>

              <button
                onClick={() => setActiveTab('syllabus')}
                className="p-4 rounded-2xl bg-[#0E1526] border border-slate-800 hover:border-indigo-500/50 text-left transition-all cursor-pointer group"
              >
                <BookOpen className="w-5 h-5 text-cyan-400 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="text-xs font-bold text-white group-hover:text-cyan-300">Syllabus & Milestones</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">Mark completed concepts and prepare for exams</p>
              </button>
            </div>

            {/* Quiz Performance Timeline */}
            <div className="p-6 rounded-2xl bg-[#0E1526] border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-400" />
                Diagnostic Concept Check History
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                {studentData.recentQuizzes.map((quiz, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
                    <span className="text-xs text-slate-400 block font-medium truncate">{quiz.quiz}</span>
                    <span className={`text-xl font-extrabold tabular-nums block my-1 ${
                      quiz.score < 60 ? 'text-rose-400' : quiz.score < 75 ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {quiz.score}%
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">{quiz.date}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: AI DOUBT SOLVER CHATBOT                                           */}
        {/* ========================================================================= */}
        {activeTab === 'chatbot' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <StudentDoubtChatbot 
              currentUser={currentUser}
              activeTopic="Recursion & Call Stack Activation Records"
              availableTopics={course.topics.map(t => t.name)}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7a: 30-MARKS UNIVERSITY PREVIOUS YEAR QUESTION (PYQ) PAPER           */}
        {/* ========================================================================= */}
        {(activeTab === 'pyq' || activeTab === 'practice') && (
          <div className="animate-in fade-in duration-150">
            <PYQPaperView 
              currentUser={currentUser}
              onAskAiDoubt={() => setActiveTab('chatbot')}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7b: INTERACTIVE OBJECTIVE MCQ DRILLS BANK                            */}
        {/* ========================================================================= */}
        {activeTab === 'mcq' && (
          <div className="animate-in fade-in duration-150">
            <PracticeQuestionsSection 
              currentUser={currentUser}
              initialViewMode="mcq_drills"
              onAskAiDoubt={() => setActiveTab('chatbot')}
            />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7b: INTERACTIVE CALL STACK MEMORY VISUALIZER                         */}
        {/* ========================================================================= */}
        {activeTab === 'visualizer' && (
          <div className="animate-in fade-in duration-150">
            <AlgorithmVisualizer />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 7c: VISION FOCUS COACH & DROWSINESS GUARD                             */}
        {/* ========================================================================= */}
        {activeTab === 'focus_coach' && (
          <div className="animate-in fade-in duration-150">
            <StudentFocusCoach student={studentData} />
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 8: EXIT TICKET & FEEDBACK FORM                                       */}
        {/* ========================================================================= */}
        {activeTab === 'feedback' && (
          <div className="p-6 rounded-2xl bg-[#0E1526] border border-slate-800 space-y-5 animate-in fade-in duration-150">
            <div>
              <div className="flex items-center gap-2">
                <Send className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">
                  Lecture Exit Ticket & Instructor Feedback
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Your reflections are shared directly with Prof. Rajesh Kothari to help design the next lecture.
              </p>
            </div>

            {feedbackSubmitted && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>
                  Thank you! Your feedback was received and included in the class sentiment report.
                </span>
              </div>
            )}

            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  How are you feeling about this week's topics (Recursion & Binary Trees)?
                </label>
                <textarea
                  rows={4}
                  value={exitTicketText}
                  onChange={(e) => setExitTicketText(e.target.value)}
                  placeholder="e.g. Tracing double recursion on tree nodes felt challenging today, especially tracking which return value bubbles up..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  Shared confidentially with faculty
                </span>

                <button
                  type="submit"
                  disabled={!exitTicketText.trim()}
                  className="px-4 py-2 rounded-xl btn-primary disabled:opacity-50 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Exit Ticket</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 9: UPCOMING SUPPORT SESSIONS                                         */}
        {/* ========================================================================= */}
        {activeTab === 'sessions' && (
          <div className="p-6 rounded-2xl bg-[#0E1526] border border-slate-800 space-y-4 animate-in fade-in duration-150">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <h2 className="text-base font-bold text-white">
                  Scheduled Learning Interventions & Tutorial Slots
                </h2>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Sessions organized for Section B students based on AI comprehension analytics.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 text-[10px] font-bold uppercase">
                      Cohort Walkthrough
                    </span>
                    <span className="text-xs text-slate-400 font-mono">This Thursday · 4:00 PM</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">
                    Live Call Stack Memory Tracing & Tree Recursion
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Led by Prof. Rajesh Kothari · Lecture Hall 2 & Online
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setSessionNotice("Calendar invite synced to your student Google calendar!");
                    setTimeout(() => setSessionNotice(null), 3500);
                  }}
                  className="px-3.5 py-1.5 rounded-xl btn-primary text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Sync to Calendar
                </button>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold uppercase">
                      1:1 TA Office Hours
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Fridays · 10:00 AM - 12:00 PM</span>
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">
                    Debugging Recursion & Pointer Segfaults
                  </h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Head TA Rohan Singhal · CSE Tutorial Room 104
                  </p>
                </div>
                <button 
                  onClick={() => {
                    setSessionNotice("1:1 TA slot reserved with Rohan Singhal! Reminder scheduled.");
                    setTimeout(() => setSessionNotice(null), 3500);
                  }}
                  className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Book 15-Min Slot
                </button>
              </div>
            </div>
          </div>
        )}

      </main>
      </div>

      {/* Leave / Absence Excuse Modal */}
      {showExcuseModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0E1526] border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-indigo-400" />
                Request Attendance Correction / Leave
              </h3>
              <button onClick={() => setShowExcuseModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Submit proof or reason for your missed lecture. Upon review by Prof. Rajesh Kothari, your attendance will be updated to "Excused".
            </p>

            {excuseSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Request submitted! The instructor will review your leave.</span>
              </div>
            ) : (
              <form onSubmit={handleExcuseSubmit} className="space-y-3.5">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Select Missed Lecture
                  </label>
                  <select
                    value={excuseLectureNum}
                    onChange={(e) => setExcuseLectureNum(parseInt(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    {attendanceLog.map((a) => (
                      <option key={a.lectureNumber} value={a.lectureNumber}>
                        Lecture {a.lectureNumber}: {a.topic} ({a.date})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">
                    Reason for Absence (Medical / Authorized Leave)
                  </label>
                  <textarea
                    rows={3}
                    value={excuseReason}
                    onChange={(e) => setExcuseReason(e.target.value)}
                    placeholder="e.g. Attended official Inter-IIT coding hackathon with pre-approval letter from Dean."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    required
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowExcuseModal(false)}
                    className="px-3 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl btn-primary text-xs font-bold cursor-pointer"
                  >
                    Submit Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
