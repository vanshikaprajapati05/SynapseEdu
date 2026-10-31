import React, { useState } from 'react';
import { 
  GraduationCap, 
  Sparkles, 
  TrendingUp, 
  Sliders, 
  FileCheck2, 
  UserCheck, 
  Brain, 
  Clock, 
  RotateCcw, 
  HelpCircle,
  ArrowUpRight,
  Info
} from 'lucide-react';
import { CourseData, Student, PREDICTION_CORRELATION_WEIGHTS, SCORE_DISTRIBUTION_BUCKETS } from '../data/mockData';
import { AvatarBadge } from './AvatarBadge';

interface PerformancePredictionsProps {
  course: CourseData;
  students: Student[];
  onSelectStudent: (student: Student) => void;
}

export const PerformancePredictions: React.FC<PerformancePredictionsProps> = ({
  course,
  students,
  onSelectStudent,
}) => {
  // What-If Simulation States
  const [includeRecursionSession, setIncludeRecursionSession] = useState(false);
  const [attendanceBoostPercent, setAttendanceBoostPercent] = useState(0); // 0 to 15%
  const [mandatoryQuizRetakes, setMandatoryQuizRetakes] = useState(false);

  // Compute simulated delta
  const simulationLift = 
    (includeRecursionSession ? 3.4 : 0) + 
    (attendanceBoostPercent * 0.22) + 
    (mandatoryQuizRetakes ? 2.6 : 0);

  const basePredictedScore = course.metrics.predictedClassScore;
  const simulatedScore = Math.min(96, Math.max(50, basePredictedScore + simulationLift));

  const resetSimulation = () => {
    setIncludeRecursionSession(false);
    setAttendanceBoostPercent(0);
    setMandatoryQuizRetakes(false);
  };

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
              Machine Learning Performance & Exam Score Forecast
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
              Gradient-Boosted Model v2.4
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Multivariate predictive regression combining cumulative quiz mastery, lecture attention sensors, and lab submission velocity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700/80 text-xs text-slate-300">
            Model Confidence: <strong className="text-emerald-400 font-bold tabular-nums">91.4% (R² = 0.84)</strong>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
        
        {/* Left Column: Predicted Score & Simulated What-If Sandbox (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Score Comparison Card */}
          <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Predicted Cohort Final Exam Score
              </span>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-4xl font-extrabold text-white tabular-nums tracking-tight">
                  {simulatedScore.toFixed(1)}%
                </span>
                
                {simulationLift > 0 ? (
                  <span className="flex items-center gap-1 text-sm font-bold text-emerald-400 tabular-nums">
                    <ArrowUpRight className="w-4 h-4" />
                    +{simulationLift.toFixed(1)}% Simulated Lift
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">
                    Target: <strong className="text-slate-300 tabular-nums">{course.metrics.targetScore}%</strong>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-2">
                Based on current baseline trajectory across {course.enrolledCount} enrolled students.
              </p>
            </div>

            <div className="w-full sm:w-48 bg-slate-950 p-3.5 rounded-lg border border-slate-800 text-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">Pass / Mastery Probability</span>
              <span className="text-2xl font-extrabold text-emerald-400 tabular-nums">
                {Math.min(99, 86 + simulationLift * 1.5).toFixed(0)}%
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">Projected ≥ C grade</span>
            </div>
          </div>

          {/* Interactive What-If Intervention Sandbox */}
          <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-500/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-400" />
                <h3 className="text-xs font-bold text-indigo-200 uppercase tracking-wider">
                  Teacher Intervention Simulator ("What-If" Projections)
                </h3>
              </div>
              {simulationLift > 0 && (
                <button
                  onClick={resetSimulation}
                  className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset to Baseline
                </button>
              )}
            </div>
            <p className="text-xs text-slate-300 mb-4">
              Toggle specific pedagogical interventions to forecast prospective score improvements before scheduling:
            </p>

            <div className="space-y-3.5">
              
              {/* Toggle 1: Recursion Review */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={includeRecursionSession}
                    onChange={(e) => setIncludeRecursionSession(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">Conduct 20-min Recursion & Call Stack Review Session</span>
                    <span className="text-[11px] text-slate-400">Targets 14 students flagged with recursion deficit</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400 tabular-nums">+3.4% lift</span>
              </label>

              {/* Slider: Attendance Improvement */}
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-bold text-white">Target Attendance Rate Increase:</span>
                  <span className="font-bold text-indigo-400 tabular-nums">+{attendanceBoostPercent}% ({(course.metrics.avgAttendance + attendanceBoostPercent).toFixed(1)}% total)</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  step="2"
                  value={attendanceBoostPercent}
                  onChange={(e) => setAttendanceBoostPercent(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                  <span>Baseline (88.6%)</span>
                  <span>+6% Targeted TA Follow-ups</span>
                  <span>+12% Maximum Cohort Goal</span>
                </div>
              </div>

              {/* Toggle 3: Quiz Retakes */}
              <label className="flex items-center justify-between p-3 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition-colors">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={mandatoryQuizRetakes}
                    onChange={(e) => setMandatoryQuizRetakes(e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600 focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-white block">Enable 1-Time Formative Quiz Redo for Scores &lt; 65%</span>
                    <span className="text-[11px] text-slate-400">Immediate automated remediation feedback loops</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400 tabular-nums">+2.6% lift</span>
              </label>

            </div>
          </div>

          {/* Model Feature Importance (Correlation Weights) */}
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-indigo-400" />
              Empirical Predictor Weights (Feature Importance)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PREDICTION_CORRELATION_WEIGHTS.map((factor, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800/80">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-white">{factor.factor}</span>
                    <span className="font-bold text-emerald-400 font-mono text-[11px]">{factor.correlation} corr</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 my-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-1.5 rounded-full"
                      style={{ width: `${factor.weight * 100}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1">{factor.description}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Grade Distribution Bell Curve & Individual Predictions Ranking (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Grade Distribution Bar Stack */}
          <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Predicted Cohort Grade Distribution</span>
              <span className="text-[10px] text-slate-400 lowercase font-mono">38 students</span>
            </h3>

            <div className="space-y-3">
              {SCORE_DISTRIBUTION_BUCKETS.map((bucket, idx) => {
                // Adjust for simulation
                const adjustedCount = simulationLift > 3 && idx === 4 ? Math.max(0, bucket.count - 1) : bucket.count;
                const adjustedPercentage = ((adjustedCount / 38) * 100).toFixed(0);

                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-300">{bucket.range}</span>
                      <span className="text-slate-400 tabular-nums">
                        <strong className="text-white">{adjustedCount}</strong> students ({adjustedPercentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className="h-2 rounded-full transition-all duration-500"
                        style={{ 
                          width: `${adjustedPercentage}%`,
                          backgroundColor: bucket.color 
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Individual Student Predictions Quick Roster */}
          <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Individual Student Forecasts
              </h3>
              <span className="text-[10px] text-slate-400">Click to view diagnostic</span>
            </div>

            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              {students.map((student) => (
                <div
                  key={student.id}
                  onClick={() => onSelectStudent(student)}
                  className="p-2.5 rounded-lg bg-slate-950/70 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700 flex items-center justify-between transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <AvatarBadge name={student.name} size="xs" />
                    <div>
                      <span className="text-xs font-bold text-white group-hover:text-indigo-300 block">{student.name}</span>
                      <span className="text-[10px] text-slate-400">Att: {student.attendanceRate}% · Quiz: {student.avgQuizScore}%</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className={`text-xs font-extrabold tabular-nums block ${
                      student.predictedExamScore < 65 ? 'text-rose-400' :
                      student.predictedExamScore < 80 ? 'text-amber-400' :
                      'text-emerald-400'
                    }`}>
                      {student.predictedExamScore}%
                    </span>
                    <span className="text-[9px] text-slate-400">Predicted Exam</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
