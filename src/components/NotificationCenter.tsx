import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  X, 
  Check, 
  CheckCheck, 
  CalendarCheck, 
  Radio, 
  AlertTriangle, 
  FileText, 
  Award,
  Sparkles
} from 'lucide-react';
import { fetchActivityFeed, ActivityFeedItem } from '../services/firestoreService';

interface NotificationCenterProps {
  onOpenLeaveModal?: () => void;
  onOpenPollModal?: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({
  onOpenLeaveModal,
  onOpenPollModal,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activities, setActivities] = useState<ActivityFeedItem[]>([
    {
      id: 'n-1',
      type: 'leave_request',
      title: 'Aarav Sharma submitted an absence excuse',
      description: 'Medical leave requested for Lecture 7: Recursion & Stack Frames.',
      timestamp: '5m ago',
      severity: 'warning',
    },
    {
      id: 'n-2',
      type: 'poll_vote',
      title: 'Live In-Class Poll Activity',
      description: '32 students participated in the Recursive Call Stack poll.',
      timestamp: '18m ago',
      severity: 'info',
    },
    {
      id: 'n-3',
      type: 'exit_ticket',
      title: 'Negative Concept Sentiment Alert',
      description: 'Priya Patel reported confusion regarding AVL tree double rotations.',
      timestamp: '42m ago',
      severity: 'warning',
    },
  ]);
  const [unreadCount, setUnreadCount] = useState(3);

  useEffect(() => {
    fetchActivityFeed().then((acts) => {
      if (acts.length > 0) {
        setActivities(acts);
        setUnreadCount(acts.length);
      }
    });

    const interval = setInterval(() => {
      fetchActivityFeed().then((acts) => {
        if (acts.length > 0) {
          setActivities(acts);
        }
      });
    }, 20000);

    return () => clearInterval(interval);
  }, []);

  const handleMarkAllRead = () => {
    setUnreadCount(0);
  };

  const getIcon = (type: ActivityFeedItem['type']) => {
    switch (type) {
      case 'leave_request':
        return <CalendarCheck className="w-4 h-4 text-amber-400" />;
      case 'poll_vote':
      case 'new_poll':
        return <Radio className="w-4 h-4 text-indigo-400" />;
      case 'exit_ticket':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'marksheet_update':
        return <Award className="w-4 h-4 text-emerald-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) setUnreadCount(0);
        }}
        className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer relative"
        title="Live System Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[9px] font-bold text-white shadow-sm font-mono animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div 
          className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0E1526] border border-slate-700/80 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-3"
          onMouseLeave={() => setIsOpen(false)}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-indigo-400" />
              <span className="text-xs font-bold text-white">Real-Time Telemetry Feed</span>
            </div>
            
            <button
              onClick={handleMarkAllRead}
              className="text-[10px] text-slate-400 hover:text-indigo-300 cursor-pointer flex items-center gap-1 font-medium"
            >
              <CheckCheck className="w-3 h-3" />
              <span>Mark all read</span>
            </button>
          </div>

          {/* Activities List */}
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1 custom-scrollbar">
            {activities.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 font-mono">
                No new notifications
              </div>
            ) : (
              activities.map((act) => (
                <div 
                  key={act.id}
                  onClick={() => {
                    if (act.type === 'leave_request' && onOpenLeaveModal) {
                      onOpenLeaveModal();
                      setIsOpen(false);
                    } else if ((act.type === 'poll_vote' || act.type === 'new_poll') && onOpenPollModal) {
                      onOpenPollModal();
                      setIsOpen(false);
                    }
                  }}
                  className="p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 transition-all cursor-pointer space-y-1 group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="p-1 rounded-lg bg-slate-950 border border-slate-800 shrink-0">
                        {getIcon(act.type)}
                      </div>
                      <span className="text-xs font-bold text-white group-hover:text-indigo-300 transition-colors truncate">
                        {act.title}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono shrink-0">
                      {act.timestamp}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 pl-7 line-clamp-2 leading-relaxed">
                    {act.description}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
            <span>● Connected to Cloud Firestore Stream</span>
            <span className="text-indigo-400 font-medium">Auto-refreshed</span>
          </div>

        </div>
      )}
    </div>
  );
};
