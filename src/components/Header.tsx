import React, { useState } from 'react';
import { 
  Sparkles, 
  ChevronDown, 
  FileDown, 
  RefreshCw, 
  BookOpen,
  LogOut,
  User,
  School,
  GraduationCap,
  Menu,
  Bot
} from 'lucide-react';
import { CourseData } from '../data/mockData';
import { AuthUser } from '../types/auth';
import { AvatarBadge } from './AvatarBadge';
import { RealTimeStatusBadge } from './RealTimeStatusBadge';
import { NotificationCenter } from './NotificationCenter';

interface HeaderProps {
  courses: CourseData[];
  selectedCourse: CourseData;
  onSelectCourse: (course: CourseData) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  onOpenExportModal: () => void;
  currentUser: AuthUser;
  onLogout: () => void;
  onSwitchUser: () => void;
  onToggleSidebar?: () => void;
  onOpenAITutor?: () => void;
  onOpenLeaveModal?: () => void;
  onOpenPollModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  courses,
  selectedCourse,
  onSelectCourse,
  activeTab,
  onSelectTab,
  onRefreshData,
  isRefreshing,
  onOpenExportModal,
  currentUser,
  onLogout,
  onSwitchUser,
  onToggleSidebar,
  onOpenAITutor,
  onOpenLeaveModal,
  onOpenPollModal,
}) => {
  const [courseDropdownOpen, setCourseDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const tabTitles: Record<string, { title: string; subtitle: string }> = {
    dashboard: { title: 'Executive Overview', subtitle: 'Real-time cohort telemetry & diagnostic summaries' },
    calendar: { title: 'Drag & Drop Academic Calendar', subtitle: 'Reschedule revision clinics & mentorship check-ins' },
    timeline: { title: 'Lecture Perplexity Timeline', subtitle: 'Minute-by-minute confusion cliff diagnostics' },
    engagement: { title: 'Sensor Engagement Telemetry', subtitle: 'Live acoustic, participation & confusion indices' },
    'at-risk': { title: 'At-Risk Intervention Cohort', subtitle: 'High & moderate priority student interventions' },
    topics: { title: 'Curriculum Bottlenecks & Gaps', subtitle: 'Granular skill mastery and question error rates' },
    predictions: { title: 'Final Exam Performance Forecasts', subtitle: 'What-If intervention trajectory sandbox' },
    recommendations: { title: 'AI Pedagogical Actions', subtitle: 'Targeted actions prioritized by cognitive impact' },
    roster: { title: 'Class Roster & Dossiers', subtitle: 'Individual student profiles, attendance & insights' },
    practice: { title: 'PYQ & Practice Question Bank', subtitle: 'Past year university questions with step solutions' },
    tutor: { title: 'AI Doubt Tutor & Pedagogy Sandbox', subtitle: 'Interactive Gemini assistant for complex algorithms' },
  };

  const currentTabInfo = tabTitles[activeTab] || { title: 'Teacher Dashboard', subtitle: 'Classroom telemetry' };

  return (
    <header className="sticky top-0 z-30 bg-[#080C15]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left Side: Three Horizontal Lines (Menu Button) + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          {onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              title="Toggle Left Navigation Menu (Three Horizontal Lines)"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider font-mono">
                {selectedCourse.code}
              </span>
              <span className="text-slate-600 hidden sm:inline">/</span>
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                {currentTabInfo.title}
              </h2>
            </div>
            <p className="text-[11px] text-slate-400 truncate hidden sm:block">
              {currentTabInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Right Side: Course badge, AI Sync, Export, AI Tutor, & User Profile */}
        <div className="flex items-center gap-2.5 shrink-0">
          
          {/* Real-time Cloud Synced Badge */}
          <RealTimeStatusBadge />

          {/* Real-time Notifications Bell */}
          <NotificationCenter 
            onOpenLeaveModal={onOpenLeaveModal} 
            onOpenPollModal={onOpenPollModal} 
          />

          {/* Refresh AI Analysis Button */}
          <button
            onClick={onRefreshData}
            disabled={isRefreshing}
            className="hidden md:flex p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer"
            title="Re-run real-time AI engagement synthesis"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden lg:inline">{isRefreshing ? 'Recalibrating...' : 'Sync AI'}</span>
          </button>

          {/* Export Report */}
          <button
            onClick={onOpenExportModal}
            className="hidden sm:flex px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer border border-slate-800"
            title="Export Class Analytics Brief"
          >
            <FileDown className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Export</span>
          </button>

          {/* SEPARATE AI TUTOR: Dedicated on Right Hand Side */}
          <button
            onClick={() => {
              if (onOpenAITutor) {
                onOpenAITutor();
              } else {
                onSelectTab('tutor');
              }
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-cyan-500 hover:from-indigo-500 hover:to-cyan-400 text-white text-xs font-bold shadow-md shadow-indigo-600/30 transition-all cursor-pointer border border-indigo-400/40 group shrink-0"
            title="Open AI Tutor & Pedagogy Sandbox"
          >
            <Bot className="w-4 h-4 text-cyan-200 group-hover:rotate-12 transition-transform" />
            <span className="font-extrabold tracking-wide">AI Tutor</span>
            <span className="text-[9px] bg-white/20 px-1.5 py-0.2 rounded font-mono text-cyan-100 hidden sm:inline">
              Ask AI
            </span>
          </button>

          {/* User Profile Dropdown (NO PROFILE PIC - Using Initials Badge) */}
          <div className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 p-1 sm:px-2.5 sm:py-1 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors"
            >
              <AvatarBadge name={currentUser.name} size="xs" />
              <div className="text-left hidden md:block">
                <span className="text-xs font-bold text-white block max-w-[110px] truncate">{currentUser.name}</span>
                <span className="text-[10px] text-indigo-400 capitalize block leading-none">Faculty</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
            </button>

            {userDropdownOpen && (
              <div 
                className="absolute right-0 mt-2 w-56 bg-[#0E1726] border border-slate-700/80 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                onMouseLeave={() => setUserDropdownOpen(false)}
              >
                <div className="px-3 py-2 border-b border-slate-800">
                  <span className="text-xs font-bold text-white block">{currentUser.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono block truncate">{currentUser.email}</span>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onSwitchUser();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-indigo-400" />
                    Switch Account
                  </button>
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      onLogout();
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

      </div>
    </header>
  );
};
