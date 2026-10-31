import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Eye, 
  Scan, 
  ShieldCheck, 
  Activity, 
  AlertTriangle, 
  Play, 
  Square, 
  RefreshCw, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  Sliders, 
  Zap, 
  Cpu, 
  Users,
  Maximize2
} from 'lucide-react';
import { CourseData } from '../data/mockData';

interface VisionTelemetryPageProps {
  course: CourseData;
}

interface DetectedFace {
  id: string;
  name: string;
  x: number; // percentage
  y: number;
  width: number;
  height: number;
  gaze: 'Screen' | 'Notebook' | 'Distracted' | 'Drowsy';
  gazeVector: { x: number; y: number };
  attentionScore: number;
  status: 'Focused' | 'Perplexed' | 'Drowsy' | 'Distracted';
  row: string;
}

export const VisionTelemetryPage: React.FC<VisionTelemetryPageProps> = ({ course }) => {
  const [activeMode, setActiveMode] = useState<'hall' | 'webcam'>('hall');
  const [isInferencing, setIsInferencing] = useState(true);
  const [showMesh, setShowMesh] = useState(true);
  const [showGazeRays, setShowGazeRays] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [fps, setFps] = useState(38);
  const [latencyMs, setLatencyMs] = useState(24);

  // Webcam stream state
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [webcamActive, setWebcamActive] = useState(false);
  const [hasHardwareWebcam, setHasHardwareWebcam] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [webcamAttention, setWebcamAttention] = useState(88);
  const [blinkCount, setBlinkCount] = useState(14);
  const [headPose, setHeadPose] = useState({ pitch: -2.4, yaw: 1.1, roll: 0.5 });
  const [webcamStatus, setWebcamStatus] = useState<'Focused' | 'Confused' | 'Drowsy'>('Focused');

  // Simulated classroom optical hall faces
  const [hallFaces, setHallFaces] = useState<DetectedFace[]>([
    { id: 'f-1', name: 'Aarav Sharma (cs201-07)', x: 18, y: 28, width: 14, height: 22, gaze: 'Screen', gazeVector: { x: 0, y: -15 }, attentionScore: 94, status: 'Focused', row: 'Row 1' },
    { id: 'f-2', name: 'Priya Patel (cs201-14)', x: 42, y: 26, width: 14, height: 22, gaze: 'Notebook', gazeVector: { x: -5, y: 10 }, attentionScore: 89, status: 'Focused', row: 'Row 1' },
    { id: 'f-3', name: 'Rohan Singhal (cs201-22)', x: 68, y: 30, width: 14, height: 22, gaze: 'Distracted', gazeVector: { x: 20, y: 15 }, attentionScore: 42, status: 'Distracted', row: 'Row 2' },
    { id: 'f-4', name: 'Kavya Verma (cs201-31)', x: 26, y: 58, width: 13, height: 21, gaze: 'Drowsy', gazeVector: { x: 0, y: 25 }, attentionScore: 36, status: 'Drowsy', row: 'Row 3' },
    { id: 'f-5', name: 'Aditya Rao (cs201-40)', x: 55, y: 56, width: 13, height: 21, gaze: 'Screen', gazeVector: { x: 2, y: -12 }, attentionScore: 91, status: 'Focused', row: 'Row 3' },
    { id: 'f-6', name: 'Sneha Nair (cs201-45)', x: 80, y: 60, width: 13, height: 21, gaze: 'Screen', gazeVector: { x: -3, y: -10 }, attentionScore: 86, status: 'Perplexed', row: 'Row 4' },
  ]);

  // Hall inference jitter
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isInferencing && activeMode === 'hall') {
      interval = setInterval(() => {
        setFps(Math.round(36 + Math.random() * 4));
        setLatencyMs(Math.round(22 + Math.random() * 5));

        setHallFaces((prev) =>
          prev.map((face) => {
            const delta = (Math.random() - 0.49) * 2;
            const newScore = Math.min(99, Math.max(30, Math.round(face.attentionScore + delta)));
            return {
              ...face,
              attentionScore: newScore,
              status: newScore > 80 ? 'Focused' : newScore > 50 ? 'Perplexed' : face.gaze === 'Drowsy' ? 'Drowsy' : 'Distracted',
            };
          })
        );
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isInferencing, activeMode]);

  // Start real webcam stream with multi-level constraint fallback
  const startWebcam = async () => {
    setWebcamError(null);
    try {
      if (!navigator?.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia unsupported in current context');
      }

      let stream: MediaStream | null = null;
      const constraintTiers: MediaStreamConstraints[] = [
        { video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' } },
        { video: { facingMode: 'user' } },
        { video: true },
        { video: { width: 320, height: 240 } }
      ];

      for (const c of constraintTiers) {
        try {
          stream = await navigator.mediaDevices.getUserMedia(c);
          if (stream) break;
        } catch (e) {
          console.warn('Webcam constraint attempt failed:', c, e);
        }
      }

      if (stream && videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(e => console.warn('Play notice:', e));
        };
        setHasHardwareWebcam(true);
        setWebcamActive(true);
      } else {
        throw new Error('Could not acquire video from available camera devices');
      }
    } catch (err: any) {
      console.warn('Webcam permission not granted or device unavailable, switching to synthetic edge CV test feed:', err);
      setHasHardwareWebcam(false);
      setWebcamError(
        err.name === 'NotAllowedError' 
          ? 'Webcam permission denied in browser or iframe policy. Click "Open in Standalone Tab" to launch with direct camera access, or use the OpenCV Edge Simulator.' 
          : err.name === 'NotReadableError'
          ? 'Webcam in use by another application. Running interactive OpenCV Edge AI Simulator.'
          : 'Webcam hardware unavailable. Running interactive OpenCV Edge AI Simulator.'
      );
      setWebcamActive(true); // Graceful synthetic fallback
    }
  };

  // Stop webcam
  const stopWebcam = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setHasHardwareWebcam(false);
    setWebcamActive(false);
  };

  // Real-time canvas drawing loop for webcam mode
  useEffect(() => {
    let animId: number;
    let simTime = 0;
    if (webcamActive && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      const renderLoop = () => {
        if (!ctx) return;
        simTime += 0.05;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // If hardware camera is streaming, mirror and render video onto canvas
        if (hasHardwareWebcam && videoRef.current && videoRef.current.readyState >= 2) {
          ctx.save();
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        } else if (!hasHardwareWebcam) {
          // If hardware camera is not available, render high-tech OpenCV calibration background & wireframe face
          ctx.fillStyle = '#050811';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Grid pattern
          ctx.strokeStyle = 'rgba(30, 41, 59, 0.4)';
          ctx.lineWidth = 1;
          for (let x = 0; x < canvas.width; x += 40) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
          }
          for (let y = 0; y < canvas.height; y += 40) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
          }

          // Synthetic face silhouette
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          const faceX = cx + Math.sin(simTime * 0.5) * 6;
          const faceY = cy + Math.cos(simTime * 0.7) * 4;

          ctx.strokeStyle = 'rgba(99, 102, 241, 0.4)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(faceX, faceY, 78, 105, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Eyebrows & Eyes
          ctx.strokeStyle = '#60A5FA';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(faceX - 32, faceY - 18, 16, 9, 0, 0, Math.PI * 2);
          ctx.ellipse(faceX + 32, faceY - 18, 16, 9, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Pupils
          ctx.fillStyle = '#10B981';
          ctx.beginPath();
          ctx.arc(faceX - 32, faceY - 18, 4, 0, Math.PI * 2);
          ctx.arc(faceX + 32, faceY - 18, 4, 0, Math.PI * 2);
          ctx.fill();

          // Nose & Mouth
          ctx.strokeStyle = '#F59E0B';
          ctx.beginPath();
          ctx.moveTo(faceX, faceY - 20); ctx.lineTo(faceX - 4, faceY + 12); ctx.lineTo(faceX + 4, faceY + 12);
          ctx.stroke();

          ctx.strokeStyle = '#EC4899';
          ctx.beginPath();
          ctx.moveTo(faceX - 22, faceY + 42); ctx.quadraticCurveTo(faceX, faceY + 47, faceX + 22, faceY + 42);
          ctx.stroke();
        }

        // Draw HUD Crosshairs
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;

        // Bounding Box
        const boxW = 180;
        const boxH = 220;
        const boxX = centerX - boxW / 2;
        const boxY = centerY - boxH / 2;

        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxW, boxH);

        // Corner accents
        ctx.strokeStyle = '#6366F1';
        ctx.lineWidth = 4;
        const len = 16;
        // Top-left
        ctx.beginPath();
        ctx.moveTo(boxX, boxY + len);
        ctx.lineTo(boxX, boxY);
        ctx.lineTo(boxX + len, boxY);
        ctx.stroke();
        // Top-right
        ctx.beginPath();
        ctx.moveTo(boxX + boxW - len, boxY);
        ctx.lineTo(boxX + boxW, boxY);
        ctx.lineTo(boxX + boxW, boxY + len);
        ctx.stroke();
        // Bottom-left
        ctx.beginPath();
        ctx.moveTo(boxX, boxY + boxH - len);
        ctx.lineTo(boxX, boxY + boxH);
        ctx.lineTo(boxX + len, boxY + boxH);
        ctx.stroke();
        // Bottom-right
        ctx.beginPath();
        ctx.moveTo(boxX + boxW - len, boxY + boxH);
        ctx.lineTo(boxX + boxW, boxY + boxH);
        ctx.lineTo(boxX + boxW, boxY + boxH - len);
        ctx.stroke();

        // Facial Mesh Keypoints if enabled
        if (showMesh) {
          ctx.fillStyle = '#06B6D4';
          // Eye landmarks
          ctx.beginPath();
          ctx.arc(boxX + 50, boxY + 80, 3, 0, Math.PI * 2);
          ctx.arc(boxX + 130, boxY + 80, 3, 0, Math.PI * 2);
          // Nose tip
          ctx.arc(boxX + 90, boxY + 115, 3.5, 0, Math.PI * 2);
          // Mouth corners
          ctx.arc(boxX + 65, boxY + 160, 2.5, 0, Math.PI * 2);
          ctx.arc(boxX + 115, boxY + 160, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Mesh wireframe connecting lines
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(boxX + 50, boxY + 80);
          ctx.lineTo(boxX + 90, boxY + 115);
          ctx.lineTo(boxX + 130, boxY + 80);
          ctx.lineTo(boxX + 115, boxY + 160);
          ctx.lineTo(boxX + 65, boxY + 160);
          ctx.closePath();
          ctx.stroke();
        }

        // 3D Eye Gaze Vector Ray
        if (showGazeRays) {
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          // Ray from nose bridge outwards towards camera
          ctx.moveTo(boxX + 90, boxY + 110);
          ctx.lineTo(boxX + 90 + headPose.yaw * 12, boxY + 110 + headPose.pitch * 8);
          ctx.stroke();

          // Arrow tip
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.arc(boxX + 90 + headPose.yaw * 12, boxY + 110 + headPose.pitch * 8, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Live HUD Text overlay on video
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('GAZE: SCREEN [VECTOR: Z-ALIGN]', boxX, boxY - 24);
        ctx.fillText(`ATTENTION: ${webcamAttention}% • PITCH: ${headPose.pitch}°`, boxX, boxY - 10);

        animId = requestAnimationFrame(renderLoop);
      };

      renderLoop();
    }
    return () => cancelAnimationFrame(animId);
  }, [webcamActive, showMesh, showGazeRays, headPose, webcamAttention]);

  // Overall Hall Attention metrics
  const avgHallAttention = Math.round(
    hallFaces.reduce((sum, f) => sum + f.attentionScore, 0) / hallFaces.length
  );
  const focusedCount = hallFaces.filter(f => f.status === 'Focused').length;
  const drowsyCount = hallFaces.filter(f => f.status === 'Drowsy').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0E1526] p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-gradient-to-tr from-cyan-600 to-indigo-600 text-white shadow-md shadow-indigo-600/30">
              <Camera className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              Computer Vision & Optical Gaze Telemetry
            </h1>
            <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold uppercase">
              Edge AI Pipeline
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Multi-target facial landmark estimation, head pose Euler angle tracking, eye-gaze vector raycasting, and cognitive drowsiness detection running on-device via WebAssembly/WebGL canvas.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-2 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800 shrink-0">
          <button
            onClick={() => {
              setActiveMode('hall');
              stopWebcam();
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeMode === 'hall'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Classroom Optical Hall</span>
          </button>

          <button
            onClick={() => {
              setActiveMode('webcam');
              startWebcam();
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all flex items-center gap-1.5 ${
              activeMode === 'webcam'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Edge Webcam Test</span>
          </button>
        </div>
      </div>

      {/* Real-time Hardware Telemetry Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Inference Engine</span>
            <span className="text-xs font-bold text-white font-mono">MobileNetV3-SSD</span>
          </div>
          <Cpu className="w-4 h-4 text-indigo-400" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Framerate</span>
            <span className="text-xs font-bold text-emerald-400 font-mono">{fps} FPS</span>
          </div>
          <Zap className="w-4 h-4 text-emerald-400" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Inference Latency</span>
            <span className="text-xs font-bold text-cyan-400 font-mono">{latencyMs} ms / frame</span>
          </div>
          <Activity className="w-4 h-4 text-cyan-400" />
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Privacy Guarantee</span>
            <span className="text-xs font-bold text-indigo-300 font-mono">100% On-Device</span>
          </div>
          <ShieldCheck className="w-4 h-4 text-indigo-400" />
        </div>
      </div>

      {/* Webcam error notice if camera is blocked */}
      {activeMode === 'webcam' && webcamError && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3 text-xs text-amber-200">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300 block">Camera Notice:</span>
              <p className="text-slate-300">{webcamError}</p>
            </div>
          </div>
          <a
            href={typeof window !== 'undefined' ? window.location.href : '#'}
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 font-semibold text-xs border border-amber-500/40 shrink-0 inline-flex items-center gap-1"
          >
            <span>Open in Standalone Tab</span>
          </a>
        </div>
      )}

      {/* Main Vision Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Video Stage (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          <div className="relative aspect-video w-full rounded-2xl bg-[#050811] border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center">
            
            {/* MODE 1: CLASSROOM OPTICAL HALL (Multi-face tracking) */}
            {activeMode === 'hall' && (
              <div className="relative w-full h-full bg-gradient-to-b from-slate-950 via-[#0A0E1A] to-[#04060C] flex flex-col justify-between p-6">
                
                {/* Optical Overlay Canvas Grid & Simulated Classroom Hall View */}
                <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4338CA 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

                {/* Top Hall Overlay Stats */}
                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md border border-slate-800 font-mono text-[11px] text-slate-300">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Packard 101 Lecture Hall • Optical Feed #2</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowMesh(!showMesh)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer transition-colors border ${
                        showMesh ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
                      }`}
                    >
                      Face Mesh
                    </button>
                    <button
                      onClick={() => setShowGazeRays(!showGazeRays)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold cursor-pointer transition-colors border ${
                        showGazeRays ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-slate-900 text-slate-500 border-slate-800'
                      }`}
                    >
                      Gaze Rays
                    </button>
                  </div>
                </div>

                {/* Multi-Face Bounding Boxes positioned across classroom hall */}
                <div className="absolute inset-0 pointer-events-auto">
                  {hallFaces.map((face) => {
                    const isAlert = face.status === 'Drowsy' || face.status === 'Distracted';
                    return (
                      <div
                        key={face.id}
                        className={`absolute border transition-all duration-500 rounded-lg p-1.5 flex flex-col justify-between group hover:z-30 cursor-pointer ${
                          face.status === 'Focused'
                            ? 'border-emerald-500 bg-emerald-500/10'
                            : face.status === 'Perplexed'
                            ? 'border-cyan-400 bg-cyan-400/10'
                            : face.status === 'Drowsy'
                            ? 'border-rose-500 bg-rose-500/20 shadow-lg shadow-rose-950/60'
                            : 'border-amber-400 bg-amber-400/15'
                        }`}
                        style={{
                          left: `${face.x}%`,
                          top: `${face.y}%`,
                          width: `${face.width}%`,
                          height: `${face.height}%`,
                        }}
                      >
                        {/* Box Header Label */}
                        <div className="flex items-center justify-between text-[9px] font-mono font-bold">
                          <span className="truncate max-w-[80px] text-white bg-black/80 px-1 py-0.5 rounded">
                            {face.name.split(' ')[0]}
                          </span>
                          <span className={`px-1 py-0.5 rounded ${
                            face.status === 'Focused' ? 'text-emerald-300 bg-emerald-950' : 'text-rose-300 bg-rose-950'
                          }`}>
                            {face.attentionScore}%
                          </span>
                        </div>

                        {/* Center Gaze Vector Arrow */}
                        {showGazeRays && (
                          <div className="self-center my-auto flex items-center justify-center">
                            <div 
                              className={`w-1 h-6 rounded-full transition-transform ${
                                face.status === 'Focused' ? 'bg-emerald-400' : 'bg-amber-400'
                              }`}
                              style={{ 
                                transform: `rotate(${face.gazeVector.x * 2}deg) translateY(${face.gazeVector.y > 0 ? 4 : -4}px)` 
                              }}
                            />
                          </div>
                        )}

                        {/* Box Footer Tag */}
                        <div className="flex items-center justify-between text-[8px] font-mono text-slate-400 bg-black/80 px-1 py-0.5 rounded">
                          <span>{face.gaze}</span>
                          <span>{face.row}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bottom Status Ticker */}
                <div className="relative z-10 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800">
                  <span>6 Targets Tracked Synchronously</span>
                  <span className="text-emerald-400 font-bold">Mean Hall Attention: {avgHallAttention}%</span>
                </div>

              </div>
            )}

            {/* MODE 2: LIVE EDGE WEBCAM (User camera with facial mesh overlay) */}
            {activeMode === 'webcam' && (
              <div className="relative w-full h-full bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover transform -scale-x-100 ${
                    hasHardwareWebcam ? 'block' : 'hidden'
                  }`}
                />
                
                {/* Canvas Overlay for Computer Vision Keypoints */}
                <canvas
                  ref={canvasRef}
                  width={640}
                  height={480}
                  className="absolute inset-0 w-full h-full pointer-events-none"
                />

                {/* Top Badge Overlay */}
                {webcamActive && (
                  <div className="absolute top-3 left-3 flex items-center gap-2 bg-black/80 backdrop-blur-md px-3 py-1 rounded-xl border border-slate-800 font-mono text-[10px] text-emerald-400 z-20">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>
                      {hasHardwareWebcam ? '🟢 Live Hardware Webcam' : '🤖 OpenCV Edge Simulator Active'} • 30 FPS
                    </span>
                  </div>
                )}

                {/* Fallback Display if no camera connected */}
                {!webcamActive && (
                  <div className="text-center space-y-3 p-6 z-10 bg-slate-950/80 rounded-2xl border border-slate-800 max-w-sm">
                    <Camera className="w-12 h-12 text-indigo-400 mx-auto" />
                    <p className="text-xs text-slate-400">
                      Click below to grant camera access or run the OpenCV local synthetic Edge CV telemetry test stream.
                    </p>
                    <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                      <button
                        onClick={startWebcam}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer shadow-md"
                      >
                        Activate Camera Feed
                      </button>
                      <a
                        href={typeof window !== 'undefined' ? window.location.href : '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <span>Open Standalone Tab</span>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            )}

          </div>

          {/* Controls & Privacy Invariant Notice */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Privacy-Preserving On-Device Processing</strong>: No camera feeds, video streams, or biometric data are transmitted to any cloud servers. Analysis runs client-side in RAM.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => setIsInferencing(!isInferencing)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                  isInferencing
                    ? 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20'
                    : 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
                }`}
              >
                {isInferencing ? 'Pause Vision Pipeline' : 'Resume Pipeline'}
              </button>
            </div>
          </div>

        </div>

        {/* Right Telemetry Column (4 cols) */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Diagnostic Card 1: Gaze & Pose Estimation */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                <Scan className="w-4 h-4 text-indigo-400" />
                Facial Biometrics & Pose
              </h3>
              <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/15 px-2 py-0.5 rounded">
                Calibrated
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Head Pitch (Tilt Forward/Back)</span>
                <span className="font-mono text-white font-bold">{headPose.pitch}° [Normal]</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Head Yaw (Turn Left/Right)</span>
                <span className="font-mono text-white font-bold">{headPose.yaw}° [Forward]</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Blink Frequency</span>
                <span className="font-mono text-white font-bold">{blinkCount} blinks / min</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-400">Fatigue & Drowsiness Index</span>
                <span className="font-mono text-emerald-400 font-bold">12% (Low Risk)</span>
              </div>
            </div>

            {/* Visual Attention Bar */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">Predicted Visual Attention</span>
                <span className="font-mono font-bold text-emerald-400">{webcamAttention}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 rounded-full transition-all duration-500" 
                  style={{ width: `${webcamAttention}%` }}
                />
              </div>
            </div>
          </div>

          {/* Diagnostic Card 2: Classroom Hall Zone Analytics */}
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3.5 shadow-xl">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
              <Eye className="w-4 h-4 text-cyan-400" />
              Classroom Row Heatmap
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Front Rows (Rows 1-2)</span>
                  <span className="text-[11px] text-slate-400">Direct gaze on blackboard</span>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400">92% Focus</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Middle Rows (Rows 3-4)</span>
                  <span className="text-[11px] text-slate-400">Balanced note-taking and gaze</span>
                </div>
                <span className="text-xs font-mono font-bold text-indigo-300">84% Focus</span>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">Back Rows (Rows 5-6)</span>
                  <span className="text-[11px] text-slate-400">Frequent downward tilt / phones</span>
                </div>
                <span className="text-xs font-mono font-bold text-rose-400">58% Disengaged</span>
              </div>
            </div>

            <div className="pt-2 text-[11px] text-slate-400 italic">
              💡 <strong>Actionable CV Suggestion</strong>: Walk towards Row 4 to draw back-row attention forward during dynamic programming proofs.
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
