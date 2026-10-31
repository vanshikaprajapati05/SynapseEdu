import React, { useState } from 'react';
import { CourseData, Student } from '../data/mockData';
import { PerformancePredictions } from '../components/PerformancePredictions';
import { WeightedGradePredictionEngine } from '../components/WeightedGradePredictionEngine';
import { 
  GraduationCap, 
  Calculator, 
  Sparkles, 
  TrendingUp, 
  Sliders, 
  BrainCircuit,
  Layers,
  ArrowRight
} from 'lucide-react';

interface PredictionsPageProps {
  course: CourseData;
  students: Student[];
  onSelectStudent: (student: Student) => void;
}

export const PredictionsPage: React.FC<PredictionsPageProps> = ({
  course,
  students,
  onSelectStudent,
}) => {
  const [activeView, setActiveView] = useState<'weighted' | 'ml-forecast'>('weighted');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-600/30">
              <GraduationCap className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Academic Performance Predictions & Potential Grade Engine
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 font-bold uppercase">
              Predictive Analytics
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Synthesize historical quiz trajectories, midterm performance, and live classroom engagement trends to project potential end-of-term grades using weighted averages and regression forecasts.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => setActiveView('weighted')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeView === 'weighted'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>Weighted Potential Grades</span>
          </button>

          <button
            onClick={() => setActiveView('ml-forecast')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeView === 'ml-forecast'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>ML Exam Forecast & What-If</span>
          </button>
        </div>
      </div>

      {/* View 1: Weighted Potential End-of-Term Grade Engine */}
      {activeView === 'weighted' && (
        <div className="animate-in fade-in duration-150">
          <WeightedGradePredictionEngine
            course={course}
            students={students}
            onSelectStudent={onSelectStudent}
          />
        </div>
      )}

      {/* View 2: ML Performance Predictions & What-If Interventions */}
      {activeView === 'ml-forecast' && (
        <div className="animate-in fade-in duration-150">
          <PerformancePredictions
            course={course}
            students={students}
            onSelectStudent={onSelectStudent}
          />
        </div>
      )}

    </div>
  );
};
