import React, { useState } from 'react';
import { 
  BrainCircuit, 
  AlertCircle, 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  ArrowUpRight, 
  PlayCircle, 
  FileText, 
  Users, 
  BookOpen,
  ChevronDown,
  Layers
} from 'lucide-react';
import { TopicDifficulty } from '../data/mockData';

interface TopicDifficultyPanelProps {
  topics: TopicDifficulty[];
  onScheduleRevision: (topicName: string) => void;
  onDeployWorksheet: (topicName: string) => void;
}

export const TopicDifficultyPanel: React.FC<TopicDifficultyPanelProps> = ({
  topics,
  onScheduleRevision,
  onDeployWorksheet,
}) => {
  const [expandedTopicId, setExpandedTopicId] = useState<string>(topics[0]?.id || '');
  const [selectedActionNotification, setSelectedActionNotification] = useState<string | null>(null);

  const handleActionClick = (actionTitle: string, topicName: string) => {
    setSelectedActionNotification(`Intervention action queued: "${actionTitle}" for ${topicName}`);
    setTimeout(() => {
      setSelectedActionNotification(null);
    }, 4000);
  };

  return (
    <div className="bg-[#0E1526] border border-slate-800 rounded-2xl p-6 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              <BrainCircuit className="w-5 h-5 text-indigo-400" />
              AI Topic Difficulty & Comprehension Bottlenecks
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
              {topics.length} Flagged Topics
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Synthesized from exit-ticket NLP sentiment analysis, diagnostic quiz error clustering, and code autograder submission retries.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onScheduleRevision('Recursion & Call Stack Frames')}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-indigo-600/30"
          >
            <PlayCircle className="w-3.5 h-3.5" />
            Schedule Cohort Revision Session
          </button>
        </div>
      </div>

      {selectedActionNotification && (
        <div className="mt-4 p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center justify-between animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{selectedActionNotification}</span>
          </div>
          <button 
            onClick={() => setSelectedActionNotification(null)}
            className="text-emerald-400 hover:text-white font-bold text-xs"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Topics Accordion / Cards List */}
      <div className="space-y-4 pt-6">
        {topics.map((topic, index) => {
          const isExpanded = expandedTopicId === topic.id;
          const isHighSeverity = topic.difficultyScore >= 80;

          return (
            <div
              key={topic.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                isHighSeverity 
                  ? 'bg-slate-900/90 border-rose-500/30 shadow-md shadow-rose-950/10' 
                  : 'bg-slate-900/70 border-slate-800'
              }`}
            >
              {/* Collapsed Header / Trigger */}
              <div
                onClick={() => setExpandedTopicId(isExpanded ? '' : topic.id)}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-slate-850/50 transition-colors"
              >
                <div className="flex items-start md:items-center gap-3.5">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-sm ${
                    isHighSeverity ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}>
                    {index + 1}
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm md:text-base font-bold text-white">
                        {topic.name}
                      </h3>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {topic.module}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                      <span className="flex items-center gap-1 text-rose-300 font-medium">
                        <Users className="w-3.5 h-3.5" />
                        {topic.studentsStruggling} students flagged
                      </span>
                      <span>·</span>
                      <span>Class Quiz Avg: <strong className="text-white tabular-nums">{topic.classAvgScore}%</strong></span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5">
                  {/* Difficulty Progress Bar */}
                  <div className="w-36 hidden sm:block">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-slate-400 font-medium">Difficulty Index</span>
                      <span className={`font-bold tabular-nums ${isHighSeverity ? 'text-rose-400' : 'text-amber-400'}`}>
                        {topic.difficultyScore}/100
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${isHighSeverity ? 'bg-rose-500' : 'bg-amber-400'}`}
                        style={{ width: `${topic.difficultyScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-indigo-400 font-medium hidden md:inline">
                      {isExpanded ? 'Collapse' : 'Explore AI Insights'}
                    </span>
                    <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </div>
                </div>
              </div>

              {/* Expanded Detail Panel */}
              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-800/80 bg-slate-950/40 space-y-5 animate-in fade-in duration-150">
                  
                  {/* Real Student Comments & Sentiment Breakdown */}
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-400" />
                        Representative Student Voice Quotes (NLP Sentiment Analysed)
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Exit Ticket Harvest
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {topic.exampleComments.map((comment, cIdx) => (
                        <div key={cIdx} className="p-3 rounded-lg bg-slate-900 border border-slate-800 flex flex-col justify-between">
                          <p className="text-xs text-slate-300 italic leading-relaxed">
                            "{comment.quote}"
                          </p>
                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/60 text-[10px]">
                            <span className="text-slate-400 font-medium">— {comment.studentName}</span>
                            <span className="text-rose-400 font-mono">
                              Sentiment: {(comment.sentimentScore * 100).toFixed(0)}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI Recommended Revision Actions */}
                  <div>
                    <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5 uppercase tracking-wider mb-2.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                      Recommended Pedagogical Interventions
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {topic.recommendedActions.map((action, aIdx) => (
                        <div key={aIdx} className="p-3.5 rounded-xl bg-slate-900 border border-indigo-500/20 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded">
                                {action.type}
                              </span>
                              <span className="text-[11px] font-bold text-emerald-400 tabular-nums">
                                {action.estimatedLift}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-white mb-1">
                              {action.title}
                            </h4>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {action.description}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-800">
                            {action.type === 'Revision Lecture' ? (
                              <button
                                onClick={() => onScheduleRevision(topic.name)}
                                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <PlayCircle className="w-3 h-3" />
                                Add to Lecture Plan
                              </button>
                            ) : (
                              <button
                                onClick={() => onDeployWorksheet(topic.name)}
                                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition-colors border border-slate-700"
                              >
                                <FileText className="w-3 h-3 text-cyan-400" />
                                Deploy Diagnostic Pack
                              </button>
                            )}

                            <button
                              onClick={() => handleActionClick(action.title, topic.name)}
                              className="px-2.5 py-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 text-[11px] font-medium cursor-pointer transition-colors"
                            >
                              Quick Queue
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
