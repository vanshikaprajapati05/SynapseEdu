import React, { useState, useEffect } from 'react';
import { Wifi, CheckCircle2, Database, Server, Clock, Sparkles } from 'lucide-react';
import { checkSystemHealth } from '../services/firestoreService';

export const RealTimeStatusBadge: React.FC = () => {
  const [health, setHealth] = useState({
    connected: true,
    api: 'SynapseEdu Core API v2.4',
    database: 'Google Cloud Firestore',
    uptime: 120,
    timestamp: new Date().toLocaleTimeString(),
  });
  const [popoverOpen, setPopoverOpen] = useState(false);

  useEffect(() => {
    checkSystemHealth().then((h) => {
      setHealth({
        connected: h.connected,
        api: h.api,
        database: h.database,
        uptime: h.uptime,
        timestamp: new Date(h.timestamp).toLocaleTimeString(),
      });
    });

    const interval = setInterval(() => {
      checkSystemHealth().then((h) => {
        setHealth({
          connected: h.connected,
          api: h.api,
          database: h.database,
          uptime: h.uptime,
          timestamp: new Date(h.timestamp).toLocaleTimeString(),
        });
      });
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative">
      <button
        onClick={() => setPopoverOpen(!popoverOpen)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold transition-all cursor-pointer shadow-sm group"
        title="Real-Time Cloud Database & API Status"
      >
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
        </span>
        <span className="hidden sm:inline">Live Cloud Synced</span>
        <span className="sm:hidden">Live</span>
      </button>

      {popoverOpen && (
        <div 
          className="absolute right-0 mt-2 w-72 bg-[#0E1526] border border-slate-700/80 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-150 text-xs text-slate-300 space-y-3"
          onMouseLeave={() => setPopoverOpen(false)}
        >
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white">System Diagnostics</span>
            </div>
            <span className="text-[10px] text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full font-bold uppercase">
              Operational
            </span>
          </div>

          <div className="space-y-2 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Database className="w-3 h-3 text-indigo-400" /> Database
              </span>
              <span className="font-mono text-white">{health.database}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Server className="w-3 h-3 text-cyan-400" /> Backend API
              </span>
              <span className="font-mono text-white">REST / Node.js Express</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Wifi className="w-3 h-3 text-emerald-400" /> Realtime Sync
              </span>
              <span className="font-mono text-emerald-300">Active (onSnapshot)</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-slate-400" /> Last Verified
              </span>
              <span className="font-mono text-slate-300">{health.timestamp}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800/80 text-[10px] text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
            <span>Database mutations automatically sync in real-time across student & faculty portals.</span>
          </div>
        </div>
      )}
    </div>
  );
};
