import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  UserPlus, 
  Flag, 
  CheckCircle2, 
  Search,
  Sparkles
} from 'lucide-react';
import { Student } from '../data/mockData';

interface FlagStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onFlagStudent: (studentId: string, riskReason: string, riskLevel: 'High' | 'Moderate') => void;
}

export const FlagStudentModal: React.FC<FlagStudentModalProps> = ({
  isOpen,
  onClose,
  students,
  onFlagStudent,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [riskReason, setRiskReason] = useState('Sudden drop on Quiz 5 (Recursion & Call Stack Frames)');
  const [riskLevel, setRiskLevel] = useState<'High' | 'Moderate'>('High');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = additionalNotes.trim() ? `${riskReason} - Note: ${additionalNotes}` : riskReason;
    onFlagStudent(selectedStudentId, finalReason, riskLevel);
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
    }, 1200);
  };

  const selectedStudent = students.find(s => s.id === selectedStudentId);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div 
        className="bg-[#0E1526] border border-slate-700/80 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="flag-student-title"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Student Flagged for Priority Review!</h3>
            <p className="text-xs text-slate-300">
              {selectedStudent?.name} has been added to the active At-Risk intervention cohort with priority routing.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <Flag className="w-4 h-4" />
              </div>
              <h3 id="flag-student-title" className="text-base font-bold text-white">
                Flag Student for Pedagogical Review
              </h3>
            </div>
            <p className="text-xs text-slate-400">
              Manually flag a student to trigger proactive teaching assistant follow-up and include them in personalized remediation plans.
            </p>

            <div className="space-y-3 pt-2">
              {/* Student Picker */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Select Student
                </label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {students.map((std) => (
                    <option key={std.id} value={std.id}>
                      {std.name} ({std.email}) — Current Risk: {std.riskScore}%
                    </option>
                  ))}
                </select>
              </div>

              {/* Severity Level */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Intervention Urgency
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRiskLevel('High')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      riskLevel === 'High'
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/50 shadow-sm'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    High Priority (&lt; 48h Outreach)
                  </button>

                  <button
                    type="button"
                    onClick={() => setRiskLevel('Moderate')}
                    className={`py-2 px-3 rounded-lg text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      riskLevel === 'Moderate'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-sm'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    Moderate Watchlist
                  </button>
                </div>
              </div>

              {/* Primary Concern Reason */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Primary Trigger Reason
                </label>
                <select
                  value={riskReason}
                  onChange={(e) => setRiskReason(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Sudden drop on Quiz 5 (Recursion & Call Stack Frames)">
                    Sudden drop on Quiz 5 (Recursion & Call Stack Frames)
                  </option>
                  <option value="Consecutive unexcused absences in past 2 lab recitations">
                    Consecutive unexcused absences in past 2 lab recitations
                  </option>
                  <option value="Negative exit ticket reflection & distress signal">
                    Negative exit ticket reflection & distress signal
                  </option>
                  <option value="Late submission with incomplete memory deallocation tests">
                    Late submission with incomplete memory deallocation tests
                  </option>
                  <option value="Observed complete disengagement during in-class live code tracing">
                    Observed complete disengagement during in-class live code tracing
                  </option>
                </select>
              </div>

              {/* Additional Teacher Note */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  Optional Teacher Observation / Context
                </label>
                <textarea
                  rows={3}
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                  placeholder="e.g. Student approached after class expressing anxiety about the midterm exam timeline..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-md shadow-rose-950/40"
              >
                <Flag className="w-3.5 h-3.5" />
                Confirm & Flag Student
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
