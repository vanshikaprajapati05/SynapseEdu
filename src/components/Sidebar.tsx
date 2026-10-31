import React, { useState } from 'react';
import { 
  Sparkles, 
  LayoutDashboard, 
  Calendar as CalendarIcon, 
  Clock, 
  Activity, 
  AlertTriangle, 
  BookOpen, 
  TrendingUp, 
  Lightbulb, 
  Users, 
  FileText, 
  Bot, 
  LogOut, 
  ChevronDown, 
  ChevronRight, 
  RefreshCw,
  FileDown,
  Menu,
  X,
  Radio,
  Camera
} from 'lucide-react';
import { CourseData } from '../data/mockData';
import { AuthUser } from '../types/auth';
import { AvatarBadge } from './AvatarBadge';

interface SidebarProps {
  courses: CourseData[];
  selectedCourse: CourseData;
  onSelectCourse: (course: CourseData) => void;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  currentUser: AuthUser;
  onLogout: () => void;
  onRefreshData: () => void;
  isRefreshing: boolean;
  onOpenExportModal: () => void;
  onStartLivePoll?: () => void;
  isOpenMobile: boolean;
  onToggleMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  courses,
  selectedCourse,
  onSelectCourse,
  activeTab,
  onSelectTab,
  currentUser,
  onLogout,
  onRefreshData,
  isRefreshing,
  onOpenExportModal,
  onStartLivePoll,
  isOpenMobile,
  onToggleMobile,
}) => {
  const [courseDropdownOpen, setCourseDropdownOpen] = useState(false);

  const mainNavItems = [
    { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, badge: null },
    { id: 'vision', label: 'Computer Vision AI', icon: Camera, badge: 'Edge CV' },
    { id: 'calendar', label: 'Drag & Drop Calendar', icon: CalendarIcon, badge: 'Interactive' },
    { id: 'timeline', label: 'Lecture Timeline', icon: Clock, badge: 'Diagnostics' },
    { id: 'engagement', label: 'Sensor Engagement', icon: Activity, badge: null },
    { id: 'at-risk', label: 'At-Risk Students', icon: AlertTriangle, badge: `${selectedCourse.metrics.atRiskCount || 3} Alert` },
    { id: 'topics', label: 'Topic Difficulty', icon: BookOpen, badge: null },
    { id: 'predictions', label: 'Exam Predictions', icon: TrendingUp, badge: null },
    { id: 'recommendations', label: 'AI Actions', icon: Lightbulb, badge: 'Smart' },
    { id: 'roster', label: 'Class Roster', icon: Users, badge: `${selectedCourse.students.length}` },
    { id: 'practice', label: '30M PYQ & MCQ Bank', icon: FileText, badge: '30 Marks' },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onToggleMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Main Left-Hand Sidebar Container */}
      <aside 
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-72 bg-[#0A0E1A] border-r border-slate-800 flex flex-col justify-between transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Top: Wordmark & Course Switcher */}
        <div className="p-4 border-b border-slate-800/80">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/25">
                <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                </div>
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1">
                  Synapse<span className="text-indigo-400">Edu</span>
                </span>
                <span className="text-[10px] text-slate-400 block -mt-1 font-mono uppercase tracking-wider">
                  Teacher Portal
                </span>
              </div>
            </div>

            <button
              onClick={onToggleMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Active Course Selector */}
          <div className="relative">
            <button
              onClick={() => setCourseDropdownOpen(!courseDropdownOpen)}
              className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-indigo-500/50 text-xs font-semibold text-slate-200 transition-all cursor-pointer shadow-sm group"
            >
              <div className="flex items-center gap-2 truncate">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{selectedCourse.code}: {selectedCourse.title}</span>
              </div>
              <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform shrink-0 ml-1 ${courseDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {courseDropdownOpen && (
              <div 
                className="absolute left-0 right-0 mt-1.5 bg-[#0E1726] border border-slate-700 rounded-xl shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150"
                onMouseLeave={() => setCourseDropdownOpen(false)}
              >
                <div className="px-2.5 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  Select Section
                </div>
                {courses.map((course) => (
                  <button
                    key={course.id}
                    onClick={() => {
                      onSelectCourse(course);
                      setCourseDropdownOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors flex flex-col gap-0.5 cursor-pointer mt-1 ${
                      course.id === selectedCourse.id
                        ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-500/30'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{course.code}</span>
                      <span className="text-[10px] text-slate-400">{course.enrolledCount} students</span>
                    </div>
                    <span className="text-[10px] text-slate-400 truncate">{course.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Middle: Navigation Buttons on Left Hand Side */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1 custom-scrollbar">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </div>

          {mainNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  if (isOpenMobile) onToggleMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer group ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-md shadow-indigo-600/30'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive ? 'text-white' : 'text-slate-400 group-hover:text-indigo-400'
                  }`} />
                  <span className="truncate">{item.label}</span>
                </div>

                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-mono shrink-0 transition-colors ${
                    isActive 
                      ? 'bg-indigo-800/60 text-indigo-100 border border-indigo-400/30' 
                      : item.badge.includes('Alert') 
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Dedicated Separate AI Tutor */}
          <div className="pt-3 pb-1 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Dedicated AI Assistant
          </div>
          <button
            onClick={() => {
              onSelectTab('tutor');
              if (isOpenMobile) onToggleMobile();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer border ${
              activeTab === 'tutor'
                ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                : 'bg-indigo-950/40 text-indigo-300 hover:text-white hover:bg-indigo-900/50 border-indigo-500/30'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Bot className="w-4 h-4 text-cyan-300 shrink-0" />
              <span className="truncate">AI Doubt Tutor</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wide bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              24/7 AI
            </span>
          </button>

          {/* Quick Actions in Sidebar */}
          <div className="pt-4 pb-2 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Cohort Tools
          </div>

          <button
            onClick={onRefreshData}
            disabled={isRefreshing}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Recalibrating Models...' : 'Sync AI Telemetry'}</span>
          </button>

          <button
            onClick={onOpenExportModal}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export Telemetry PDF/CSV</span>
          </button>

          {onStartLivePoll && (
            <button
              onClick={onStartLivePoll}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors cursor-pointer"
            >
              <Radio className="w-3.5 h-3.5 text-emerald-400" />
              <span>Launch Live Pulse Poll</span>
            </button>
          )}
        </div>

        {/* Down / Bottom: User Info & Dedicated Log Out Button */}
        <div className="p-3 border-t border-slate-800/80 bg-[#090D17]">
          {/* User Profile Card (NO PROFILE PIC - Using Initials Badge) */}
          <div className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <AvatarBadge name={currentUser.name} size="sm" />
              <div className="min-w-0">
                <span className="text-xs font-bold text-white block truncate">
                  {currentUser.name}
                </span>
                <span className="text-[10px] text-slate-400 font-mono block truncate">
                  {currentUser.email}
                </span>
              </div>
            </div>
            <span className="text-[9px] font-bold text-indigo-300 bg-indigo-500/20 px-1.5 py-0.5 rounded border border-indigo-500/30 uppercase tracking-wide shrink-0">
              Faculty
            </span>
          </div>

          {/* Log Out Button at the very bottom */}
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/25 text-xs font-bold transition-all cursor-pointer shadow-sm group"
            title="Log Out of Faculty Account"
          >
            <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
