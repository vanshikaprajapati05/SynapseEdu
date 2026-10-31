import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  FileText, 
  CheckCircle2, 
  Copy, 
  Check, 
  Download, 
  Printer, 
  BookOpen,
  HelpCircle,
  GraduationCap
} from 'lucide-react';
import { CourseData } from '../data/mockData';

interface ExamGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: CourseData;
}

export const ExamGeneratorModal: React.FC<ExamGeneratorModalProps> = ({
  isOpen,
  onClose,
  course,
}) => {
  const [examType, setExamType] = useState<'midterm' | 'quiz' | 'gate'>('midterm');
  const [targetTopic, setTargetTopic] = useState('Recursion, Activation Frames & Balanced Search Trees');
  const [bloomLevel, setBloomLevel] = useState('Analysis & Evaluation (Higher Order Thinking)');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const [generatedPaper, setGeneratedPaper] = useState<{
    title: string;
    courseCode: string;
    duration: string;
    totalMarks: number;
    sections: {
      name: string;
      instructions: string;
      questions: {
        id: number;
        text: string;
        marks: number;
        bloomTaxonomy: string;
        solution: string;
        markingRubric: string;
      }[];
    }[];
  }>({
    title: 'Mid-Semester Diagnostic & Summative Examination',
    courseCode: 'CS 201: Data Structures & Algorithms',
    duration: '90 Minutes',
    totalMarks: 50,
    sections: [
      {
        name: 'Section A: Conceptual Mechanics & Trace Analysis',
        instructions: 'Answer all questions. Each question carries 5 marks.',
        questions: [
          {
            id: 1,
            text: 'Draw the activation records on the Call Stack for fact(3) showing the Program Counter, parameters, and return addresses at the moment the base case is reached.',
            marks: 5,
            bloomTaxonomy: 'Analysis (Level 4)',
            solution: 'Frame 1: fact(3) [n=3, ret=main], Frame 2: fact(2) [n=2, ret=L5], Frame 3: fact(1) [n=1, ret=L5]. Stack depth is 3 frames. Base condition n<=1 evaluates to true.',
            markingRubric: '2 marks for correct frame count, 2 marks for variable values, 1 mark for base case identification.',
          },
          {
            id: 2,
            text: 'Given an AVL tree with root node 20 and right child 30, insert node 25. Identify the imbalance case and specify the exact double-rotation steps.',
            marks: 5,
            bloomTaxonomy: 'Application (Level 3)',
            solution: 'Right-Left (RL) Case. Step 1: Right rotation on node 30 (child). Step 2: Left rotation on node 20 (root). Node 25 becomes the new balanced root.',
            markingRubric: '2 marks for identifying RL case, 3 marks for correct resulting tree diagram.',
          }
        ]
      },
      {
        name: 'Section B: Algorithmic Design & Optimization',
        instructions: 'Answer both questions. Each question carries 20 marks.',
        questions: [
          {
            id: 3,
            text: 'Design an algorithm in C++ to find the single missing number in an array of n-1 integers ranging from 1 to n in O(n) time and O(1) auxiliary space without integer overflow.',
            marks: 20,
            bloomTaxonomy: 'Synthesis (Level 5)',
            solution: 'Use bitwise XOR trick: xor_all = (1^2^...^n) ^ (arr[0]^arr[1]^...^arr[n-2]). Duplicate pairs cancel to 0 via XOR properties, leaving the unique missing value.',
            markingRubric: '8 marks for correct bitwise XOR logic, 6 marks for space/time complexity proof, 6 marks for edge case handling.',
          }
        ]
      }
    ]
  });

  if (!isOpen) return null;

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGeneratedPaper({
        title: `${examType.toUpperCase()} Exam Blueprint: ${course.title}`,
        courseCode: course.code,
        duration: examType === 'quiz' ? '30 Minutes' : '120 Minutes',
        totalMarks: examType === 'quiz' ? 20 : 60,
        sections: [
          {
            name: 'Section A: Analytical Core Questions',
            instructions: 'All questions compulsory.',
            questions: [
              {
                id: 1,
                text: `State the recurrence relation for divide-and-conquer on ${targetTopic} and solve using Master Theorem Case 2.`,
                marks: 10,
                bloomTaxonomy: bloomLevel,
                solution: 'T(n) = 2T(n/2) + O(n). Since log_b(a) = log_2(2) = 1, and f(n) = Theta(n^1), Case 2 applies. T(n) = Theta(n log n).',
                markingRubric: '4 marks for relation, 4 marks for Master Theorem match, 2 marks for boundary condition.',
              },
              {
                id: 2,
                text: `Illustrate with a memory diagram how memory fragmentation differs between an array of pointer handles and contiguous vector buffers.`,
                marks: 10,
                bloomTaxonomy: 'Analysis (Level 4)',
                solution: 'Contiguous vectors maximize L1 cache line spatial locality. Pointer-based indirections incur pointer chasing and heap fragmentation penalties.',
                markingRubric: '5 marks for cache-line explanation, 5 marks for diagram clarity.',
              }
            ]
          }
        ]
      });
    }, 1200);
  };

  const handleCopy = () => {
    const text = JSON.stringify(generatedPaper, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-[#0E1526] border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-[#0A0E1A] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 p-[1px]">
              <div className="w-full h-full bg-[#0E1526] rounded-[11px] flex items-center justify-center text-indigo-400">
                <GraduationCap className="w-5 h-5" />
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-white">AI Exam Paper & Rubric Studio</h2>
              <p className="text-xs text-slate-400">Auto-generate university exams, PYQ variants, and grading keys aligned with Bloom's Taxonomy</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Controls Bar */}
        <div className="p-4 bg-slate-900/60 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="text-slate-400 font-semibold block mb-1">Assessment Format</label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="midterm">Midterm Examination (50 Marks)</option>
              <option value="quiz">Diagnostic Quiz (20 Marks)</option>
              <option value="gate">GATE / Competitive Challenge Paper</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 font-semibold block mb-1">Curriculum Topic Focus</label>
            <select
              value={targetTopic}
              onChange={(e) => setTargetTopic(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Recursion & Stack Frames">Recursion & Activation Records</option>
              <option value="Balanced Trees & AVL Rotations">Balanced Trees & AVL Rotations</option>
              <option value="Graph Traversal & Dijkstra">Graph Traversal & Shortest Paths</option>
              <option value="Dynamic Programming Invariants">Dynamic Programming Invariants</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-600/30 transition-all"
            >
              <Sparkles className="w-4 h-4 text-cyan-300" />
              <span>{isGenerating ? 'Synthesizing Questions...' : 'Generate New Paper'}</span>
            </button>
          </div>
        </div>

        {/* Generated Paper Preview */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[#080D18] custom-scrollbar">
          
          {/* Exam Header Sheet */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-center space-y-2 shadow-inner">
            <span className="text-[11px] font-mono uppercase tracking-widest text-indigo-400 font-bold block">
              Department of Computer Science & Engineering
            </span>
            <h3 className="text-lg font-extrabold text-white tracking-tight">
              {generatedPaper.title}
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono text-slate-400 pt-1">
              <span>Course: <strong className="text-slate-200">{generatedPaper.courseCode}</strong></span>
              <span>•</span>
              <span>Time Allowed: <strong className="text-slate-200">{generatedPaper.duration}</strong></span>
              <span>•</span>
              <span>Max Marks: <strong className="text-slate-200">{generatedPaper.totalMarks}</strong></span>
            </div>
          </div>

          {/* Sections & Questions */}
          <div className="space-y-6">
            {generatedPaper.sections.map((sec, sIdx) => (
              <div key={sIdx} className="space-y-4">
                <div className="border-b border-slate-800 pb-2">
                  <h4 className="text-sm font-bold text-white">{sec.name}</h4>
                  <p className="text-xs text-slate-400 italic">{sec.instructions}</p>
                </div>

                <div className="space-y-4">
                  {sec.questions.map((q) => (
                    <div key={q.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-2.5">
                          <span className="text-xs font-mono font-bold text-indigo-400">Q{q.id}.</span>
                          <p className="text-xs text-white leading-relaxed font-medium">{q.text}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                            [{q.marks} Marks]
                          </span>
                        </div>
                      </div>

                      {/* Solution & Marking Scheme Accordion */}
                      <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/80 space-y-2 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                            Model Solution:
                          </span>
                          <p className="text-slate-300 font-mono text-[11px] mt-0.5 leading-relaxed">
                            {q.solution}
                          </p>
                        </div>
                        <div className="pt-1.5 border-t border-slate-800/80">
                          <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                            Evaluator Marking Rubric:
                          </span>
                          <p className="text-slate-400 text-[11px] mt-0.5">
                            {q.markingRubric}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0A0E1A] border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied JSON' : 'Copy Question Paper'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" />
              <span>Print Format</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl btn-primary text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
