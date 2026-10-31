import React, { useState } from 'react';
import { 
  X, 
  CalendarCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertTriangle, 
  FileText,
  Check,
  Building
} from 'lucide-react';
import { AttendanceRequestRecord, reviewAttendanceLeaveRequest } from '../services/firestoreService';
import { AvatarBadge } from './AvatarBadge';

interface ReviewLeaveRequestsModalProps {
  isOpen: boolean;
  onClose: () => void;
  requests: AttendanceRequestRecord[];
  onUpdateRequest: (id: string, status: 'Approved' | 'Rejected') => void;
}

export const ReviewLeaveRequestsModal: React.FC<ReviewLeaveRequestsModalProps> = ({
  isOpen,
  onClose,
  requests,
  onUpdateRequest,
}) => {
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleAction = async (id: string, status: 'Approved' | 'Rejected') => {
    setProcessingId(id);
    try {
      await reviewAttendanceLeaveRequest(id, status);
      onUpdateRequest(id, status);
      setFeedbackNotice(`Request has been marked as ${status}. Updated in cloud database.`);
      setTimeout(() => setFeedbackNotice(null), 3500);
    } catch (err) {
      console.error('Error reviewing request:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'Pending');
  const pastRequests = requests.filter(r => r.status !== 'Pending');

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-[#0E1526] border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-800 bg-[#0A0E1A] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Student Attendance Excuse Requests</h2>
              <p className="text-xs text-slate-400">Review, approve, or reject student absence justifications in real-time</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        {feedbackNotice && (
          <div className="mx-5 mt-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{feedbackNotice}</span>
          </div>
        )}

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 custom-scrollbar">
          
          {/* Pending Requests Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                <span>Pending Review</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-mono">
                  {pendingRequests.length} pending
                </span>
              </h3>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800/80 text-center text-xs text-slate-400">
                <Check className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                All pending leave requests have been reviewed and resolved!
              </div>
            ) : (
              pendingRequests.map((req, index) => (
                <div 
                  key={req.id ? `pending-${req.id}-${index}` : `pending-idx-${index}`} 
                  className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AvatarBadge name={req.studentName} size="sm" />
                      <div>
                        <h4 className="text-sm font-bold text-white">{req.studentName}</h4>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Lecture {req.lectureNumber}: {req.lectureTopic || 'DSA Session'}
                        </span>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30 uppercase tracking-wide">
                      Pending
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 bg-slate-950/80 p-3 rounded-lg border border-slate-800 italic">
                    "{req.reason}"
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-500 font-mono">
                      Submitted: {new Date(req.submittedAt).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleAction(req.id, 'Rejected')}
                        disabled={processingId === req.id}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold cursor-pointer transition-colors"
                      >
                        Reject Leave
                      </button>
                      <button
                        onClick={() => handleAction(req.id, 'Approved')}
                        disabled={processingId === req.id}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer shadow-md shadow-emerald-600/30 transition-all flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{processingId === req.id ? 'Saving...' : 'Approve & Excuse'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Past Resolved Requests */}
          {pastRequests.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Recent Decisions ({pastRequests.length})
              </h3>

              <div className="space-y-2">
                {pastRequests.map((req, index) => (
                  <div 
                    key={req.id ? `past-${req.id}-${index}` : `past-idx-${index}`} 
                    className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <span className="font-bold text-slate-200">{req.studentName}</span>
                      <span className="text-slate-400 ml-2">Lecture {req.lectureNumber}</span>
                      <p className="text-[11px] text-slate-500 truncate max-w-sm mt-0.5">{req.reason}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      req.status === 'Approved'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0A0E1A] border-t border-slate-800 flex items-center justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl btn-secondary text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
