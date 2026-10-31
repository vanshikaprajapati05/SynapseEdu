import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  ChevronRight, 
  ChevronLeft, 
  Layers, 
  Cpu, 
  Code2, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Zap
} from 'lucide-react';

interface StackFrame {
  id: number;
  funcName: string;
  args: Record<string, any>;
  returnValue?: any;
  status: 'active' | 'waiting' | 'returning' | 'popped';
  description: string;
  codeLine: number;
}

interface StepData {
  stepNumber: number;
  explanation: string;
  activeLine: number;
  stack: StackFrame[];
  consoleOutput: string[];
  memoryBytes: number;
}

const ALGORITHMS = {
  factorial: {
    name: 'Recursive Factorial Stack Frames',
    code: `1: long long fact(int n) {
2:   if (n <= 1) {
3:     return 1; // Base case
4:   }
5:   long long sub = fact(n - 1);
6:   return n * sub;
7: }`,
    steps: [
      {
        stepNumber: 1,
        explanation: 'Initial call fact(3) is invoked from main(). A new Activation Record is allocated on the Stack.',
        activeLine: 1,
        memoryBytes: 64,
        consoleOutput: ['> Starting fact(3)...'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'active', codeLine: 1, description: 'Allocated Frame #1: n = 3' }
        ]
      },
      {
        stepNumber: 2,
        explanation: 'Testing base condition (n <= 1). Since 3 > 1, the condition is false. Prepare recursive call fact(2).',
        activeLine: 2,
        memoryBytes: 64,
        consoleOutput: ['> Starting fact(3)...', '  -> Checking: (3 <= 1) is False'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'active', codeLine: 2, description: 'Evaluating base condition' }
        ]
      },
      {
        stepNumber: 3,
        explanation: 'Executing fact(n-1) -> fact(2). Frame #1 pauses and waits for Frame #2 to return.',
        activeLine: 5,
        memoryBytes: 128,
        consoleOutput: ['> Starting fact(3)...', '  -> Checking: (3 <= 1) is False', '  -> Pushing Frame #2: fact(2)'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(2)' },
          { id: 2, funcName: 'fact(2)', args: { n: 2 }, status: 'active', codeLine: 1, description: 'Allocated Frame #2: n = 2' }
        ]
      },
      {
        stepNumber: 4,
        explanation: 'Inside Frame #2: Testing (2 <= 1) is false. Invoking recursive call fact(1). Frame #2 pauses.',
        activeLine: 5,
        memoryBytes: 192,
        consoleOutput: ['> Starting fact(3)...', '  -> Checking: (3 <= 1) is False', '  -> Pushing Frame #2: fact(2)', '  -> Pushing Frame #3: fact(1)'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(2)' },
          { id: 2, funcName: 'fact(2)', args: { n: 2 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(1)' },
          { id: 3, funcName: 'fact(1)', args: { n: 1 }, status: 'active', codeLine: 1, description: 'Allocated Frame #3: n = 1' }
        ]
      },
      {
        stepNumber: 5,
        explanation: 'BASE CASE REACHED! Inside Frame #3: (1 <= 1) is True! Function returns 1 and Frame #3 is popped.',
        activeLine: 3,
        memoryBytes: 192,
        consoleOutput: ['> Starting fact(3)...', '  -> fact(1) hits base case: returns 1'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(2)' },
          { id: 2, funcName: 'fact(2)', args: { n: 2 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(1)' },
          { id: 3, funcName: 'fact(1)', args: { n: 1 }, returnValue: 1, status: 'returning', codeLine: 3, description: 'Returning value 1 to Frame #2' }
        ]
      },
      {
        stepNumber: 6,
        explanation: 'Frame #3 deallocated. Frame #2 resumes: receives sub = 1. Computes 2 * 1 = 2, returns 2 and pops.',
        activeLine: 6,
        memoryBytes: 128,
        consoleOutput: ['> Starting fact(3)...', '  -> fact(1) returns 1', '  -> Frame #2 computes: 2 * 1 = 2'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, status: 'waiting', codeLine: 5, description: 'Paused: Waiting for fact(2)' },
          { id: 2, funcName: 'fact(2)', args: { n: 2 }, returnValue: 2, status: 'returning', codeLine: 6, description: 'Returning value 2 to Frame #1' }
        ]
      },
      {
        stepNumber: 7,
        explanation: 'Frame #2 deallocated. Frame #1 resumes: receives sub = 2. Computes 3 * 2 = 6. Returns 6 to main()!',
        activeLine: 6,
        memoryBytes: 64,
        consoleOutput: ['> Starting fact(3)...', '  -> fact(1) returns 1', '  -> fact(2) returns 2', '  -> Frame #1 computes: 3 * 2 = 6', '✓ Final Result: 6 (Call Stack fully unwound)'],
        stack: [
          { id: 1, funcName: 'fact(3)', args: { n: 3 }, returnValue: 6, status: 'returning', codeLine: 6, description: 'Final Result: 6 returned' }
        ]
      }
    ] as StepData[]
  },
  fibonacci: {
    name: 'Fibonacci Tree Branching Recursion',
    code: `1: int fib(int n) {
2:   if (n <= 1) return n;
3:   int left = fib(n - 1);
4:   int right = fib(n - 2);
5:   return left + right;
6: }`,
    steps: [
      {
        stepNumber: 1,
        explanation: 'Call fib(3) initiated. Stack Frame #1 allocated.',
        activeLine: 1,
        memoryBytes: 64,
        consoleOutput: ['> Invoking fib(3)...'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'active', codeLine: 1, description: 'Root Frame: fib(3)' }
        ]
      },
      {
        stepNumber: 2,
        explanation: 'Frame #1 calls left child: fib(2). Frame #1 waits.',
        activeLine: 3,
        memoryBytes: 128,
        consoleOutput: ['> Invoking fib(3)...', '  -> Calling fib(2)...'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'waiting', codeLine: 3, description: 'Waiting for left branch' },
          { id: 2, funcName: 'fib(2)', args: { n: 2 }, status: 'active', codeLine: 1, description: 'Left Branch: fib(2)' }
        ]
      },
      {
        stepNumber: 3,
        explanation: 'Frame #2 calls left child: fib(1). Hits base case, returns 1.',
        activeLine: 2,
        memoryBytes: 192,
        consoleOutput: ['> Invoking fib(3)...', '  -> Calling fib(2)...', '    -> fib(1) returns 1 (Base Case)'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'waiting', codeLine: 3, description: 'Waiting for left branch' },
          { id: 2, funcName: 'fib(2)', args: { n: 2 }, status: 'waiting', codeLine: 3, description: 'Waiting for fib(1)' },
          { id: 3, funcName: 'fib(1)', args: { n: 1 }, returnValue: 1, status: 'returning', codeLine: 2, description: 'Base case returns 1' }
        ]
      },
      {
        stepNumber: 4,
        explanation: 'Frame #2 now evaluates right child: fib(0). Hits base case, returns 0.',
        activeLine: 4,
        memoryBytes: 192,
        consoleOutput: ['> Invoking fib(3)...', '    -> fib(1) = 1', '    -> fib(0) = 0 (Base Case)'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'waiting', codeLine: 3, description: 'Waiting for left branch' },
          { id: 2, funcName: 'fib(2)', args: { n: 2 }, status: 'waiting', codeLine: 4, description: 'Waiting for fib(0)' },
          { id: 4, funcName: 'fib(0)', args: { n: 0 }, returnValue: 0, status: 'returning', codeLine: 2, description: 'Base case returns 0' }
        ]
      },
      {
        stepNumber: 5,
        explanation: 'Frame #2 sums: left (1) + right (0) = 1. Returns 1 to Frame #1 and pops.',
        activeLine: 5,
        memoryBytes: 128,
        consoleOutput: ['> Invoking fib(3)...', '  -> fib(2) resolves to 1 + 0 = 1'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'waiting', codeLine: 3, description: 'Waiting for right branch' },
          { id: 2, funcName: 'fib(2)', args: { n: 2 }, returnValue: 1, status: 'returning', codeLine: 5, description: 'Returns 1 to Frame #1' }
        ]
      },
      {
        stepNumber: 6,
        explanation: 'Frame #1 now executes right branch: fib(1). Base case returns 1.',
        activeLine: 4,
        memoryBytes: 128,
        consoleOutput: ['> Invoking fib(3)...', '  -> fib(2) = 1', '  -> Calling right branch fib(1) = 1'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, status: 'waiting', codeLine: 4, description: 'Waiting for fib(1)' },
          { id: 5, funcName: 'fib(1)', args: { n: 1 }, returnValue: 1, status: 'returning', codeLine: 2, description: 'Right branch returns 1' }
        ]
      },
      {
        stepNumber: 7,
        explanation: 'Frame #1 computes total: left (1) + right (1) = 2. Entire recursion tree resolved!',
        activeLine: 5,
        memoryBytes: 64,
        consoleOutput: ['> Invoking fib(3)...', '✓ fib(3) computes: 1 + 1 = 2 (Execution Complete)'],
        stack: [
          { id: 1, funcName: 'fib(3)', args: { n: 3 }, returnValue: 2, status: 'returning', codeLine: 5, description: 'Final Result: 2' }
        ]
      }
    ] as StepData[]
  }
};

export const AlgorithmVisualizer: React.FC = () => {
  const [selectedAlgoKey, setSelectedAlgoKey] = useState<'factorial' | 'fibonacci'>('factorial');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const algo = ALGORITHMS[selectedAlgoKey];
  const currentStep = algo.steps[currentStepIndex] || algo.steps[0];

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= algo.steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 1800);
    }
    return () => clearInterval(timer);
  }, [isPlaying, algo.steps.length]);

  const handleAlgoChange = (key: 'factorial' | 'fibonacci') => {
    setSelectedAlgoKey(key);
    setCurrentStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="bg-[#0B111E] rounded-2xl border border-slate-800 p-6 shadow-2xl space-y-6">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              <Cpu className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-white tracking-tight">
              Interactive Call Stack & Memory Frame Visualizer
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold">
              Pedagogy Engine
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Step through recursive call stack activation records in real-time to master memory allocations and unwinding.
          </p>
        </div>

        {/* Algorithm Preset Selector */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleAlgoChange('factorial')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all border ${
              selectedAlgoKey === 'factorial'
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            Factorial Recursion
          </button>
          <button
            onClick={() => handleAlgoChange('fibonacci')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all border ${
              selectedAlgoKey === 'fibonacci'
                ? 'bg-indigo-600 text-white border-indigo-400 shadow-md shadow-indigo-600/30'
                : 'bg-slate-900 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            Fibonacci Branching Tree
          </button>
        </div>
      </div>

      {/* Main Visualizer Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Code Window with Active Line Highlight (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Code2 className="w-3.5 h-3.5 text-indigo-400" />
              Source Code (C++ / Python equivalent)
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Line: {currentStep.activeLine}
            </span>
          </div>

          <div className="bg-[#050811] rounded-xl border border-slate-800 p-4 font-mono text-xs overflow-x-auto shadow-inner">
            {algo.code.split('\n').map((line, idx) => {
              const lineNum = idx + 1;
              const isCurrentLine = lineNum === currentStep.activeLine;
              return (
                <div
                  key={idx}
                  className={`px-2 py-0.5 rounded transition-colors flex items-center gap-2 ${
                    isCurrentLine 
                      ? 'bg-indigo-600/30 text-indigo-200 border-l-2 border-indigo-400 font-bold' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="w-5 text-right text-slate-600 select-none text-[11px]">{lineNum}</span>
                  <span className="whitespace-pre">{line.replace(/^\d+:\s*/, '')}</span>
                </div>
              );
            })}
          </div>

          {/* Console Output Log */}
          <div className="bg-[#050811] rounded-xl border border-slate-800 p-3.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 border-b border-slate-800 pb-1.5">
              <span>Standard Execution Stream</span>
              <span className="text-emerald-400">RAM: {currentStep.memoryBytes} bytes</span>
            </div>
            <div className="font-mono text-[11px] space-y-1 max-h-28 overflow-y-auto">
              {currentStep.consoleOutput.map((msg, i) => (
                <p key={i} className={msg.includes('✓') ? 'text-emerald-300 font-bold' : msg.includes('->') ? 'text-cyan-300' : 'text-slate-300'}>
                  {msg}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Physical Call Stack Diagram & Frame Inspection (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              Runtime Stack Memory (Top of Stack Grows Downward)
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Depth: {currentStep.stack.length} frame(s)
            </span>
          </div>

          {/* The Physical Call Stack Animation Box */}
          <div className="min-h-[220px] bg-[#050811] rounded-xl border border-slate-800 p-4 flex flex-col justify-end gap-2.5">
            {currentStep.stack.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 font-mono py-12">
                Stack Empty: Program Execution Finished
              </div>
            ) : (
              [...currentStep.stack].reverse().map((frame, reverseIdx) => {
                const isTopFrame = reverseIdx === 0;
                return (
                  <div
                    key={frame.id}
                    className={`p-3.5 rounded-xl border transition-all duration-300 animate-in fade-in slide-in-from-top-1 ${
                      isTopFrame
                        ? frame.status === 'returning'
                          ? 'bg-emerald-950/40 border-emerald-500/50 shadow-lg shadow-emerald-950/50'
                          : 'bg-indigo-950/50 border-indigo-400 shadow-lg shadow-indigo-950/50'
                        : 'bg-slate-900/80 border-slate-800 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          isTopFrame ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400'
                        }`}>
                          Frame #{frame.id}
                        </span>
                        <span className="font-mono text-sm font-bold text-white">
                          {frame.funcName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {frame.returnValue !== undefined && (
                          <span className="text-[11px] font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                            return {frame.returnValue}
                          </span>
                        )}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                          frame.status === 'active'
                            ? 'bg-indigo-500/20 text-indigo-300'
                            : frame.status === 'waiting'
                            ? 'bg-amber-500/20 text-amber-300'
                            : 'bg-emerald-500/20 text-emerald-300'
                        }`}>
                          {frame.status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-300">
                      <span className="font-mono text-slate-400">{frame.description}</span>
                      <span className="font-mono text-slate-500 text-[10px]">PC: Line {frame.codeLine}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* AI Step Explainer Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/60 to-[#0A0F1D] border border-indigo-500/30 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-indigo-200">
                  Step {currentStep.stepNumber} of {algo.steps.length}: Pedagogical Trace
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {currentStep.explanation}
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Control Bar: Stepping Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentStepIndex(0)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Reset to Step 1"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
            disabled={currentStepIndex === 0}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Prev Step</span>
          </button>

          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-indigo-600/30 cursor-pointer transition-all"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Auto Play'}</span>
          </button>

          <button
            onClick={() => setCurrentStepIndex((prev) => Math.min(algo.steps.length - 1, prev + 1))}
            disabled={currentStepIndex >= algo.steps.length - 1}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 hover:text-white hover:bg-slate-800 disabled:opacity-40 text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5">
          {algo.steps.map((_, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCurrentStepIndex(idx);
                setIsPlaying(false);
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === currentStepIndex
                  ? 'w-6 bg-indigo-500'
                  : idx < currentStepIndex
                  ? 'w-2 bg-indigo-800'
                  : 'w-2 bg-slate-800 hover:bg-slate-700'
              }`}
              title={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>
      </div>

    </div>
  );
};
