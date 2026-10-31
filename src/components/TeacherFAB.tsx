import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  X, 
  Radio, 
  FileDown, 
  Flag, 
  Calendar, 
  Sparkles, 
  Zap,
  Users,
  Bot,
  CalendarCheck
} from 'lucide-react';

interface TeacherFABProps {
  onStartLivePoll: () => void;
  onExportAttendance: () => void;
  onFlagStudent: () => void;
  onScheduleRevision: () => void;
  onReviewLeaveRequests?: () => void;
  onOpenTutor?: () => void;
}

export const TeacherFAB: React.FC<TeacherFABProps> = ({
  onStartLivePoll,
  onExportAttendance,
  onFlagStudent,
  onScheduleRevision,
  onReviewLeaveRequests,
  onOpenTutor,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);

  // Close menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (fabRef.current && !fabRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const handleAction = (action: () => void) => {
    setIsOpen(false);
    action();
  };

  return (
    <div ref={fabRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end select-none">
      
      {/* Expanded Mini-Menu Options */}
      {isOpen && (
        <div 
          className="mb-3 flex flex-col items-end gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200"
          role="menu"
          aria-orientation="vertical"
          aria-label="Teacher Quick Actions"
        >
          {/* Action 1: Start Live Poll */}
          <button
            onClick={() => handleAction(onStartLivePoll)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-indigo-500/40 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            role="menuitem"
            title="Launch 60-Second In-Class Pulse Poll"
          >
            <span className="text-slate-200 group-hover:text-white font-medium">Start Live Poll</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/40 group-hover:bg-indigo-500 transition-colors">
              <Radio className="w-4 h-4 text-indigo-100 animate-pulse" />
            </div>
          </button>

          {/* Action 2: Flag Student for Review */}
          <button
            onClick={() => handleAction(onFlagStudent)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-rose-500/40 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:shadow-rose-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            role="menuitem"
            title="Flag a Student for Proactive Follow-up"
          >
            <span className="text-slate-200 group-hover:text-rose-200 font-medium">Flag Student for Review</span>
            <div className="w-8 h-8 rounded-lg bg-rose-600 flex items-center justify-center text-white shadow-md shadow-rose-600/40 group-hover:bg-rose-500 transition-colors">
              <Flag className="w-4 h-4 text-rose-100" />
            </div>
          </button>

          {/* Action 3: Export Attendance CSV */}
          <button
            onClick={() => handleAction(onExportAttendance)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-emerald-500/40 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            role="menuitem"
            title="Download Cohort Attendance Sheet (CSV)"
          >
            <span className="text-slate-200 group-hover:text-emerald-200 font-medium">Export Attendance</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/40 group-hover:bg-emerald-500 transition-colors">
              <FileDown className="w-4 h-4 text-emerald-100" />
            </div>
          </button>

          {/* Action 3.5: Review Leave Requests */}
          {onReviewLeaveRequests && (
            <button
              onClick={() => handleAction(onReviewLeaveRequests)}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-amber-500/40 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:shadow-amber-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
              role="menuitem"
              title="Review Student Attendance Excuses & Medical Leaves"
            >
              <span className="text-slate-200 group-hover:text-amber-200 font-medium">Review Leave Requests</span>
              <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white shadow-md shadow-amber-600/40 group-hover:bg-amber-500 transition-colors">
                <CalendarCheck className="w-4 h-4 text-amber-100" />
              </div>
            </button>
          )}

          {/* Action 4: Schedule Revision Session */}
          <button
            onClick={() => handleAction(onScheduleRevision)}
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-slate-700 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:border-slate-500 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
            role="menuitem"
            title="Schedule a Remediation Session"
          >
            <span className="text-slate-200 group-hover:text-white font-medium">Schedule Revision</span>
            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-indigo-400 group-hover:text-indigo-300 transition-colors border border-slate-700">
              <Calendar className="w-4 h-4" />
            </div>
          </button>

          {/* Action 5: AI Doubt Assistant Sandbox */}
          {onOpenTutor && (
            <button
              onClick={() => handleAction(onOpenTutor)}
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-[#0E1726]/95 hover:bg-[#152238] border border-cyan-500/40 text-white text-xs font-semibold shadow-xl shadow-black/50 hover:shadow-cyan-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
              role="menuitem"
              title="Open AI Doubt Assistant Sandbox"
            >
              <span className="text-slate-200 group-hover:text-cyan-200 font-medium">AI Doubt Assistant</span>
              <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white shadow-md shadow-cyan-600/40 group-hover:bg-cyan-500 transition-colors">
                <Bot className="w-4 h-4" />
              </div>
            </button>
          )}
        </div>
      )}

      {/* Main Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label={isOpen ? 'Close Quick Actions Menu' : 'Open Quick Actions Menu'}
        className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-300 cursor-pointer shadow-2xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-[#090D16] ${
          isOpen
            ? 'bg-slate-800 text-white rotate-90 border border-slate-700 shadow-indigo-950/40'
            : 'bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-500 text-white hover:scale-105 active:scale-95 shadow-indigo-600/40 hover:shadow-indigo-500/60'
        }`}
      >
        {isOpen ? (
          <X className="w-6 h-6 transition-transform duration-200" />
        ) : (
          <div className="relative flex items-center justify-center">
            <Plus className="w-7 h-7 transition-transform duration-200 group-hover:rotate-90" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-cyan-300 animate-ping opacity-75" />
          </div>
        )}
      </button>

    </div>
  );
};
