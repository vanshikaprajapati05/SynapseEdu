import React from 'react';
import { CourseData } from '../data/mockData';
import { AuthUser } from '../types/auth';
import { StudentDoubtChatbot } from '../components/StudentDoubtChatbot';
import { Bot, Sparkles, HelpCircle, Layers, MessageSquare, BookOpen } from 'lucide-react';

interface TutorPageProps {
  course: CourseData;
  currentUser: AuthUser;
}

export const TutorPage: React.FC<TutorPageProps> = ({ course, currentUser }) => {
  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-[#0E172A] to-slate-900 border border-indigo-500/25 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Gemini 3.6 Flash Powered
              </div>
              <span className="text-xs text-slate-400 font-mono">Live Doubt Desk</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              AI Student Doubt Assistant & Pedagogical Sandbox
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Test how the 24/7 Synapse AI Tutor explains complex topics (like recursion call stacks, AVL rotations, and Dijkstra path relaxation) to students, or use it to generate structured pedagogical analogies for lecture.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 p-3 rounded-xl border border-slate-800 shrink-0">
            <div className="text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Available Topics</span>
              <span className="text-lg font-bold text-white tabular-nums">{course.topics.length}</span>
            </div>
            <div className="h-8 w-[1px] bg-slate-800" />
            <div className="text-center">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Enrolled Students</span>
              <span className="text-lg font-bold text-indigo-400 tabular-nums">{course.students.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Chatbot Sandbox */}
      <StudentDoubtChatbot 
        currentUser={currentUser}
        activeTopic={course.topics[0]?.name || 'Recursion & Call Stack Activation Records'}
        availableTopics={course.topics.map(t => t.name)}
        embedded={true}
      />

    </div>
  );
};
