import React from 'react';
import { 
  Bot, 
  Sparkles, 
  X, 
  Maximize2, 
  Minimize2, 
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { AuthUser } from '../types/auth';
import { CourseData } from '../data/mockData';
import { StudentDoubtChatbot } from './StudentDoubtChatbot';

interface AITutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser;
  course: CourseData;
  onNavigateToFullPage?: () => void;
}

export const AITutorDrawer: React.FC<AITutorDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  course,
  onNavigateToFullPage,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity"
      />

      {/* Right-Hand Side AI Tutor Drawer */}
      <div 
        className="fixed top-0 right-0 z-50 h-screen w-full sm:w-[500px] md:w-[560px] lg:w-[620px] bg-[#0E1526] border-l border-indigo-500/30 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300"
      >
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-800 bg-[#0A0E1A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-md shadow-indigo-600/30">
              <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center">
                <Bot className="w-4 h-4 text-cyan-300" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Synapse AI Tutor
                </h3>
                <span className="text-[9px] font-bold text-cyan-300 bg-cyan-500/15 px-1.5 py-0.5 rounded border border-cyan-500/30 uppercase tracking-wide">
                  Gemini Powered
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Instant algorithm explanations, code debugging & concept breakdown
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {onNavigateToFullPage && (
              <button
                onClick={() => {
                  onClose();
                  onNavigateToFullPage();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                title="Open in Full Page"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close AI Tutor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Chatbot Body */}
        <div className="flex-1 overflow-hidden p-3 bg-[#090D16]">
          <StudentDoubtChatbot
            currentUser={currentUser}
            activeTopic="Recursion & Call Stack Activation Records"
            availableTopics={course.topics.map(t => t.name)}
            embedded={true}
          />
        </div>
      </div>
    </>
  );
};
