import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  Send, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Copy, 
  Download, 
  Radio, 
  Users, 
  ArrowRight,
  BookOpen
} from 'lucide-react';
import { Student, CourseData } from '../data/mockData';

// -------------------------------------------------------------
// 1. Schedule Revision Session Modal
// -------------------------------------------------------------
interface ScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTopic?: string;
  onScheduled: (details: { topic: string; date: string; time: string }) => void;
}

export const ScheduleRevisionModal: React.FC<ScheduleModalProps> = ({
  isOpen,
  onClose,
  defaultTopic = 'Recursion & Call Stack Activation Records',
  onScheduled,
}) => {
  const [topic, setTopic] = useState(defaultTopic);
  const [date, setDate] = useState('2026-10-04');
  const [time, setTime] = useState('16:00');
  const [format, setFormat] = useState<'hybrid' | 'in-person' | 'virtual'>('hybrid');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      onScheduled({ topic, date, time });
      setIsSuccess(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Revision Session Scheduled!</h3>
            <p className="text-xs text-slate-300">
              Invitations pushed to academic calendar and notification sent to 14 flagged students.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Schedule Targeted Revision Session</h3>
            </div>
            <p className="text-xs text-slate-400">
              Set up a focused remediation review. AI has identified 14 students needing immediate support on this topic.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Topic</label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Recursion & Call Stack Activation Records">Recursion & Call Stack Activation Records (High Severity · 14 students)</option>
                  <option value="Dynamic Programming (Memoization)">Dynamic Programming (Memoization vs Tabulation)</option>
                  <option value="Pointer Arithmetic & Heap Deallocation">Pointer Arithmetic & Heap Deallocation</option>
                  <option value="AVL Tree Self-Balancing Rotations">AVL Tree Self-Balancing Rotations</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Time</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Session Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['hybrid', 'in-person', 'virtual'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`py-1.5 text-xs font-medium capitalize rounded-xl border cursor-pointer transition-colors ${
                        format === fmt 
                          ? 'bg-indigo-600 text-white border-indigo-500' 
                          : 'bg-slate-900 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Auto-Agenda Preview */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-300 space-y-1.5">
                <span className="font-bold text-indigo-400 flex items-center gap-1 text-[11px] uppercase tracking-wider">
                  <Sparkles className="w-3 h-3" /> Auto-Generated 25-Min Agenda
                </span>
                <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-0.5">
                  <li>0-07m: Visualizing activation records & the stack pointer in memory</li>
                  <li>07-16m: Tracing tree recursion: base case returns vs unwinding state</li>
                  <li>16-25m: Interactive live pair-debugging of a recursive helper function</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                Confirm & Notify Cohort
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};


// -------------------------------------------------------------
// 2. Draft Personalized Student Outreach Modal
// -------------------------------------------------------------
interface OutreachModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  onSent: (studentName: string) => void;
}

export const OutreachEmailModal: React.FC<OutreachModalProps> = ({
  isOpen,
  onClose,
  student,
  onSent,
}) => {
  const [subject, setSubject] = useState(
    student ? `CS 201 Check-in & Tailored Support for ${student.name.split(' ')[0]}` : 'CS 201 Student Check-in'
  );
  const [body, setBody] = useState(
    student
      ? `Dear ${student.name.split(' ')[0]},\n\nI noticed from our recent diagnostic quizzes and lab exit reflections that the transition to recursion activation records and stack memory has been challenging. Please do not worry—this is traditionally the steepest learning curve in Data Structures, and you are fully capable of mastering it!\n\nI would like to invite you for a 15-minute 1:1 check-in this week to step through tricky concepts or connect you with our teaching assistants. Here are a couple of open slots:\n• Thursday 2:30 PM - 3:00 PM\n• Friday 10:00 AM - 10:30 AM\n\nLet me know what works best for your schedule, or reply to prof.rajeshkothari@gmail.com.\n\nWarm regards,\nProf. Rajesh Kothari\nDepartment of Computer Science & Engineering`
      : ''
  );
  const [isSent, setIsSent] = useState(false);

  if (!isOpen || !student) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSent(true);
    setTimeout(() => {
      onSent(student.name);
      setIsSent(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {isSent ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Outreach Dispatched!</h3>
            <p className="text-xs text-slate-300">
              Personalized guidance email and LMS message delivered to {student.name} ({student.email}).
            </p>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4 text-indigo-400" />
              <h3 className="text-base font-bold text-white">Draft Personalized Student Outreach</h3>
            </div>
            <p className="text-xs text-slate-400">
              AI pre-drafted message with empathetic tone, referencing recent diagnostic signals and offering low-friction meeting slots.
            </p>

            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">To</label>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
                  <span className="font-bold text-white">{student.name}</span>
                  <span className="text-slate-400 font-mono">({student.email})</span>
                  <span className="ml-auto text-[10px] text-rose-400 font-bold">{student.riskScore}% Risk</span>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Message Body</label>
                <textarea
                  rows={8}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white font-sans leading-relaxed focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                Includes direct calendar booking link
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-medium cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Outreach Message
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};


// -------------------------------------------------------------
// 3. Generate Targeted Practice Pack Modal
// -------------------------------------------------------------
interface PracticePackModalProps {
  isOpen: boolean;
  onClose: () => void;
  topicName?: string;
}

export const PracticePackModal: React.FC<PracticePackModalProps> = ({
  isOpen,
  onClose,
  topicName = 'Recursion & Call Stack Activation Records',
}) => {
  const [deployed, setDeployed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDeploy = () => {
    setDeployed(true);
    setTimeout(() => {
      setDeployed(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">AI-Synthesized Targeted Diagnostic Practice Pack</h3>
        </div>
        <p className="text-xs text-slate-400">
          Targeted to alleviate specific misconceptions detected in Quiz 5 on {topicName}.
        </p>

        {deployed ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Practice Pack Published to LMS!</h3>
            <p className="text-xs text-slate-300">
              Module available under Academic Portal "Supplemental Diagnostics" with automated test runner assertions.
            </p>
          </div>
        ) : (
          <div className="space-y-4 pt-4">
            
            {/* Question 1 */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-indigo-400">Problem 1: Base Case Identification & Stack Unwinding</span>
                <span className="text-[10px] text-emerald-400 font-mono">Formative · 5 mins</span>
              </div>
              <p className="text-xs text-slate-300">
                Consider the function <code className="text-indigo-300 font-mono">int mystery(int n)</code> below. If invoked with <code className="text-indigo-300 font-mono">mystery(4)</code>, draw the activation record call stack at its deepest point right before the first return statement executes.
              </p>
              <pre className="p-2.5 rounded-lg bg-slate-950 font-mono text-[11px] text-slate-300 overflow-x-auto border border-slate-800">
{`int mystery(int n) {
    if (n <= 1) return 1;
    return n * mystery(n - 1) + 2;
}`}
              </pre>
              <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <strong className="text-amber-400">AI Diagnostic Focus:</strong> Addresses Aarav Sharma & Ananya Iyer's flagged confusion regarding return value arithmetic propagation.
              </div>
            </div>

            {/* Question 2 */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-indigo-400">Problem 2: Tree Recursion Branch Pruning</span>
                <span className="text-[10px] text-emerald-400 font-mono">Applied · 10 mins</span>
              </div>
              <p className="text-xs text-slate-300">
                Identify the bug causing an infinite stack overflow in the subset sum solver helper when negative integer weights are encountered.
              </p>
              <div className="text-[11px] text-slate-400 bg-slate-950/60 p-2 rounded-lg border border-slate-800/60">
                <strong className="text-amber-400">AI Diagnostic Focus:</strong> Targets boundary conditions where students omit decrementing the index parameter.
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copied ? 'Copied to Clipboard!' : 'Copy Markdown'}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-medium cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDeploy}
                  className="px-4 py-1.5 rounded-xl btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Publish to Academic LMS
                </button>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};


// -------------------------------------------------------------
// 4. Live Pulse Poll Modal (Simulated in-class 60s activity)
// -------------------------------------------------------------
interface PulsePollModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PulsePollModal: React.FC<PulsePollModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [votes, setVotes] = useState({ A: 19, B: 6, C: 9, D: 2 });
  const [timer, setTimer] = useState(48);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Radio className="w-5 h-5 text-indigo-400 animate-pulse" />
          <h3 className="text-base font-bold text-white">Live In-Lecture 60-Sec Pulse Poll</h3>
          <span className="ml-auto text-xs font-mono font-bold text-amber-400 tabular-nums">
            {timer}s remaining
          </span>
        </div>
        <p className="text-xs text-slate-400">
          Currently broadcasting to 36 active student devices in Section B.
        </p>

        <div className="mt-4 p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
          <p className="text-xs font-bold text-white">
            "When unwinding a recursive tree search, what is the value stored in the parent activation record?"
          </p>

          <div className="space-y-2">
            {[
              { key: 'A', text: 'The return value of the executed child branch', count: votes.A, pct: 52 },
              { key: 'B', text: 'A copy of the global heap reference', count: votes.B, pct: 17 },
              { key: 'C', text: 'Unchanged local variable state before the invocation', count: votes.C, pct: 25 },
              { key: 'D', text: 'A null pointer until all sibling branches finish', count: votes.D, pct: 6 },
            ].map((opt) => (
              <div key={opt.key} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-200">
                    <strong className="text-indigo-400 mr-1.5">{opt.key}.</strong> {opt.text}
                  </span>
                  <span className="font-mono text-slate-400 tabular-nums">{opt.count} ({opt.pct}%)</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${opt.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
            <span>Responses: <strong className="text-white">36/38</strong> (94.7% participation)</span>
            <span className="text-emerald-400 font-semibold">High Active Engagement</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
          >
            Conclude Poll & Display to Class
          </button>
        </div>
      </div>
    </div>
  );
};


// -------------------------------------------------------------
// 5. Export Executive Report Modal
// -------------------------------------------------------------
interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: CourseData;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({
  isOpen,
  onClose,
  course,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const reportText = `SYNAPSE EDU · CLASSROOM ENGAGEMENT & LEARNING ANALYTICS EXECUTIVE BRIEF
Course: ${course.code} - ${course.title} (${course.term})
Faculty Lead: Prof. Rajesh Ramakrishnan
Generated: October 1, 2026

1. COHORT SUMMARY:
- Average Class Engagement: ${course.metrics.avgEngagement}% (+${course.metrics.engagementDelta}% vs previous week)
- Enrolled Cohort: ${course.enrolledCount} students (${course.activeToday} active today)
- Average Attendance Rate: ${course.metrics.avgAttendance}%
- Diagnostic Quiz Mastery: ${course.metrics.diagnosticMastery}%
- Predicted Cohort Exam Average: ${course.metrics.predictedClassScore}% (Target: ${course.metrics.targetScore}%)

2. AT-RISK COHORT IDENTIFIED (Score > 70%):
- Count: ${course.metrics.atRiskCount} students (10.5% of class)
- High-Risk Students: Aarav Sharma (88%), Ananya Iyer (79%), Rohan Verma (74%), Priya Patel (71%)
- Primary Root Causes: Consecutive missed lab sessions, Quiz 5 recursion drop (<45%), negative exit ticket sentiment.

3. TOPIC DIFFICULTY DETECTION:
- Primary Bottleneck: "Recursion & Call Stack Activation Records" (Difficulty 86/100, 14 students flagged, class quiz avg 57.2%)
- Secondary Bottleneck: "Dynamic Programming Memoization" (Difficulty 79/100, 11 students flagged)

4. AI-RECOMMENDED IMMEDIATE INTERVENTIONS:
1. Conduct 25-minute live Call Stack visual trace walkthrough before Midterm 1.
2. Initiate 1:1 check-in meetings with 4 flagged at-risk students.
3. Deploy targeted 2-problem diagnostic practice pack on recursive base cases.
`;

  const handleCopy = () => {
    navigator.clipboard.writeText(reportText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <FileText className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Class Engagement & Learning Analytics Report</h3>
        </div>
        <p className="text-xs text-slate-400">
          Executive summary formatted for faculty reviews, syllabus adjustments, or dean updates.
        </p>

        <div className="mt-4">
          <pre className="p-4 rounded-xl bg-slate-950 font-mono text-[11px] text-slate-300 leading-relaxed overflow-x-auto border border-slate-800 max-h-96">
            {reportText}
          </pre>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800 mt-4">
          <span className="text-xs text-slate-400 font-mono">
            Format: Plaintext / Markdown / PDF Ready
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-1.5 rounded-xl btn-secondary text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied to Clipboard!' : 'Copy Text'}
            </button>
            <button
              onClick={() => {
                const element = document.createElement('a');
                const file = new Blob([reportText], { type: 'text/plain' });
                element.href = URL.createObjectURL(file);
                element.download = `${course.code}_Engagement_Report.txt`;
                document.body.appendChild(element);
                element.click();
                document.body.removeChild(element);
              }}
              className="px-4 py-1.5 rounded-xl btn-primary text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Brief (.txt)
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
