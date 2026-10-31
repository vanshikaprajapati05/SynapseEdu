import React from 'react';
import { CourseData } from '../data/mockData';
import { TopicDifficultyPanel } from '../components/TopicDifficultyPanel';
import { 
  BrainCircuit, 
  Sparkles, 
  BookOpen, 
  HelpCircle, 
  FileCheck2, 
  GraduationCap 
} from 'lucide-react';

interface TopicsPageProps {
  course: CourseData;
  onScheduleRevision: (topicName: string) => void;
  onDeployWorksheet: (topicName: string) => void;
}

export const TopicsPage: React.FC<TopicsPageProps> = ({
  course,
  onScheduleRevision,
  onDeployWorksheet,
}) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              Curriculum Bottlenecks & Topic Difficulty Detection
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            NLP sentiment extraction across exit tickets, autograder failure stack traces, and quiz item discrimination analysis (IRT).
          </p>
        </div>

        <button
          onClick={() => onScheduleRevision('Recursion & Call Stack Frames')}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0"
        >
          <Sparkles className="w-4 h-4 text-indigo-200" />
          Generate Review Session Plan
        </button>
      </div>

      {/* Main Topic Panel */}
      <TopicDifficultyPanel
        topics={course.topics}
        onScheduleRevision={onScheduleRevision}
        onDeployWorksheet={onDeployWorksheet}
      />

    </div>
  );
};
