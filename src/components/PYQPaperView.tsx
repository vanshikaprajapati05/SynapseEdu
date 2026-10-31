import React, { useState, useEffect } from 'react';
import { 
  UniversityPYQPaper, 
  UNIVERSITY_PYQ_PAPERS, 
  PYQQuestion 
} from '../data/pyqPapersData';
import { AuthUser } from '../types/auth';
import { downloadPYQPaperPDF } from '../utils/pyqPdfGenerator';
import { 
  FileText, 
  Download, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  HelpCircle, 
  Layers, 
  Award, 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Pause, 
  RotateCcw, 
  Printer, 
  Code2, 
  Calculator, 
  Eye, 
  EyeOff,
  ArrowUpRight
} from 'lucide-react';

interface PYQPaperViewProps {
  currentUser: AuthUser;
  onAskAiDoubt?: (questionPrompt: string, topic: string) => void;
}

export const PYQPaperView: React.FC<PYQPaperViewProps> = ({
  currentUser,
  onAskAiDoubt,
}) => {
  const [selectedPaperId, setSelectedPaperId] = useState<string>(UNIVERSITY_PYQ_PAPERS[0].id);
  const selectedPaper = UNIVERSITY_PYQ_PAPERS.find(p => p.id === selectedPaperId) || UNIVERSITY_PYQ_PAPERS[0];

  const [activeSectionId, setActiveSectionId] = useState<string>('all');
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [expandedMarking, setExpandedMarking] = useState<Record<string, boolean>>({});

  // 60-Minute Exam Simulation Timer
  const [timerSeconds, setTimerSeconds] = useState<number>(60 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Self Assessment Marks Calculator
  const [selfScores, setSelfScores] = useState<Record<string, number>>({});
  const [showSelfScoreModal, setShowSelfScoreModal] = useState<boolean>(false);

  // Timer Effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => Math.max(0, prev - 1));
      }, 1000);
    } else if (timerSeconds === 0) {
      setTimerRunning(false);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerSeconds]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const toggleSolution = (qId: string) => {
    setExpandedSolutions(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const toggleMarking = (qId: string) => {
    setExpandedMarking(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleScoreChange = (qId: string, maxMarks: number, val: string) => {
    const num = parseFloat(val);
    if (isNaN(num)) {
      const copy = { ...selfScores };
      delete copy[qId];
      setSelfScores(copy);
      return;
    }
    const clamped = Math.max(0, Math.min(maxMarks, num));
    setSelfScores(prev => ({ ...prev, [qId]: clamped }));
  };

  const totalCalculatedScore = Object.values(selfScores).reduce((acc, curr) => acc + curr, 0);
  const scorePercentage = Math.round((totalCalculatedScore / selectedPaper.totalMarks) * 100);

  const displayedSections = activeSectionId === 'all' 
    ? selectedPaper.sections 
    : selectedPaper.sections.filter(s => s.sectionId === activeSectionId);

  return (
    <div className="space-y-6">
      
      {/* Paper Switcher & Quick Meta Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-[#0E1526] border border-slate-800 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/15 border border-indigo-500/30 px-2 py-0.5 rounded uppercase tracking-wider">
              Official University Paper Format
            </span>
            <span className="text-xs text-slate-400 font-mono">
              30 Marks · 60 Mins
            </span>
          </div>
          <h2 className="text-lg font-extrabold text-white">
            Previous Year Question Paper (PYQ)
          </h2>
          <p className="text-xs text-slate-400">
            Real semester assessment paper formatted with Section A, B, and C with marking rubrics
          </p>
        </div>

        {/* Paper Selector & Actions */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={selectedPaperId}
            onChange={(e) => {
              setSelectedPaperId(e.target.value);
              setExpandedSolutions({});
              setExpandedMarking({});
              setSelfScores({});
            }}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer font-medium"
          >
            {UNIVERSITY_PYQ_PAPERS.map(p => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.totalMarks} Marks)
              </option>
            ))}
          </select>

          {/* Download PDF Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => downloadPYQPaperPDF(selectedPaper, false)}
              className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
              title="Download clean Question Paper for printing"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Question Paper PDF</span>
            </button>

            <button
              onClick={() => downloadPYQPaperPDF(selectedPaper, true)}
              className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 transition-colors cursor-pointer"
              title="Download Question Paper with Model Solutions & Marking Scheme"
            >
              <Download className="w-3.5 h-3.5" />
              <span>With Solutions PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Official Examination Paper Watermarked Container */}
      <div className="bg-[#0B1120] border-2 border-slate-700/80 rounded-2xl shadow-2xl p-6 sm:p-8 space-y-6 relative overflow-hidden">
        
        {/* Subtle Diagonal Watermark Background */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none text-8xl font-black rotate-[-25deg] text-white">
          UNIVERSITY EXAMINATION
        </div>

        {/* Formal University Exam Header */}
        <div className="text-center space-y-2 border-b-2 border-slate-800 pb-5">
          <div className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">
            {selectedPaper.institution}
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
            {selectedPaper.title}
          </h1>
          <div className="text-xs font-semibold text-indigo-300">
            {selectedPaper.semester} · {selectedPaper.academicYear}
          </div>

          {/* Meta Bar: Time Allowed & Max Marks */}
          <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800 text-xs font-bold text-slate-300">
            <div className="flex items-center gap-2">
              <span className="text-slate-400">TIME ALLOWED:</span>
              <span className="text-white bg-slate-900 px-2 py-0.5 rounded border border-slate-800 font-mono">
                {selectedPaper.durationMinutes} MINUTES (1 HOUR)
              </span>
            </div>

            {/* Live Exam Simulation Timer */}
            <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
              <Clock className={`w-3.5 h-3.5 ${timerRunning ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`} />
              <span className="font-mono text-sm font-bold text-white tabular-nums">
                {formatTimer(timerSeconds)}
              </span>
              <button
                onClick={() => setTimerRunning(!timerRunning)}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                title={timerRunning ? 'Pause exam timer' : 'Start exam timer'}
              >
                {timerRunning ? <Pause className="w-3.5 h-3.5 text-amber-400" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
              </button>
              <button
                onClick={() => { setTimerRunning(false); setTimerSeconds(60 * 60); }}
                className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                title="Reset timer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400">MAXIMUM MARKS:</span>
              <span className="text-emerald-400 bg-emerald-950/30 px-2.5 py-0.5 rounded border border-emerald-500/30 font-bold tabular-nums">
                {selectedPaper.totalMarks} MARKS
              </span>
            </div>
          </div>
        </div>

        {/* General Instructions Box */}
        <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            General Instructions for Candidates:
          </div>
          <ul className="text-xs text-slate-400 space-y-1 list-disc list-inside">
            {selectedPaper.instructions.map((inst, i) => (
              <li key={i}>{inst}</li>
            ))}
          </ul>
        </div>

        {/* Section Navigation Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-b border-slate-800/80">
          <button
            onClick={() => setActiveSectionId('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors ${
              activeSectionId === 'all'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            All Sections (30 Marks)
          </button>
          {selectedPaper.sections.map((sec) => (
            <button
              key={sec.sectionId}
              onClick={() => setActiveSectionId(sec.sectionId)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
                activeSectionId === sec.sectionId
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-900 text-slate-400 hover:text-white'
              }`}
            >
              {sec.sectionTitle.split(':')[0]} ({sec.maxMarks} Marks)
            </button>
          ))}
        </div>

        {/* Question Sections */}
        <div className="space-y-8">
          {displayedSections.map((section) => (
            <div key={section.sectionId} className="space-y-4">
              
              {/* Section Header */}
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 border border-slate-800">
                <div>
                  <h3 className="text-sm font-bold text-white tracking-tight">
                    {section.sectionTitle}
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {section.sectionInstruction}
                  </p>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-bold text-xs tabular-nums shrink-0">
                  [{section.maxMarks} MARKS]
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4 pl-0 sm:pl-2">
                {section.questions.map((q) => {
                  const isSolExpanded = expandedSolutions[q.id];
                  const isMarkingExpanded = expandedMarking[q.id];

                  return (
                    <div 
                      key={q.id}
                      className="p-5 rounded-2xl bg-[#0F172A] border border-slate-800 hover:border-slate-700/80 transition-all space-y-4 shadow-sm"
                    >
                      {/* Question Top Row: Number, Topic, Marks & Bloom Tag */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-white">
                            {q.questionNumber}
                          </span>
                          <span className="text-[11px] text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-500/20 font-medium">
                            {q.topic}
                          </span>
                          <span className="text-[10px] text-slate-400 bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800 font-mono">
                            Bloom: {q.bloomLevel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                            [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                          </span>
                        </div>
                      </div>

                      {/* Question Prompt */}
                      <div className="text-xs text-slate-200 leading-relaxed font-normal whitespace-pre-line">
                        {q.prompt}
                      </div>

                      {/* Optional Code Snippet */}
                      {q.codeSnippet && (
                        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                          <pre>{q.codeSnippet}</pre>
                        </div>
                      )}

                      {/* Action Bar: Toggle Marking Scheme, Model Solution, & Ask AI */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60 text-xs">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => toggleMarking(q.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <Award className="w-3.5 h-3.5 text-amber-400" />
                            <span>Marking Scheme</span>
                            {isMarkingExpanded ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
                          </button>

                          <button
                            onClick={() => toggleSolution(q.id)}
                            className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                              isSolExpanded
                                ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                                : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            <Eye className="w-3.5 h-3.5 text-cyan-400" />
                            <span>{isSolExpanded ? 'Hide Model Solution' : 'Show Model Solution'}</span>
                            {isSolExpanded ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
                          </button>

                          {onAskAiDoubt && (
                            <button
                              onClick={() => onAskAiDoubt(q.prompt, q.topic)}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-500/30 text-indigo-300 hover:text-indigo-200 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Ask AI Tutor to Explain</span>
                            </button>
                          )}
                        </div>

                        {/* Self Score Input */}
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-slate-400 font-medium">Self Marks:</span>
                          <input
                            type="number"
                            min="0"
                            max={q.marks}
                            step="0.5"
                            placeholder="0"
                            value={selfScores[q.id] ?? ''}
                            onChange={(e) => handleScoreChange(q.id, q.marks, e.target.value)}
                            className="w-12 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-center font-mono text-xs text-white focus:outline-none focus:border-indigo-500"
                          />
                          <span className="text-[10px] text-slate-500">/ {q.marks}</span>
                        </div>
                      </div>

                      {/* Expandable Step-by-Step Marking Scheme */}
                      {isMarkingExpanded && (
                        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2 animate-in fade-in">
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                            <Award className="w-4 h-4 text-amber-400" />
                            <span>University Step-by-Step Marking Scheme ({q.marks} Marks Rubric):</span>
                          </div>
                          <ul className="text-xs text-amber-100/90 space-y-1.5 list-disc list-inside">
                            {q.markingScheme.map((item, idx) => (
                              <li key={idx} className="leading-relaxed">{item}</li>
                            ))}
                          </ul>
                          {q.subMarksBreakdown && (
                            <div className="text-[11px] text-amber-400/80 font-mono pt-1">
                              Breakdown: {q.subMarksBreakdown}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Expandable Model Solution */}
                      {isSolExpanded && (
                        <div className="p-5 rounded-xl bg-slate-950 border border-indigo-500/30 space-y-3.5 animate-in fade-in">
                          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                              Official Model Solution & Full Working:
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Verified Academic Rubric
                            </span>
                          </div>

                          <div className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line">
                            {q.modelSolution.detailedExplanation}
                          </div>

                          {q.modelSolution.keyStepsOrFormulas && (
                            <div className="p-3 rounded-lg bg-[#0E172A] border border-slate-800 space-y-1">
                              <div className="text-[11px] font-bold text-indigo-300 uppercase tracking-wide">
                                Key Equations & Steps:
                              </div>
                              <ul className="text-xs text-slate-300 font-mono space-y-0.5 list-disc list-inside">
                                {q.modelSolution.keyStepsOrFormulas.map((step, idx) => (
                                  <li key={idx}>{step}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {q.modelSolution.commonMistakesToAvoid && (
                            <div className="p-3 rounded-lg bg-rose-950/20 border border-rose-500/30 text-xs text-rose-300 flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                              <div>
                                <span className="font-bold">Common Mistake to Avoid: </span>
                                <span>{q.modelSolution.commonMistakesToAvoid}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                    </div>
                  );
                })}
              </div>

            </div>
          ))}
        </div>

        {/* Paper Footer Self-Assessment Bar */}
        <div className="pt-6 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-500 flex items-center justify-center text-white font-bold shadow-md">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white">
                Exam Self-Scorer Progress
              </div>
              <div className="text-[11px] text-slate-400">
                Total Score: <span className="text-emerald-400 font-bold tabular-nums">{totalCalculatedScore} / {selectedPaper.totalMarks} Marks</span> ({scorePercentage}%)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                // Populate full marks
                const full: Record<string, number> = {};
                selectedPaper.sections.forEach(s => s.questions.forEach(q => { full[q.id] = q.marks; }));
                setSelfScores(full);
              }}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs cursor-pointer"
            >
              Simulate Full Marks
            </button>
            <button
              onClick={() => setSelfScores({})}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs cursor-pointer"
            >
              Clear Marks
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
