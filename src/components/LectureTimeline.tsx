import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  AlertTriangle, 
  Sparkles, 
  BrainCircuit, 
  MessageSquare, 
  ChevronRight, 
  ChevronLeft, 
  Calendar, 
  FileText, 
  CheckCircle2, 
  Flame, 
  Users, 
  BarChart3, 
  Share2, 
  ExternalLink, 
  Filter,
  Lightbulb,
  Radio,
  Sliders,
  Zap,
  BookOpen
} from 'lucide-react';
import { 
  LECTURE_SESSIONS, 
  LectureSession, 
  LectureSpike, 
  LectureTimelinePoint 
} from '../data/lectureTimelineData';
import { AvatarBadge } from './AvatarBadge';

interface LectureTimelineProps {
  onScheduleRevision?: (topicName: string) => void;
  onDeployPractice?: (topicName: string) => void;
}

export const LectureTimeline: React.FC<LectureTimelineProps> = ({
  onScheduleRevision,
  onDeployPractice,
}) => {
  // Active selected lecture
  const [selectedLectureId, setSelectedLectureId] = useState<string>('lec-14');
  const lecture: LectureSession = LECTURE_SESSIONS.find((l) => l.id === selectedLectureId) || LECTURE_SESSIONS[0];

  // Current scrubbed minute (from 0 to lecture.durationMinutes)
  const [currentMinute, setCurrentMinute] = useState<number>(18.75); // Default to peak confusion spike
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(2); // 1x, 2x, 5x, 10x
  const [hoveredPoint, setHoveredPoint] = useState<LectureTimelinePoint | null>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'polls' | 'doubts' | 'breakthrough'>('all');
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const timelineSvgRef = useRef<SVGSVGElement | null>(null);

  // Playback timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentMinute((prev) => {
          const next = prev + 0.25 * (playbackSpeed / 2);
          if (next >= lecture.durationMinutes) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }, 100);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, playbackSpeed, lecture.durationMinutes]);

  // Find nearest timeline point for active minute
  const currentPoint: LectureTimelinePoint = 
    lecture.timelinePoints.reduce((prev, curr) => 
      Math.abs(curr.minute - currentMinute) < Math.abs(prev.minute - currentMinute) ? curr : prev
    , lecture.timelinePoints[0]);

  // Find nearest spike or active spike within 2 minutes
  const activeSpike: LectureSpike | undefined = lecture.spikes.find(
    (s) => Math.abs(s.minute - currentMinute) <= 2.5
  ) || lecture.spikes[0];

  // Filtered spikes for badges/pins
  const filteredSpikes = lecture.spikes.filter((s) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'critical') return s.severity === 'critical';
    if (activeFilter === 'polls') return s.type === 'poll_failure';
    if (activeFilter === 'doubts') return s.type === 'doubt_cluster' || s.doubtVolume >= 7;
    if (activeFilter === 'breakthrough') return s.type === 'recovery_boost';
    return true;
  });

  // Format decimal minutes into mm:ss
  const formatTime = (minutes: number) => {
    const mins = Math.floor(minutes);
    const secs = Math.floor((minutes - mins) * 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Jump to specific spike
  const handleJumpToSpike = (spike: LectureSpike) => {
    setCurrentMinute(spike.minute);
    setIsPlaying(false);
  };

  // Next / Previous spike navigation
  const handleNextSpike = () => {
    const futureSpikes = lecture.spikes.filter((s) => s.minute > currentMinute + 0.5);
    if (futureSpikes.length > 0) {
      setCurrentMinute(futureSpikes[0].minute);
    } else {
      setCurrentMinute(lecture.spikes[0].minute);
    }
    setIsPlaying(false);
  };

  const handlePrevSpike = () => {
    const pastSpikes = [...lecture.spikes].reverse().filter((s) => s.minute < currentMinute - 0.5);
    if (pastSpikes.length > 0) {
      setCurrentMinute(pastSpikes[0].minute);
    } else {
      setCurrentMinute(lecture.spikes[lecture.spikes.length - 1].minute);
    }
    setIsPlaying(false);
  };

  // SVG Chart Dimensions
  const svgWidth = 840;
  const svgHeight = 220;
  const paddingX = 40;
  const paddingY = 25;
  const graphWidth = svgWidth - paddingX * 2;
  const graphHeight = svgHeight - paddingY * 2;

  // Scale functions
  const getX = (minute: number) => {
    return paddingX + (minute / lecture.durationMinutes) * graphWidth;
  };

  const getY = (val: number) => {
    // 0 to 100% -> graphHeight to 0
    return paddingY + graphHeight - (val / 100) * graphHeight;
  };

  // Click on SVG to scrub
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!timelineSvgRef.current) return;
    const rect = timelineSvgRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const relativeX = (clickX / rect.width) * svgWidth;
    const boundedX = Math.max(paddingX, Math.min(svgWidth - paddingX, relativeX));
    const newMinute = ((boundedX - paddingX) / graphWidth) * lecture.durationMinutes;
    setCurrentMinute(parseFloat(newMinute.toFixed(2)));
    setIsPlaying(false);
  };

  // Generate SVG path for confusion curve
  const confusionPath = lecture.timelinePoints.reduce((acc, pt, idx) => {
    const x = getX(pt.minute);
    const y = getY(pt.confusion);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  const confusionAreaPath = `${confusionPath} L ${getX(lecture.durationMinutes)} ${paddingY + graphHeight} L ${paddingX} ${paddingY + graphHeight} Z`;

  // Generate SVG path for engagement curve
  const engagementPath = lecture.timelinePoints.reduce((acc, pt, idx) => {
    const x = getX(pt.minute);
    const y = getY(pt.engagement);
    return idx === 0 ? `M ${x} ${y}` : `${acc} L ${x} ${y}`;
  }, '');

  const handleTriggerAction = (spike: LectureSpike) => {
    if (spike.recommendedAction.actionType === 'schedule_revision') {
      if (onScheduleRevision) {
        onScheduleRevision(spike.recommendedAction.topic);
      } else {
        setActionNotice(`Scheduled review session for "${spike.recommendedAction.topic}"`);
        setTimeout(() => setActionNotice(null), 3500);
      }
    } else if (spike.recommendedAction.actionType === 'deploy_practice') {
      if (onDeployPractice) {
        onDeployPractice(spike.recommendedAction.topic);
      } else {
        setActionNotice(`Deployed practice problem pack for "${spike.recommendedAction.topic}"`);
        setTimeout(() => setActionNotice(null), 3500);
      }
    } else {
      setActionNotice(`Clarification summary posted to student announcements.`);
      setTimeout(() => setActionNotice(null), 3500);
    }
  };

  return (
    <div className="rounded-2xl bg-[#0E1526] border border-slate-800 p-6 space-y-6 shadow-xl relative overflow-hidden">
      
      {/* Action Notification Toast */}
      {actionNotice && (
        <div className="absolute top-4 right-4 z-50 bg-indigo-600 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-lg border border-indigo-400/30 flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-indigo-200" />
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Header & Lecture Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <BrainCircuit className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                Interactive Lecture Timeline
                <span className="text-[11px] font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Flame className="w-3 h-3 text-rose-400" /> Confusion Correlator
                </span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pinpoint exact lecture timestamps where student engagement plummeted or confusion spiked
              </p>
            </div>
          </div>
        </div>

        {/* Lecture Session Picker Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
          {LECTURE_SESSIONS.map((lec) => {
            const isSelected = lec.id === selectedLectureId;
            return (
              <button
                key={lec.id}
                onClick={() => {
                  setSelectedLectureId(lec.id);
                  setCurrentMinute(lec.spikes[0]?.minute || 15);
                  setIsPlaying(false);
                }}
                className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm shadow-indigo-500/20'
                    : 'bg-slate-900 hover:bg-slate-800/80 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`} />
                <span>Lec {lec.number}: {lec.title.split(':')[0]}</span>
                <span className="text-[10px] font-mono text-rose-400 bg-rose-950/50 px-1.5 py-0.2 rounded border border-rose-800/40">
                  {lec.peakConfusionTimestamp}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Lecture Metadata Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 text-xs">
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Session</span>
          <span className="font-semibold text-white truncate block">Lecture {lecture.number} ({lecture.date})</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Duration</span>
          <span className="font-semibold text-slate-200 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" /> {lecture.durationMinutes} mins
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Cohort Attendance</span>
          <span className="font-semibold text-emerald-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" /> {lecture.attendanceRate}%
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Avg Engagement</span>
          <span className="font-semibold text-cyan-400">{lecture.avgEngagement}%</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Critical Spike</span>
          <span className="font-semibold text-rose-400 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> {lecture.peakConfusionTimestamp}
          </span>
        </div>
        <div>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Live Doubts Logged</span>
          <span className="font-semibold text-amber-400 flex items-center gap-1">
            <MessageSquare className="w-3.5 h-3.5" /> {lecture.totalDoubtsLogged} queries
          </span>
        </div>
      </div>

      {/* Timeline Controls & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        
        {/* Playback & Scrubbing Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 transition-colors cursor-pointer text-xs shadow-md shadow-indigo-600/30"
            title={isPlaying ? 'Pause timeline playback' : 'Play timeline across lecture'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            onClick={() => {
              setCurrentMinute(0);
              setIsPlaying(false);
            }}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Reset to 00:00"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={handlePrevSpike}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              title="Jump to Previous Confusion Spike"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-bold text-white px-2 tabular-nums">
              {formatTime(currentMinute)}
            </span>
            <button
              onClick={handleNextSpike}
              className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              title="Jump to Next Confusion Spike"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Speed Toggle */}
          <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800 text-xs">
            <span className="text-[10px] text-slate-500 font-mono">Speed:</span>
            {[1, 2, 5].map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                  playbackSpeed === spd
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-cyan-400 rounded-full" />
            <span className="text-slate-300">Engagement</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-2 rounded bg-rose-500/40 border border-rose-500" />
            <span className="text-slate-300">Confusion Spike Index</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded bg-amber-400/80" />
            <span className="text-slate-300">Doubt Volume</span>
          </div>
        </div>

        {/* Filter Spikes */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeFilter === 'all' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All Events
          </button>
          <button
            onClick={() => setActiveFilter('critical')}
            className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeFilter === 'critical' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Spikes &gt;75%
          </button>
          <button
            onClick={() => setActiveFilter('polls')}
            className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeFilter === 'polls' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Poll Drops
          </button>
          <button
            onClick={() => setActiveFilter('breakthrough')}
            className={`px-2 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeFilter === 'breakthrough' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Breakthroughs
          </button>
        </div>

      </div>

      {/* SVG Interactive Multi-Track Timeline Chart */}
      <div className="relative bg-[#090D16] rounded-2xl border border-slate-800/90 p-4 select-none">
        
        {/* Timeline Header Badge */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2 px-1">
          <span className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            Lecture Stream: {lecture.title}
          </span>
          <span className="font-mono text-slate-400 text-[11px]">
            Hover or click along the timeline to scrub timestamps (00:00 - {lecture.durationMinutes}:00)
          </span>
        </div>

        <div className="overflow-x-auto">
          <svg
            ref={timelineSvgRef}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-auto cursor-crosshair overflow-visible"
            onClick={handleSvgClick}
            onMouseMove={(e) => {
              if (!timelineSvgRef.current) return;
              const rect = timelineSvgRef.current.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const relativeX = (clickX / rect.width) * svgWidth;
              const boundedX = Math.max(paddingX, Math.min(svgWidth - paddingX, relativeX));
              setHoverX(boundedX);
              const minute = ((boundedX - paddingX) / graphWidth) * lecture.durationMinutes;
              const nearest = lecture.timelinePoints.reduce((prev, curr) => 
                Math.abs(curr.minute - minute) < Math.abs(prev.minute - minute) ? curr : prev
              , lecture.timelinePoints[0]);
              setHoveredPoint(nearest);
            }}
            onMouseLeave={() => {
              setHoverX(null);
              setHoveredPoint(null);
            }}
          >
            <defs>
              {/* Confusion Gradient Area */}
              <linearGradient id="confusionAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.45" />
                <stop offset="60%" stopColor="#F43F5E" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
              </linearGradient>

              {/* Engagement Line Gradient */}
              <linearGradient id="engagementLineGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#22D3EE" />
                <stop offset="50%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#38BDF8" />
              </linearGradient>

              {/* Doubt Bar Gradient */}
              <linearGradient id="doubtBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid lines */}
            {[25, 50, 75, 100].map((level) => {
              const y = getY(level);
              return (
                <g key={level}>
                  <line
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="#1E293B"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    x={paddingX - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748B"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {level}%
                  </text>
                </g>
              );
            })}

            {/* 10-Minute Vertical Markers */}
            {[0, 10, 20, 30, 40, 50].map((minute) => {
              const x = getX(minute);
              return (
                <g key={minute}>
                  <line
                    x1={x}
                    y1={paddingY}
                    x2={x}
                    y2={paddingY + graphHeight}
                    stroke="#1E293B"
                    strokeWidth="1"
                  />
                  <text
                    x={x}
                    y={paddingY + graphHeight + 16}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {minute}:00
                  </text>
                </g>
              );
            })}

            {/* In-Class Doubt Bar Volume at bottom */}
            {lecture.timelinePoints.map((pt, idx) => {
              if (pt.doubtCount === 0) return null;
              const x = getX(pt.minute);
              const barHeight = (pt.doubtCount / 10) * 36;
              const y = paddingY + graphHeight - barHeight;
              return (
                <rect
                  key={`doubt-${idx}`}
                  x={x - 3}
                  y={y}
                  width={6}
                  height={barHeight}
                  fill="url(#doubtBarGrad)"
                  rx="1.5"
                  className="opacity-70 hover:opacity-100 transition-opacity"
                />
              );
            })}

            {/* Confusion Area under curve */}
            <path d={confusionAreaPath} fill="url(#confusionAreaGrad)" />

            {/* Confusion Line */}
            <path
              d={confusionPath}
              fill="none"
              stroke="#F43F5E"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Engagement Line */}
            <path
              d={engagementPath}
              fill="none"
              stroke="url(#engagementLineGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Spike Markers & Flags */}
            {filteredSpikes.map((spike) => {
              const x = getX(spike.minute);
              const yConfusion = getY(spike.confusionAtTime);
              const isSelectedSpike = Math.abs(currentMinute - spike.minute) < 1.0;
              const isCritical = spike.severity === 'critical';
              const isBreakthrough = spike.type === 'recovery_boost';

              return (
                <g
                  key={spike.id}
                  className="cursor-pointer group"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJumpToSpike(spike);
                  }}
                >
                  {/* Vertical Guideline */}
                  <line
                    x1={x}
                    y1={paddingY}
                    x2={x}
                    y2={paddingY + graphHeight}
                    stroke={isCritical ? '#F43F5E' : isBreakthrough ? '#10B981' : '#F59E0B'}
                    strokeWidth={isSelectedSpike ? 2 : 1}
                    strokeDasharray={isSelectedSpike ? 'none' : '2 2'}
                    className="opacity-80"
                  />

                  {/* Pulsing Target Ring */}
                  <circle
                    cx={x}
                    cy={yConfusion}
                    r={isSelectedSpike ? 10 : 7}
                    fill={isCritical ? '#F43F5E' : isBreakthrough ? '#10B981' : '#F59E0B'}
                    fillOpacity="0.25"
                    className="animate-ping"
                  />

                  {/* Spike Dot */}
                  <circle
                    cx={x}
                    cy={yConfusion}
                    r={isSelectedSpike ? 6 : 4.5}
                    fill={isCritical ? '#F43F5E' : isBreakthrough ? '#10B981' : '#F59E0B'}
                    stroke="#0E1526"
                    strokeWidth="2"
                  />

                  {/* Spike Flag Badge */}
                  <g transform={`translate(${x}, ${Math.max(paddingY + 8, yConfusion - 22)})`}>
                    <rect
                      x="-32"
                      y="-12"
                      width="64"
                      height="18"
                      rx="9"
                      fill={isCritical ? '#881337' : isBreakthrough ? '#064E3B' : '#78350F'}
                      stroke={isCritical ? '#F43F5E' : isBreakthrough ? '#10B981' : '#F59E0B'}
                      strokeWidth="1.2"
                      className="filter drop-shadow"
                    />
                    <text
                      x="0"
                      y="1"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {spike.timestamp}
                    </text>
                  </g>
                </g>
              );
            })}

            {/* Hover Cursor Guideline */}
            {hoverX !== null && (
              <line
                x1={hoverX}
                y1={paddingY}
                x2={hoverX}
                y2={paddingY + graphHeight}
                stroke="#6366F1"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
            )}

            {/* Current Scrubbed Playhead Cursor Line */}
            {(() => {
              const scrubX = getX(currentMinute);
              return (
                <g>
                  {/* Glowing vertical line */}
                  <line
                    x1={scrubX}
                    y1={paddingY - 5}
                    x2={scrubX}
                    y2={paddingY + graphHeight + 5}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="filter drop-shadow-[0_0_6px_rgba(255,255,255,0.8)]"
                  />
                  {/* Top scrubbing handle */}
                  <polygon
                    points={`${scrubX - 5},${paddingY - 8} ${scrubX + 5},${paddingY - 8} ${scrubX},${paddingY - 1}`}
                    fill="#FFFFFF"
                  />
                  {/* Bottom scrubbing handle */}
                  <polygon
                    points={`${scrubX - 5},${paddingY + graphHeight + 8} ${scrubX + 5},${paddingY + graphHeight + 8} ${scrubX},${paddingY + graphHeight + 1}`}
                    fill="#FFFFFF"
                  />
                </g>
              );
            })()}

          </svg>
        </div>

        {/* Hover Tooltip Overlay */}
        {hoveredPoint && hoverX !== null && (
          <div 
            className="absolute z-30 pointer-events-none bg-slate-900/95 border border-indigo-500/40 p-2.5 rounded-xl shadow-2xl text-xs backdrop-blur-md transition-all"
            style={{
              left: `${Math.min(Math.max(hoverX - 70, 20), svgWidth - 180)}px`,
              top: '15px',
            }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-1 mb-1 font-mono text-[11px]">
              <span className="font-bold text-white flex items-center gap-1">
                <Clock className="w-3 h-3 text-indigo-400" /> {hoveredPoint.timestamp}
              </span>
              <span className="text-slate-400">Slide {hoveredPoint.slideNumber}</span>
            </div>
            <p className="text-[11px] font-semibold text-slate-200 truncate max-w-[200px] mb-1.5">
              {hoveredPoint.topicSegment}
            </p>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <span className="text-cyan-400 font-semibold">
                Engagement: {hoveredPoint.engagement}%
              </span>
              <span className="text-rose-400 font-semibold">
                Confusion: {hoveredPoint.confusion}%
              </span>
              <span className="text-amber-400 font-semibold">
                Doubts: {hoveredPoint.doubtCount} queries
              </span>
              {hoveredPoint.hasPoll && (
                <span className="text-indigo-400 font-semibold">
                  Poll Acc: {hoveredPoint.pollAccuracy}%
                </span>
              )}
            </div>
          </div>
        )}

        {/* Interactive Scrub Range Slider */}
        <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center gap-3">
          <span className="text-[11px] font-mono text-slate-400">00:00</span>
          <input
            type="range"
            min="0"
            max={lecture.durationMinutes}
            step="0.1"
            value={currentMinute}
            onChange={(e) => {
              setCurrentMinute(parseFloat(e.target.value));
              setIsPlaying(false);
            }}
            className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <span className="text-[11px] font-mono text-slate-400">{lecture.durationMinutes}:00</span>
        </div>

      </div>

      {/* Interactive Spike Jump Pills */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            Detected Lecture Confusion Spikes & Events:
          </span>
          <span className="text-[11px] text-slate-400">
            Click any spike pill to jump playhead to that exact timestamp
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {lecture.spikes.map((spike) => {
            const isSelected = Math.abs(currentMinute - spike.minute) < 1.5;
            const isCritical = spike.severity === 'critical';
            const isBreakthrough = spike.type === 'recovery_boost';

            return (
              <div
                key={spike.id}
                onClick={() => handleJumpToSpike(spike)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? isCritical
                      ? 'bg-rose-950/40 border-rose-500 shadow-md shadow-rose-950/20'
                      : isBreakthrough
                      ? 'bg-emerald-950/40 border-emerald-500 shadow-md shadow-emerald-950/20'
                      : 'bg-amber-950/40 border-amber-500 shadow-md shadow-amber-950/20'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : isBreakthrough
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      ⏱ {spike.timestamp}
                    </span>
                    <span className="text-[11px] font-bold font-mono text-slate-300">
                      {isBreakthrough ? `+${spike.engagementAtTime}% Retention` : `${spike.confusionAtTime}% Confusion`}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white mb-1 line-clamp-1">
                    {spike.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                    {spike.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-[11px]">
                  <span className="text-slate-400 font-mono">{spike.slideRef}</span>
                  <span className="text-indigo-400 font-semibold hover:underline flex items-center gap-1">
                    Inspect Transcript <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Deep-Dive Timestamp Inspector & Pedagogical Diagnostic Console */}
      {activeSpike && (
        <div className="rounded-2xl bg-gradient-to-b from-[#131B2E] to-[#0E1526] border border-indigo-500/30 p-5 space-y-5 shadow-2xl">
          
          {/* Active Spike Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-mono font-bold flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  TIMESTAMP INSPECTED: {activeSpike.timestamp}
                </span>
                <span className="text-xs text-slate-400 font-medium">
                  {activeSpike.slideRef}: {activeSpike.slideTitle}
                </span>
              </div>
              <h3 className="text-base font-bold text-white mt-1">
                {activeSpike.title}
              </h3>
            </div>

            {/* Instant Action CTA */}
            <button
              onClick={() => handleTriggerAction(activeSpike)}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-indigo-600/30 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              <span>{activeSpike.recommendedAction.label}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            
            {/* Left Column: Teacher Lecture Transcript & Root Cause */}
            <div className="space-y-4">
              
              {/* Teacher Lecture Transcript Excerpt */}
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    Lecture Audio Transcript at {activeSpike.timestamp}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">Prof. Rajesh Kothari</span>
                </div>
                <blockquote className="text-xs text-slate-300 italic leading-relaxed bg-[#090D16] p-3 rounded-lg border border-slate-800/80">
                  {activeSpike.teacherTranscript}
                </blockquote>
              </div>

              {/* AI Diagnostic Root Cause */}
              <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BrainCircuit className="w-3.5 h-3.5" />
                  AI Cognitive Diagnosis (Why Content Became Confusing)
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {activeSpike.aiRootCause}
                </p>
                <div className="pt-2 flex items-center gap-2 text-[11px] text-rose-300">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>Subsequent Quiz 5 Impact: 14 students missed question #3 on this exact concept.</span>
                </div>
              </div>

            </div>

            {/* Right Column: Live Student Doubt Stream at this Timestamp */}
            <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Student Doubts Triggered During This Minute ({activeSpike.doubtVolume} Total)
                  </span>
                  <span className="text-[10px] text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-bold">
                    Peak Doubt Flood
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {activeSpike.studentConfusionDoubts.map((doubt, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#090D16] border border-slate-800 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <AvatarBadge name={doubt.studentName} size="xs" />
                          <span className="font-semibold text-white">{doubt.studentName}</span>
                          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">
                            ({doubt.email})
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          +{doubt.timeOffset}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px] pl-8 leading-relaxed">
                        "{doubt.comment}"
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Trigger Buttons */}
              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleTriggerAction(activeSpike)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 hover:text-white border border-indigo-500/40 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" /> Schedule 15-Min Review
                </button>
                <button
                  onClick={() => {
                    if (onDeployPractice) {
                      onDeployPractice(activeSpike.recommendedAction.topic);
                    } else {
                      setActionNotice(`Practice Quiz dispatched for ${activeSpike.recommendedAction.topic}`);
                      setTimeout(() => setActionNotice(null), 3000);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 hover:text-white border border-amber-500/40 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Send Practice Set
                </button>
                <button
                  onClick={() => {
                    setActionNotice(`Copied timestamp reference link: #lecture-${lecture.number}-at-${activeSpike.timestamp}`);
                    setTimeout(() => setActionNotice(null), 3000);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1.5 ml-auto"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share Timestamp
                </button>
              </div>

            </div>

          </div>

        </div>
      )}

    </div>
  );
};
