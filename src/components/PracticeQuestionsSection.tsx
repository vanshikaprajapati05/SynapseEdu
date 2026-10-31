import React, { useState, useMemo } from 'react';
import { 
  PracticeQuestion, 
  TOPIC_PRACTICE_BANK, 
  TOPIC_METADATA_LIST,
  TopicKnowledgeSummary 
} from '../data/practiceQuestionsData';
import { AuthUser } from '../types/auth';
import { PYQPaperView } from './PYQPaperView';
import { 
  BookOpen, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  HelpCircle, 
  Award, 
  Layers, 
  BarChart3, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Filter, 
  GraduationCap, 
  Clock, 
  FileText,
  Target,
  ArrowUpRight
} from 'lucide-react';

interface PracticeQuestionsSectionProps {
  currentUser: AuthUser;
  onAskAiDoubt?: (questionText: string, topicName: string) => void;
  onOpenExamGenerator?: () => void;
  initialViewMode?: 'pyq_paper' | 'mcq_drills';
}

export const PracticeQuestionsSection: React.FC<PracticeQuestionsSectionProps> = ({
  currentUser,
  onAskAiDoubt,
  onOpenExamGenerator,
  initialViewMode = 'mcq_drills',
}) => {
  // Main distinction: 30-Marks PYQ University Paper vs Interactive Objective MCQs
  const [examViewMode, setExamViewMode] = useState<'pyq_paper' | 'mcq_drills'>(initialViewMode);

  const [selectedTopicId, setSelectedTopicId] = useState<string>('recursion');
  const [activeFilter, setActiveFilter] = useState<'all' | 'PYQ' | 'Practice'>('all');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);

  // Store student answers: key is questionId -> selectedOptionIndex (0-3)
  const [userAnswers, setUserAnswers] = useState<Record<string, number>>({});
  // Track submitted questions
  const [submittedQuestions, setSubmittedQuestions] = useState<Record<string, boolean>>({});

  const activeTopic = TOPIC_METADATA_LIST.find(t => t.id === selectedTopicId) || TOPIC_METADATA_LIST[0];
  const allTopicQuestions = TOPIC_PRACTICE_BANK[selectedTopicId] || [];

  const filteredQuestions = useMemo(() => {
    return allTopicQuestions.filter(q => {
      if (activeFilter === 'all') return true;
      return q.type === activeFilter;
    });
  }, [allTopicQuestions, activeFilter]);

  const currentQuestion = filteredQuestions[currentQuestionIndex] || filteredQuestions[0];

  // Calculate knowledge mastery statistics for the currently selected topic
  const topicStats: TopicKnowledgeSummary = useMemo(() => {
    const total = allTopicQuestions.length;
    let attempted = 0;
    let correct = 0;

    allTopicQuestions.forEach((q) => {
      if (submittedQuestions[q.id]) {
        attempted += 1;
        if (userAnswers[q.id] === q.correctOption) {
          correct += 1;
        }
      }
    });

    const masteryPercentage = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    let status: TopicKnowledgeSummary['status'] = 'Unattempted';
    let recommendedAction = 'Start solving questions to calibrate your knowledge baseline.';

    if (attempted > 0) {
      if (masteryPercentage >= 85) {
        status = 'Mastered';
        recommendedAction = 'Outstanding grasp! Ready for advanced exam problems and algorithmic edge cases.';
      } else if (masteryPercentage >= 70) {
        status = 'Proficient';
        recommendedAction = 'Good conceptual baseline. Review the explanations for missed questions to achieve mastery.';
      } else {
        status = 'Needs Revision';
        recommendedAction = 'Critical gaps detected. We recommend booking a 1:1 TA slot and reviewing the lecture trace decks.';
      }
    }

    return {
      topicId: selectedTopicId,
      topicName: activeTopic.name,
      totalQuestions: total,
      attempted,
      correct,
      masteryPercentage,
      status,
      recommendedAction,
    };
  }, [allTopicQuestions, submittedQuestions, userAnswers, selectedTopicId, activeTopic]);

  // Overall cohort/student knowledge overview across all topics
  const allTopicsKnowledge = useMemo(() => {
    return TOPIC_METADATA_LIST.map((top) => {
      const qList = TOPIC_PRACTICE_BANK[top.id] || [];
      let attempted = 0;
      let correct = 0;
      qList.forEach(q => {
        if (submittedQuestions[q.id]) {
          attempted += 1;
          if (userAnswers[q.id] === q.correctOption) {
            correct += 1;
          }
        }
      });
      const pct = attempted > 0 ? Math.round((correct / attempted) * 100) : null;
      return {
        ...top,
        attempted,
        total: qList.length,
        mastery: pct,
      };
    });
  }, [submittedQuestions, userAnswers]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    if (submittedQuestions[currentQuestion.id]) return; // locked once checked
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleVerifyAnswer = () => {
    if (!currentQuestion) return;
    setSubmittedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
  };

  const handleResetTopicQuiz = () => {
    const updatedAnswers = { ...userAnswers };
    const updatedSubmitted = { ...submittedQuestions };

    allTopicQuestions.forEach((q) => {
      delete updatedAnswers[q.id];
      delete updatedSubmitted[q.id];
    });

    setUserAnswers(updatedAnswers);
    setSubmittedQuestions(updatedSubmitted);
    setCurrentQuestionIndex(0);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-indigo-950/70 via-[#0E172A] to-slate-900 border border-indigo-500/25 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                Previous Year Exam Questions & Topic Drills
              </span>
              <span className="text-xs text-slate-400 font-mono">60+ Curated Problems</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Curriculum Practice & Diagnostic PYQ Bank
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Solve official past semester exam questions (End-Sem, Mid-Sem, GATE CS, and technical placement assessments). Synapse AI automatically calculates your average knowledge mastery and diagnoses knowledge gaps.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onOpenExamGenerator && (
              <button
                onClick={onOpenExamGenerator}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0 border border-indigo-400/30 transition-all group"
                title="Open AI Exam Paper & Rubric Studio"
              >
                <GraduationCap className="w-4 h-4 text-cyan-300 group-hover:rotate-12 transition-transform" />
                <span>AI Exam Paper Studio</span>
              </button>
            )}

            <div className="flex items-center gap-4 bg-slate-900/80 p-3 rounded-xl border border-slate-800 shrink-0">
              <div className="text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Topics Covered</span>
                <span className="text-lg font-bold text-white tabular-nums">6 Topics</span>
              </div>
              <div className="h-8 w-[1px] bg-slate-800" />
              <div className="text-center">
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Questions</span>
                <span className="text-lg font-bold text-indigo-400 tabular-nums">60 PYQ/Drills</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Mode Selector: 30-Marks PYQ Papers vs Objective MCQs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 p-1.5 bg-[#0A0E1A] rounded-2xl border border-slate-800 shadow-lg">
        <button
          onClick={() => setExamViewMode('pyq_paper')}
          className={`p-4 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between border ${
            examViewMode === 'pyq_paper'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border-indigo-400'
              : 'bg-slate-900/60 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${examViewMode === 'pyq_paper' ? 'bg-white/20 text-white' : 'bg-slate-800 text-indigo-400'}`}>
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>30-Marks PYQ Exam Papers</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                  examViewMode === 'pyq_paper' ? 'bg-white text-indigo-900' : 'bg-emerald-500/20 text-emerald-300'
                }`}>
                  30 Marks Paper
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${examViewMode === 'pyq_paper' ? 'text-indigo-100' : 'text-slate-400'}`}>
                Section A, B & C · Marking rubrics · PDF export · 60-min timer
              </p>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 shrink-0 ${examViewMode === 'pyq_paper' ? 'text-white' : 'text-slate-500'}`} />
        </button>

        <button
          onClick={() => setExamViewMode('mcq_drills')}
          className={`p-4 rounded-xl text-left transition-all cursor-pointer flex items-center justify-between border ${
            examViewMode === 'mcq_drills'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 border-indigo-400'
              : 'bg-slate-900/60 text-slate-300 hover:text-white border-slate-800 hover:border-slate-700 hover:bg-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${examViewMode === 'mcq_drills' ? 'bg-white/20 text-white' : 'bg-slate-800 text-cyan-400'}`}>
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold flex items-center gap-2">
                <span>Interactive Objective MCQs</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                  examViewMode === 'mcq_drills' ? 'bg-white text-indigo-900' : 'bg-cyan-500/20 text-cyan-300'
                }`}>
                  Quick Drills
                </span>
              </div>
              <p className={`text-xs mt-0.5 ${examViewMode === 'mcq_drills' ? 'text-indigo-100' : 'text-slate-400'}`}>
                4-option questions · Instant evaluation · Topic mastery %
              </p>
            </div>
          </div>
          <ChevronRight className={`w-4 h-4 shrink-0 ${examViewMode === 'mcq_drills' ? 'text-white' : 'text-slate-500'}`} />
        </button>
      </div>

      {/* RENDER EITHER 30-MARKS PYQ PAPER OR OBJECTIVE MCQ DRILLS */}
      {examViewMode === 'pyq_paper' ? (
        <PYQPaperView
          currentUser={currentUser}
          onAskAiDoubt={onAskAiDoubt}
        />
      ) : (
        <div className="space-y-6 animate-in fade-in">
          {/* Topic Switcher Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {TOPIC_METADATA_LIST.map((topic) => {
          const isSelected = selectedTopicId === topic.id;
          const qCount = TOPIC_PRACTICE_BANK[topic.id]?.length || 10;
          return (
            <button
              key={topic.id}
              onClick={() => {
                setSelectedTopicId(topic.id);
                setCurrentQuestionIndex(0);
              }}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 border ${
                isSelected
                  ? 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                  : 'bg-[#0E1526] text-slate-300 hover:text-white border-slate-800 hover:border-slate-700'
              }`}
            >
              <span>{topic.name}</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                isSelected ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400'
              }`}>
                {qCount} Qs
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Quiz Runner + Knowledge Mastery Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Active Question Player (8 cols) */}
        <div className="lg:col-span-8 bg-[#0E1526] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
          
          {/* Top Bar of Quiz Player */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-300">
                Question {currentQuestionIndex + 1} of {filteredQuestions.length}
              </span>
              <span className="text-slate-600">·</span>
              {currentQuestion?.type === 'PYQ' ? (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                  <Award className="w-3 h-3" />
                  {currentQuestion.pyqSource || 'Exam PYQ'}
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  Concept Practice Drill
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                currentQuestion?.difficulty === 'Easy' ? 'bg-emerald-500/10 text-emerald-400' :
                currentQuestion?.difficulty === 'Medium' ? 'bg-amber-500/10 text-amber-400' :
                'bg-rose-500/10 text-rose-400'
              }`}>
                {currentQuestion?.difficulty}
              </span>
            </div>

            {/* Filter Toggle: All vs PYQ vs Practice */}
            <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 p-1 rounded-lg text-xs">
              {(['all', 'PYQ', 'Practice'] as const).map((flt) => (
                <button
                  key={flt}
                  onClick={() => {
                    setActiveFilter(flt);
                    setCurrentQuestionIndex(0);
                  }}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                    activeFilter === flt
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {flt === 'all' ? 'All (10)' : flt === 'PYQ' ? 'PYQs' : 'Drills'}
                </button>
              ))}
            </div>
          </div>

          {/* Question Text & Code Snippet */}
          {currentQuestion ? (
            <div className="space-y-4">
              <h2 className="text-sm sm:text-base font-bold text-white leading-relaxed">
                {currentQuestion.question}
              </h2>

              {currentQuestion.codeSnippet && (
                <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-cyan-300 overflow-x-auto shadow-inner leading-relaxed">
                  <pre>{currentQuestion.codeSnippet}</pre>
                </div>
              )}

              {/* 4 Selectable Options */}
              <div className="space-y-2.5 pt-2">
                {currentQuestion.options.map((opt, optIdx) => {
                  const isSelected = userAnswers[currentQuestion.id] === optIdx;
                  const isSubmitted = submittedQuestions[currentQuestion.id];
                  const isCorrect = currentQuestion.correctOption === optIdx;

                  let borderClass = 'border-slate-800 bg-slate-900/60 text-slate-200 hover:border-slate-700 hover:bg-slate-900';
                  let badgeText = String.fromCharCode(65 + optIdx); // A, B, C, D

                  if (isSubmitted) {
                    if (isCorrect) {
                      borderClass = 'border-emerald-500/80 bg-emerald-500/15 text-emerald-200';
                    } else if (isSelected && !isCorrect) {
                      borderClass = 'border-rose-500/80 bg-rose-500/15 text-rose-200';
                    }
                  } else if (isSelected) {
                    borderClass = 'border-indigo-500 bg-indigo-600/20 text-white';
                  }

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelectOption(optIdx)}
                      disabled={isSubmitted}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs font-medium transition-all cursor-pointer flex items-center justify-between gap-3 ${borderClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[11px] shrink-0 ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-800 text-slate-400'
                        }`}>
                          {badgeText}
                        </span>
                        <span>{opt}</span>
                      </div>

                      {isSubmitted && isCorrect && (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      )}
                      {isSubmitted && isSelected && !isCorrect && (
                        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Action Buttons: Submit / Next / Prev */}
              <div className="pt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                    disabled={currentQuestionIndex === 0}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous
                  </button>

                  <button
                    onClick={() => setCurrentQuestionIndex(prev => Math.min(filteredQuestions.length - 1, prev + 1))}
                    disabled={currentQuestionIndex === filteredQuestions.length - 1}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-30 text-slate-300 text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {!submittedQuestions[currentQuestion.id] ? (
                    <button
                      onClick={handleVerifyAnswer}
                      disabled={userAnswers[currentQuestion.id] === undefined}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-40 text-white text-xs font-semibold cursor-pointer shadow-lg shadow-indigo-600/30 transition-all"
                    >
                      Verify My Answer
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (currentQuestionIndex < filteredQuestions.length - 1) {
                          setCurrentQuestionIndex(prev => prev + 1);
                        }
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                    >
                      <span>Continue</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Detailed Pedagogical Explanation (Revealed once submitted) */}
              {submittedQuestions[currentQuestion.id] && (
                <div className="p-4 rounded-xl bg-slate-900 border border-indigo-500/30 space-y-2.5 animate-in fade-in duration-200">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs flex items-center gap-1.5 text-indigo-400">
                      <GraduationCap className="w-4 h-4 text-cyan-400" />
                      Detailed Conceptual Rationale
                    </span>
                    <span className="text-[11px] text-slate-400 font-mono">
                      Tested: {currentQuestion.conceptTested}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {currentQuestion.explanation}
                  </p>

                  {onAskAiDoubt && (
                    <div className="pt-2 border-t border-slate-800 flex justify-end">
                      <button
                        onClick={() => onAskAiDoubt(currentQuestion.question, currentQuestion.topicName)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Still confused? Ask AI Tutor to trace this step-by-step →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* 1-10 Jump Grid */}
              <div className="pt-2">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mb-2">
                  Question Navigator:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {filteredQuestions.map((q, idx) => {
                    const isAns = submittedQuestions[q.id];
                    const isRight = userAnswers[q.id] === q.correctOption;
                    const isCurrent = idx === currentQuestionIndex;

                    let bg = 'bg-slate-900 text-slate-400 border-slate-800';
                    if (isAns) {
                      bg = isRight 
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                        : 'bg-rose-500/20 text-rose-300 border-rose-500/40';
                    } else if (userAnswers[q.id] !== undefined) {
                      bg = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
                    }

                    if (isCurrent) {
                      bg += ' ring-2 ring-indigo-400';
                    }

                    return (
                      <button
                        key={q.id}
                        onClick={() => setCurrentQuestionIndex(idx)}
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center border transition-all cursor-pointer ${bg}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

            </div>
          ) : (
            <p className="text-xs text-slate-400 py-8 text-center">No questions match the current filter.</p>
          )}

        </div>

        {/* Right Side: Topic Average Knowledge & Mastery Scorecard (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Main Knowledge Mastery Card for Active Topic */}
          <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Knowledge Evaluation
                </span>
                <h3 className="text-sm font-bold text-white truncate max-w-[200px]">
                  {activeTopic.name}
                </h3>
              </div>
              <button
                onClick={handleResetTopicQuiz}
                className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 text-xs transition-colors cursor-pointer"
                title="Reset progress for this topic"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mastery Score Gauge */}
            <div className="text-center py-2">
              <div className="inline-flex items-center justify-center relative">
                <svg className="w-28 h-28 transform -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    stroke="#1E293B"
                    strokeWidth="9"
                    fill="transparent"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r="46"
                    stroke={
                      topicStats.masteryPercentage >= 80 ? '#10B981' :
                      topicStats.masteryPercentage >= 60 ? '#6366F1' :
                      topicStats.masteryPercentage > 0 ? '#F59E0B' : '#475569'
                    }
                    strokeWidth="9"
                    strokeDasharray={289}
                    strokeDashoffset={289 - (289 * topicStats.masteryPercentage) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-white tabular-nums tracking-tight">
                    {topicStats.attempted > 0 ? `${topicStats.masteryPercentage}%` : '--'}
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    Knowledge
                  </span>
                </div>
              </div>

              <div className="mt-2">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                  topicStats.status === 'Mastered' ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' :
                  topicStats.status === 'Proficient' ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30' :
                  topicStats.status === 'Needs Revision' ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30' :
                  'bg-slate-800 text-slate-400'
                }`}>
                  {topicStats.status}
                </span>
              </div>
            </div>

            {/* Diagnostic Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-800">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Attempted</span>
                <span className="text-xs font-bold text-white tabular-nums">
                  {topicStats.attempted} / {topicStats.totalQuestions}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Correct</span>
                <span className="text-xs font-bold text-emerald-400 tabular-nums">
                  {topicStats.correct}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Accuracy</span>
                <span className="text-xs font-bold text-indigo-400 tabular-nums">
                  {topicStats.attempted > 0 ? `${Math.round((topicStats.correct / topicStats.attempted) * 100)}%` : '--'}
                </span>
              </div>
            </div>

            {/* AI Pedagogical Feedback for Student */}
            <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1">
              <div className="flex items-center gap-1.5 text-indigo-300 font-bold text-[11px]">
                <Target className="w-3.5 h-3.5 text-cyan-400" />
                <span>AI Mastery Recommendation</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                {topicStats.recommendedAction}
              </p>
            </div>
          </div>

          {/* Cross-Topic Knowledge Matrix */}
          <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                Cross-Topic Mastery Benchmark
              </span>
              <span className="text-[10px] text-slate-400 font-mono">CS 201</span>
            </div>

            <div className="space-y-3 pt-1">
              {allTopicsKnowledge.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedTopicId(item.id);
                    setCurrentQuestionIndex(0);
                  }}
                  className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
                    item.id === selectedTopicId
                      ? 'bg-slate-900 border-indigo-500/50'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-200 truncate max-w-[190px]">
                      {item.name.split('&')[0]}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-indigo-400 tabular-nums">
                      {item.mastery !== null ? `${item.mastery}%` : 'Not tested'}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div 
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        (item.mastery || 0) >= 80 ? 'bg-emerald-400' :
                        (item.mastery || 0) >= 60 ? 'bg-indigo-400' :
                        (item.mastery || 0) > 0 ? 'bg-amber-400' : 'bg-slate-700'
                      }`}
                      style={{ width: `${item.mastery || 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
      </div>
      )}

    </div>
  );
};
