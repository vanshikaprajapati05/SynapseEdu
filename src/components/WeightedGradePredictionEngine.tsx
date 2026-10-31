import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  Sliders, 
  CheckCircle2, 
  AlertTriangle, 
  Award, 
  RotateCcw, 
  Search, 
  Filter, 
  ChevronRight, 
  FileSpreadsheet, 
  Info,
  Layers,
  ArrowUpRight,
  BookOpen,
  Calendar,
  X
} from 'lucide-react';
import { CourseData, Student } from '../data/mockData';
import { AvatarBadge } from './AvatarBadge';
import { getGradeFromPercentage } from '../utils/marksheetGenerator';

interface WeightedGradePredictionEngineProps {
  course: CourseData;
  students: Student[];
  onSelectStudent?: (student: Student) => void;
}

export interface WeightConfiguration {
  quizzes: number;      // % weight, default 25
  midterm: number;      // % weight, default 20
  labs: number;         // % weight, default 20
  engagement: number;   // % weight, default 15
  finalExam: number;    // % weight, default 20
}

const PRESET_SCHEMES: { id: string; name: string; desc: string; weights: WeightConfiguration }[] = [
  {
    id: 'standard',
    name: 'Standard Academic Policy',
    desc: 'Balanced distribution across continuous quizzes, lab practicals, exams, and attendance.',
    weights: { quizzes: 25, midterm: 20, labs: 20, engagement: 15, finalExam: 20 },
  },
  {
    id: 'formative',
    name: 'Active Learning & Engagement Focus',
    desc: 'Rewards continuous attendance, sensor focus, formative quizzes, and hands-on lab code.',
    weights: { quizzes: 30, midterm: 15, labs: 25, engagement: 20, finalExam: 10 },
  },
  {
    id: 'summative',
    name: 'Rigorous Summative Examination Focus',
    desc: 'Emphasizes comprehensive mid-semester and final examination mastery.',
    weights: { quizzes: 15, midterm: 25, labs: 15, engagement: 10, finalExam: 35 },
  },
];

export interface StudentProjectedGrade {
  student: Student;
  historicalQuizScore: number;
  midtermScore: number;
  labScore: number;
  engagementTrendScore: number;
  predictedFinalExamScore: number;
  potentialFinalPercentage: number;
  letterGrade: string;
  gpa: number;
  standing: string;
  trendMomentum: 'improving' | 'steady' | 'declining';
  pointsToNextGrade: number;
  nextGradeLetter: string | null;
  isAtRisk: boolean;
}

export const WeightedGradePredictionEngine: React.FC<WeightedGradePredictionEngineProps> = ({
  course,
  students,
  onSelectStudent,
}) => {
  // Active Weight Configuration
  const [weights, setWeights] = useState<WeightConfiguration>(PRESET_SCHEMES[0].weights);
  const [activePreset, setActivePreset] = useState<string>('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'at-risk' | 'borderline' | 'high-achiever'>('all');
  
  // Selected Student for What-If Simulation Modal
  const [sandboxStudent, setSandboxStudent] = useState<StudentProjectedGrade | null>(null);
  const [hypotheticalFinalScore, setHypotheticalFinalScore] = useState<number>(85);
  const [hypotheticalEngagementBoost, setHypotheticalEngagementBoost] = useState<number>(10);

  // Sum of weights
  const totalWeight = weights.quizzes + weights.midterm + weights.labs + weights.engagement + weights.finalExam;

  // Apply Preset
  const handleSelectPreset = (presetId: string) => {
    const preset = PRESET_SCHEMES.find(p => p.id === presetId);
    if (preset) {
      setWeights({ ...preset.weights });
      setActivePreset(presetId);
    }
  };

  // Custom Weight Change handler
  const handleWeightChange = (key: keyof WeightConfiguration, val: number) => {
    setActivePreset('custom');
    setWeights(prev => ({
      ...prev,
      [key]: Math.max(0, Math.min(100, val)),
    }));
  };

  // Reset Weights
  const handleResetWeights = () => {
    handleSelectPreset('standard');
  };

  // Calculate Projected Grades for each student
  const projectedData: StudentProjectedGrade[] = useMemo(() => {
    const norm = totalWeight > 0 ? totalWeight : 100;

    return students.map((student) => {
      // 1. Historical Quiz Performance
      const historicalQuizScore = student.avgQuizScore;

      // 2. Midterm Performance (calibrated baseline from quizzes & predicted score)
      const midtermScore = Math.min(100, Math.max(40, Math.round(student.avgQuizScore * 0.95 + (student.predictedExamScore - student.avgQuizScore) * 0.4)));

      // 3. Lab Practicals & Coding Assignments
      const labScore = Math.min(100, Math.max(45, Math.round(student.attendanceRate * 0.6 + student.avgQuizScore * 0.4)));

      // 4. Current Engagement Trend Score (Attendance + Sensor Attention Index + Recent Momentum)
      let recentSlope = 0;
      if (student.recentQuizzes && student.recentQuizzes.length >= 2) {
        const first = student.recentQuizzes[0].score;
        const last = student.recentQuizzes[student.recentQuizzes.length - 1].score;
        recentSlope = last - first;
      }
      const engagementTrendScore = Math.min(
        100,
        Math.max(30, Math.round((student.attendanceRate * 0.5) + (student.attentionIndex * 0.4) + (recentSlope * 0.5)))
      );

      // 5. Predicted Final Exam Score
      const predictedFinalExamScore = student.predictedExamScore;

      // Weighted Potential End-of-Term Calculation
      const potentialRaw = (
        (historicalQuizScore * weights.quizzes) +
        (midtermScore * weights.midterm) +
        (labScore * weights.labs) +
        (engagementTrendScore * weights.engagement) +
        (predictedFinalExamScore * weights.finalExam)
      ) / norm;

      const potentialFinalPercentage = Number(potentialRaw.toFixed(1));
      const gradeInfo = getGradeFromPercentage(potentialFinalPercentage);

      // Momentum Classification
      let trendMomentum: 'improving' | 'steady' | 'declining' = 'steady';
      if (recentSlope >= 4) trendMomentum = 'improving';
      else if (recentSlope <= -4) trendMomentum = 'declining';

      // Distance to next grade threshold
      let pointsToNextGrade = 0;
      let nextGradeLetter: string | null = null;
      if (potentialFinalPercentage < 50) {
        pointsToNextGrade = Number((50 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'C';
      } else if (potentialFinalPercentage < 55) {
        pointsToNextGrade = Number((55 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'C+';
      } else if (potentialFinalPercentage < 65) {
        pointsToNextGrade = Number((65 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'B';
      } else if (potentialFinalPercentage < 75) {
        pointsToNextGrade = Number((75 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'B+';
      } else if (potentialFinalPercentage < 80) {
        pointsToNextGrade = Number((80 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'A';
      } else if (potentialFinalPercentage < 90) {
        pointsToNextGrade = Number((90 - potentialFinalPercentage).toFixed(1));
        nextGradeLetter = 'A+';
      }

      return {
        student,
        historicalQuizScore,
        midtermScore,
        labScore,
        engagementTrendScore,
        predictedFinalExamScore,
        potentialFinalPercentage,
        letterGrade: gradeInfo.letter,
        gpa: gradeInfo.gpa,
        standing: gradeInfo.standing,
        trendMomentum,
        pointsToNextGrade,
        nextGradeLetter,
        isAtRisk: student.riskCategory === 'High' || potentialFinalPercentage < 55,
      };
    });
  }, [students, weights, totalWeight]);

  // Filtered Students
  const filteredData = useMemo(() => {
    return projectedData.filter((item) => {
      const matchSearch = item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.student.id.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchSearch) return false;

      if (filterMode === 'at-risk') return item.isAtRisk;
      if (filterMode === 'borderline') return item.pointsToNextGrade > 0 && item.pointsToNextGrade <= 2.5;
      if (filterMode === 'high-achiever') return item.potentialFinalPercentage >= 80;
      return true;
    });
  }, [projectedData, searchQuery, filterMode]);

  // Aggregate Cohort Statistics
  const aggregateMetrics = useMemo(() => {
    if (projectedData.length === 0) return { meanPct: 0, meanGpa: 0, aCount: 0, atRiskCount: 0 };
    const sumPct = projectedData.reduce((acc, cur) => acc + cur.potentialFinalPercentage, 0);
    const sumGpa = projectedData.reduce((acc, cur) => acc + cur.gpa, 0);
    const aCount = projectedData.filter(p => p.letterGrade === 'A+' || p.letterGrade === 'A').length;
    const atRiskCount = projectedData.filter(p => p.isAtRisk).length;

    return {
      meanPct: (sumPct / projectedData.length).toFixed(1),
      meanGpa: (sumGpa / projectedData.length).toFixed(2),
      aCount,
      atRiskCount,
    };
  }, [projectedData]);

  // Hypothetical Simulator for the Selected Sandbox Student
  const sandboxCalculated = useMemo(() => {
    if (!sandboxStudent) return null;
    const norm = totalWeight > 0 ? totalWeight : 100;
    const boostedEng = Math.min(100, sandboxStudent.engagementTrendScore + hypotheticalEngagementBoost);
    
    const simPotentialRaw = (
      (sandboxStudent.historicalQuizScore * weights.quizzes) +
      (sandboxStudent.midtermScore * weights.midterm) +
      (sandboxStudent.labScore * weights.labs) +
      (boostedEng * weights.engagement) +
      (hypotheticalFinalScore * weights.finalExam)
    ) / norm;

    const simPct = Number(simPotentialRaw.toFixed(1));
    const grade = getGradeFromPercentage(simPct);
    const delta = Number((simPct - sandboxStudent.potentialFinalPercentage).toFixed(1));

    return {
      simPct,
      grade: grade.letter,
      gpa: grade.gpa,
      delta,
      boostedEng,
    };
  }, [sandboxStudent, weights, totalWeight, hypotheticalFinalScore, hypotheticalEngagementBoost]);

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
      
      {/* Top Banner & Title */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-600 text-white shadow-md shadow-indigo-600/30">
              <Calculator className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Weighted Potential End-of-Term Grade Engine
            </h2>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-bold">
              Dynamic Weighted Synthesis
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
            Calculates each student's projected final course percentage and letter grade by synthesizing historical quiz mastery, midterm performance, lab submissions, and real-time classroom sensor engagement trends using academic weighted averages.
          </p>
        </div>

        {/* Aggregate KPI Badges */}
        <div className="flex items-center gap-3 bg-slate-900/90 p-3 rounded-xl border border-slate-800 shrink-0">
          <div className="text-center px-2">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Cohort Mean</span>
            <span className="text-base font-extrabold text-white tabular-nums">{aggregateMetrics.meanPct}%</span>
          </div>
          <div className="h-7 w-[1px] bg-slate-800" />
          <div className="text-center px-2">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Avg Class GPA</span>
            <span className="text-base font-extrabold text-indigo-400 tabular-nums">{aggregateMetrics.meanGpa} / 10</span>
          </div>
          <div className="h-7 w-[1px] bg-slate-800" />
          <div className="text-center px-2">
            <span className="text-[10px] text-slate-400 uppercase font-bold block">Distinction (A/A+)</span>
            <span className="text-base font-extrabold text-emerald-400 tabular-nums">{aggregateMetrics.aCount}</span>
          </div>
        </div>
      </div>

      {/* Preset Schemes & Weight Configuration Bar */}
      <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Curricular Weighting Model:
            </h3>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center gap-2 flex-wrap">
            {PRESET_SCHEMES.map((scheme) => (
              <button
                key={scheme.id}
                onClick={() => handleSelectPreset(scheme.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
                  activePreset === scheme.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {scheme.name}
              </button>
            ))}

            {activePreset === 'custom' && (
              <button
                onClick={handleResetWeights}
                className="px-2.5 py-1 rounded-lg text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer bg-slate-950 border border-slate-800"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* 5 Interactive Weight Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          
          {/* Quizzes */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Formative Quizzes</span>
              <span className="font-mono font-bold text-indigo-400">{weights.quizzes}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.quizzes}
              onChange={(e) => handleWeightChange('quizzes', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <span className="text-[10px] text-slate-500 block truncate">Historical quiz trajectories</span>
          </div>

          {/* Midterm Exam */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Midterm Exam</span>
              <span className="font-mono font-bold text-cyan-400">{weights.midterm}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.midterm}
              onChange={(e) => handleWeightChange('midterm', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <span className="text-[10px] text-slate-500 block truncate">Major mid-term evaluation</span>
          </div>

          {/* Lab Practicals */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Lab & Code Practical</span>
              <span className="font-mono font-bold text-emerald-400">{weights.labs}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.labs}
              onChange={(e) => handleWeightChange('labs', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <span className="text-[10px] text-slate-500 block truncate">Practical implementations</span>
          </div>

          {/* Engagement Trend */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Engagement Trend</span>
              <span className="font-mono font-bold text-amber-400">{weights.engagement}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.engagement}
              onChange={(e) => handleWeightChange('engagement', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <span className="text-[10px] text-slate-500 block truncate">Attendance & sensor index</span>
          </div>

          {/* Final Exam Forecast */}
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-300">Final Exam Forecast</span>
              <span className="font-mono font-bold text-violet-400">{weights.finalExam}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              step="5"
              value={weights.finalExam}
              onChange={(e) => handleWeightChange('finalExam', Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
            />
            <span className="text-[10px] text-slate-500 block truncate">ML projected final exam</span>
          </div>

        </div>

        {/* Formula Display */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-400 font-mono">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-slate-300 font-bold">Calculation Formula:</span>
            <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 text-indigo-300">
              ({weights.quizzes}% × Quiz) + ({weights.midterm}% × Midterm) + ({weights.labs}% × Lab) + ({weights.engagement}% × Engagement) + ({weights.finalExam}% × Final)
            </span>
          </div>
          <span className={`${totalWeight === 100 ? 'text-emerald-400' : 'text-amber-400'} font-bold`}>
            Normalized Total: {totalWeight}%
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search student by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterMode === 'all'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            All ({projectedData.length})
          </button>
          <button
            onClick={() => setFilterMode('borderline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterMode === 'borderline'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            Near Grade Boundary (≤2.5%)
          </button>
          <button
            onClick={() => setFilterMode('at-risk')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterMode === 'at-risk'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            At-Risk (&lt;55%)
          </button>
          <button
            onClick={() => setFilterMode('high-achiever')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              filterMode === 'high-achiever'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'text-slate-400 hover:text-white bg-slate-900/60'
            }`}
          >
            Distinction (≥80%)
          </button>
        </div>
      </div>

      {/* Cohort Grade Table */}
      <div className="border border-slate-800 rounded-xl overflow-hidden shadow-lg bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900/90 border-b border-slate-800 text-[11px] font-semibold text-slate-400 uppercase tracking-wider font-mono">
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-3 text-center">Historical Quiz</th>
                <th className="py-3 px-3 text-center">Midterm Exam</th>
                <th className="py-3 px-3 text-center">Lab Practical</th>
                <th className="py-3 px-3 text-center">Engagement Trend</th>
                <th className="py-3 px-3 text-center">Projected Final</th>
                <th className="py-3 px-4 text-center">Potential Grade</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredData.map((item) => {
                const badgeColor = 
                  item.letterGrade === 'A+' || item.letterGrade === 'A' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' :
                  item.letterGrade === 'B+' || item.letterGrade === 'B' ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30' :
                  item.letterGrade === 'C+' || item.letterGrade === 'C' ? 'bg-amber-500/15 text-amber-300 border-amber-500/30' :
                  'bg-rose-500/15 text-rose-300 border-rose-500/30';

                return (
                  <tr key={item.student.id} className="hover:bg-slate-900/40 transition-colors">
                    
                    {/* Student Info */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge name={item.student.name} size="xs" />
                        <div>
                          <span className="font-bold text-white block">{item.student.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">{item.student.id}</span>
                        </div>
                      </div>
                    </td>

                    {/* Historical Quiz */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                      {item.historicalQuizScore}%
                    </td>

                    {/* Midterm */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                      {item.midtermScore}%
                    </td>

                    {/* Lab */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                      {item.labScore}%
                    </td>

                    {/* Engagement Trend */}
                    <td className="py-3.5 px-3 text-center">
                      <div className="inline-flex items-center gap-1 font-mono font-semibold">
                        <span className={item.engagementTrendScore >= 80 ? 'text-emerald-400' : item.engagementTrendScore >= 65 ? 'text-amber-400' : 'text-rose-400'}>
                          {item.engagementTrendScore}%
                        </span>
                        {item.trendMomentum === 'improving' && (
                          <span title="Accelerating trajectory">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          </span>
                        )}
                        {item.trendMomentum === 'declining' && (
                          <span title="Declining momentum">
                            <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                          </span>
                        )}
                        {item.trendMomentum === 'steady' && (
                          <span title="Steady trend">
                            <Minus className="w-3 h-3 text-slate-500" />
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Projected Final Exam */}
                    <td className="py-3.5 px-3 text-center font-mono font-semibold text-slate-300">
                      {item.predictedFinalExamScore}%
                    </td>

                    {/* Potential Final Grade & Letter */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="font-mono font-bold text-white text-sm tabular-nums">
                          {item.potentialFinalPercentage}%
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[11px] font-extrabold border ${badgeColor}`}>
                          {item.letterGrade}
                        </span>
                      </div>
                      {item.pointsToNextGrade > 0 && item.pointsToNextGrade <= 2.5 && (
                        <span className="text-[10px] text-amber-300/90 font-mono block mt-0.5">
                          +{item.pointsToNextGrade}% to {item.nextGradeLetter}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSandboxStudent(item);
                            setHypotheticalFinalScore(item.predictedFinalExamScore);
                            setHypotheticalEngagementBoost(8);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3 text-cyan-300" />
                          <span>Simulate</span>
                        </button>

                        {onSelectStudent && (
                          <button
                            onClick={() => onSelectStudent(item.student)}
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
                            title="Open Dossier"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>

                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* What-If Individual Student Simulator Modal */}
      {sandboxStudent && sandboxCalculated && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-[#0E1526] border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden space-y-5">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 bg-[#0A0E1A] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AvatarBadge name={sandboxStudent.student.name} size="md" />
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    {sandboxStudent.student.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    What-If End-of-Term Grade Projection Simulator
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSandboxStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 text-xs">
              
              {/* Score Comparison Widget */}
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Baseline Projection</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <span className="text-xl font-bold text-white">{sandboxStudent.potentialFinalPercentage}%</span>
                    <span className="text-xs font-semibold text-slate-400">({sandboxStudent.letterGrade})</span>
                  </div>
                </div>

                <ArrowUpRight className="w-5 h-5 text-indigo-400" />

                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-indigo-300 block">Simulated End-of-Term</span>
                  <div className="flex items-baseline justify-end gap-1.5 mt-0.5">
                    <span className="text-2xl font-extrabold text-emerald-400">{sandboxCalculated.simPct}%</span>
                    <span className="text-xs font-bold text-emerald-300">({sandboxCalculated.grade})</span>
                  </div>
                  {sandboxCalculated.delta > 0 && (
                    <span className="text-[10px] font-bold text-emerald-400 font-mono">
                      +{sandboxCalculated.delta}% Total Grade Lift
                    </span>
                  )}
                </div>
              </div>

              {/* Slider 1: Final Exam Score Target */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Target Final Exam Score:</span>
                  <span className="font-mono font-bold text-violet-400 tabular-nums">{hypotheticalFinalScore}%</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="100"
                  step="1"
                  value={hypotheticalFinalScore}
                  onChange={(e) => setHypotheticalFinalScore(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>Current Baseline ({sandboxStudent.predictedFinalExamScore}%)</span>
                  <span>Distinction Target (90%)</span>
                </div>
              </div>

              {/* Slider 2: Remaining Attendance & Attention Boost */}
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Target Engagement & Attendance Lift:</span>
                  <span className="font-mono font-bold text-amber-400 tabular-nums">+{hypotheticalEngagementBoost}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="25"
                  step="5"
                  value={hypotheticalEngagementBoost}
                  onChange={(e) => setHypotheticalEngagementBoost(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <span className="text-[10px] text-slate-400 block">
                  Simulates full attendance at remaining discussion sessions and TA office hours.
                </span>
              </div>

              {/* Pedagogical Recommendation Tip */}
              <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-slate-300 space-y-1">
                <span className="font-bold text-indigo-200 block">Academic Action Insight:</span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  If {sandboxStudent.student.name} scores at least <strong>{hypotheticalFinalScore}%</strong> on the final exam and attends remaining review recitations, their potential end-of-term grade elevates from <strong>{sandboxStudent.letterGrade}</strong> to <strong>{sandboxCalculated.grade}</strong> (GPA {sandboxCalculated.gpa}).
                </p>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#0A0E1A] border-t border-slate-800 flex items-center justify-between">
              <button
                onClick={() => {
                  setHypotheticalFinalScore(sandboxStudent.predictedFinalExamScore);
                  setHypotheticalEngagementBoost(0);
                }}
                className="text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Reset Simulation
              </button>
              <button
                onClick={() => setSandboxStudent(null)}
                className="px-4 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
              >
                Apply & Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
