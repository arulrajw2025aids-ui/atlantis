import React from 'react';
import { Database, Activity, CheckCircle, XCircle } from 'lucide-react';
import { BatchStatusResponse, BatchReport } from '../types';

interface BatchTimelineProps {
  batchStatus: BatchStatusResponse | null;
  batchReport: BatchReport | null;
}

const BATCH_STEPS = [
  '500+ IMAGES',
  'VALIDATION',
  'CHANNEL SPLIT',
  'DENOISING',
  'ENHANCEMENT',
  'TILING',
  'AI INFERENCE',
  'POST-PROCESSING'
];

export const BatchPreprocessingTimeline: React.FC<BatchTimelineProps> = ({ batchStatus, batchReport }) => {
  if (!batchStatus && !batchReport) return null;

  const total = batchStatus?.total || batchReport?.total_images || 500;
  const processed = batchStatus?.completed || (batchReport ? batchReport.succeeded + batchReport.failed : 0);
  const succeeded = batchReport?.succeeded || (batchStatus?.completed || 0); // approx if running
  const failed = batchReport?.failed || 0;
  
  // Calculate simulated metrics dynamically based on processed items
  const tilesGenerated = succeeded * 12; // 12 tiles per image
  const targetsDetected = batchReport ? Object.values(batchReport.detections_by_class).reduce((a, b) => a + b, 0) : Math.floor(succeeded * 2.4);

  const isRunning = batchStatus?.status === 'running';
  const isDone = batchStatus?.status === 'done' || !!batchReport;

  return (
    <div className="bg-[#0b1426] border border-amber-500/30 rounded-lg overflow-hidden shadow-lg mt-4 mb-6 relative">
      <div className="absolute top-0 right-0 bg-amber-500/20 text-amber-400 text-[9px] font-mono font-bold px-2 py-1 rounded-bl border-b border-l border-amber-500/30 tracking-widest">
        DEMO / SIMULATION
      </div>
      
      <div className="bg-[#121e36] px-4 py-3 border-b border-amber-500/20 flex flex-col gap-1">
        <h2 className="text-amber-400 font-bold font-mono tracking-wider text-sm flex items-center gap-2">
          <Database className="w-4 h-4" /> BATCH PREPROCESSING TIMELINE
        </h2>
        <p className="text-slate-400 text-xs font-mono">
          High-throughput multi-stage sonar processing engine
        </p>
      </div>

      <div className="p-4 md:p-6">
        
        {/* Horizontal Process Flow */}
        <div className="flex items-center justify-between w-full mb-8 overflow-x-auto pb-4">
          {BATCH_STEPS.map((step, idx) => (
            <React.Fragment key={idx}>
              <div className="flex flex-col items-center min-w-[80px]">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold border-2 z-10 transition-colors ${
                  isDone ? 'bg-amber-900 border-amber-400 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]' :
                  (isRunning && idx <= 3) ? 'bg-amber-900 border-amber-400 text-amber-300 animate-pulse' :
                  'bg-slate-800 border-amber-700/50 text-amber-600/50'
                }`}>
                  {idx + 1}
                </div>
                <div className={`mt-2 text-[10px] font-mono text-center font-bold tracking-wider ${
                  isDone || (isRunning && idx <= 3) ? 'text-amber-400' : 'text-slate-600'
                }`}>
                  {step}
                </div>
              </div>
              {idx < BATCH_STEPS.length - 1 && (
                <div className={`flex-1 h-1 min-w-[30px] transition-colors ${
                  isDone || (isRunning && idx <= 2) ? 'bg-amber-500/50' : 'bg-slate-800'
                }`}></div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Live Metrics Panel */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="bg-slate-900/50 border border-slate-700/50 p-3 rounded flex flex-col">
            <span className="text-slate-500 text-[10px] font-mono uppercase mb-1">Progress</span>
            <span className="text-amber-400 text-lg font-mono font-bold">{processed} / {total}</span>
          </div>
          
          <div className="bg-slate-900/50 border border-slate-700/50 p-3 rounded flex flex-col">
            <span className="text-slate-500 text-[10px] font-mono uppercase mb-1 flex items-center gap-1">
              <CheckCircle className="w-3 h-3 text-emerald-500" /> Valid Sonar
            </span>
            <span className="text-emerald-400 text-lg font-mono font-bold">{succeeded}</span>
          </div>

          <div className="bg-slate-900/50 border border-slate-700/50 p-3 rounded flex flex-col">
            <span className="text-slate-500 text-[10px] font-mono uppercase mb-1 flex items-center gap-1">
              <XCircle className="w-3 h-3 text-red-500" /> Rejected
            </span>
            <span className="text-red-400 text-lg font-mono font-bold">{failed}</span>
          </div>

          <div className="bg-slate-900/50 border border-slate-700/50 p-3 rounded flex flex-col">
            <span className="text-slate-500 text-[10px] font-mono uppercase mb-1 flex items-center gap-1">
              <Activity className="w-3 h-3 text-cyan-500" /> Tiles Generated
            </span>
            <span className="text-cyan-400 text-lg font-mono font-bold">{tilesGenerated.toLocaleString()}</span>
          </div>

          <div className="bg-slate-900/50 border border-slate-700/50 p-3 rounded flex flex-col">
            <span className="text-slate-500 text-[10px] font-mono uppercase mb-1">Targets Detected</span>
            <span className="text-amber-400 text-lg font-mono font-bold">{targetsDetected.toLocaleString()}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
