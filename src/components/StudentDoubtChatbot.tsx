import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  BookOpen, 
  Copy, 
  Check, 
  RotateCcw, 
  Lightbulb, 
  HelpCircle, 
  Code2, 
  AlertCircle,
  MessageSquare,
  Layers
} from 'lucide-react';
import { AuthUser } from '../types/auth';
import { AvatarBadge } from './AvatarBadge';

export interface ChatMessage {
  id: string;
  sender: 'student' | 'ai';
  text: string;
  timestamp: string;
  topic?: string;
  source?: string;
}

interface StudentDoubtChatbotProps {
  currentUser: AuthUser;
  activeTopic?: string;
  availableTopics?: string[];
  embedded?: boolean;
}

const DEFAULT_PROMPTS = [
  'Why does my recursive helper function hit a segmentation fault?',
  'Explain the intuition behind memoization vs tabulation in DP.',
  'How do AVL tree self-balancing rotations restore the O(log N) height?',
  'Why does Dijkstra fail when a graph has negative edge weights?',
  'How does the call stack manage activation records during tree recursion?'
];

export const StudentDoubtChatbot: React.FC<StudentDoubtChatbotProps> = ({
  currentUser,
  activeTopic = 'Recursion & Call Stack Activation Records',
  availableTopics = [
    'Recursion & Call Stack Activation Records',
    'Dynamic Programming: Memoization vs Tabulation',
    'AVL Trees & Balanced Search Tree Rotations',
    'Graph Shortest Path & Dijkstra Algorithm',
    'B-Trees & External Memory Storage',
    'Robin Hood Hash Tables & Collision Resolution'
  ],
  embedded = true,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<string>(activeTopic);
  const [inputQuestion, setInputQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Hello ${currentUser.name}! I am your **Synapse AI Teaching Assistant** for *CS 201: Data Structures & Algorithms*.\n\nWhether you're debugging a tricky recursive base condition, analyzing recurrence relations, or visualizing tree rotations, I'm here to walk through every step with you.\n\nWhat topic or problem would you like to explore today?`,
      timestamp: 'Just now',
      topic: activeTopic,
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputQuestion).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'student',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      topic: selectedTopic,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputQuestion('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/student-doubt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: query,
          studentName: currentUser.name,
          topic: selectedTopic,
          conversationHistory: messages.slice(-4),
        }),
      });

      if (!response.ok) {
        throw new Error(`Server returned HTTP ${response.status}`);
      }

      const data = await response.json();
      const aiReplyText = data.reply || 'I could not generate an answer right now. Please try again.';

      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiReplyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        topic: selectedTopic,
        source: data.source ? (data.source.toLowerCase().includes('gemini') ? 'Google Gemini 3.6 Flash' : data.source) : undefined,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: unknown) {
      console.error('Failed to get AI doubt response:', err);
      const fallbackAiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: `⚠️ **Connection Timeout**: I was unable to reach the Gemini API service to answer: "${query}".\n\nPlease check your internet connection or try again in a few moments.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        topic: selectedTopic,
      };
      setMessages((prev) => [...prev, fallbackAiMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        sender: 'ai',
        text: `Chat reset. Ready to tackle doubts on **${selectedTopic}**! Ask anything or pick a suggested concept prompt below.`,
        timestamp: 'Just now',
        topic: selectedTopic,
      },
    ]);
  };

  return (
    <div className={`flex flex-col bg-[#0B1120] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl ${
      embedded ? 'h-[720px]' : 'h-full max-h-[85vh]'
    }`}>
      
      {/* Chatbot Header */}
      <div className="bg-[#0E172A] border-b border-slate-800/80 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-cyan-400 p-[1px] shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                Synapse AI Tutor
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Online · 24/7 Doubt Desk
                </span>
              </h3>
            </div>
            <p className="text-[11px] text-slate-400">
              Personalized Computer Science Teaching Assistant for {currentUser.name}
            </p>
          </div>
        </div>

        {/* Topic Selector & Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="bg-transparent text-slate-200 text-xs focus:outline-none cursor-pointer max-w-[200px] truncate"
            >
              {availableTopics.map((top) => (
                <option key={top} value={top} className="bg-slate-900 text-white">
                  {top}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleClearChat}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-xs transition-colors cursor-pointer"
            title="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Suggested Quick Prompt Starters */}
      <div className="bg-[#0A0F1D] border-b border-slate-800/60 px-5 py-2.5 overflow-x-auto scrollbar-none flex items-center gap-2 shrink-0">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1 whitespace-nowrap">
          <Lightbulb className="w-3 h-3 text-amber-400" /> Quick Prompts:
        </span>
        {DEFAULT_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(prompt)}
            disabled={isLoading}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-200 text-[11px] whitespace-nowrap transition-colors cursor-pointer disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Chat Messages List */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'student';
          return (
            <div
              key={msg.id}
              className={`flex gap-3 max-w-[92%] ${isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar */}
              <div className="shrink-0 mt-1">
                {isUser ? (
                  <AvatarBadge name={currentUser.name} size="sm" />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-600/30">
                    <Bot className="w-4 h-4" />
                  </div>
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`p-4 rounded-2xl text-xs leading-relaxed transition-all shadow-md ${
                  isUser
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white rounded-tr-sm border border-indigo-400/20'
                    : 'bg-[#131B2E] border border-slate-800 text-slate-200 rounded-tl-sm'
                }`}
              >
                {!isUser && (
                  <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-slate-800/80">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-indigo-400 text-[11px] flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-cyan-400" /> Synapse AI Tutor
                      </span>
                      {msg.source && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          {msg.source}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => handleCopyText(msg.id, msg.text)}
                      className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                )}

                {/* Formatted Text rendering with basic markdown headings/code */}
                <div className="space-y-2 whitespace-pre-line font-sans">
                  {msg.text.split('\n\n').map((block, bIdx) => {
                    // Code block
                    if (block.startsWith('```')) {
                      const cleanCode = block.replace(/```[a-z]*\n?/g, '').trim();
                      return (
                        <div key={bIdx} className="my-2 rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-[11px] text-cyan-300 overflow-x-auto">
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mb-1 border-b border-slate-800/80 pb-1">
                            <span>Code Snippet</span>
                            <Code2 className="w-3 h-3" />
                          </div>
                          <code>{cleanCode}</code>
                        </div>
                      );
                    }
                    return <p key={bIdx}>{block}</p>;
                  })}
                </div>

                <div className="mt-2 text-[10px] opacity-60 text-right">
                  {msg.timestamp}
                </div>
              </div>
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 max-w-[80%] mr-auto animate-in fade-in duration-150">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shrink-0 mt-1">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-[#131B2E] border border-slate-800 rounded-tl-sm flex items-center gap-2 text-xs text-indigo-300">
              <div className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              <span>Analyzing doubt & tracing call frame diagnostics...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box Footer */}
      <div className="bg-[#0E172A] border-t border-slate-800 p-3.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={inputQuestion}
              onChange={(e) => setInputQuestion(e.target.value)}
              placeholder={`Ask a question about ${selectedTopic}... (e.g. Why does my recursive base case fail?)`}
              disabled={isLoading}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={!inputQuestion.trim() || isLoading}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/30 transition-all shrink-0 active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Ask Tutor</span>
          </button>
        </form>
        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2 px-1">
          <span>Supported by Gemini AI pedagogical reasoning</span>
          <span className="text-slate-400">Press Enter to send</span>
        </div>
      </div>

    </div>
  );
};
