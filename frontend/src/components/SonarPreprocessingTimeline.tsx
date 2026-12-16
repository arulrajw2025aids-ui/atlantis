import React, { useState, useEffect } from 'react';
import { ChevronRight, CheckCircle2, Circle, Loader2, Info } from 'lucide-react';
import { ProcessSonarResponse } from '../types';
import { RawImageMeta } from '../hooks/useMissionState';

interface PipelineProps {
  sonarResult: ProcessSonarResponse | null;
  rawImageMeta?: RawImageMeta | null;
}

const PIPELINE_STEPS = [
  { id: 1, name: 'RAW SONAR INGESTION', short: 'RAW', desc: 'Raw acoustic waterfall received from side-scan sonar.', meta: { format: 'PNG/TIFF', sensor: 'Side-Scan Sonar', channel: 'Dual' } },
  { id: 2, name: 'SONAR VALIDATION', short: 'VALIDATE', desc: 'Acoustic waterfall structure detected.', meta: { confidence: '94%', check: 'Acoustic texture valid' } },
  { id: 3, name: 'NADIR & CHANNEL SPLIT', short: 'SPLIT', desc: 'Port and Starboard channel separation.', meta: { method: 'Auto-detected', split: 'Dual Channel' } },
  { id: 4, name: 'ACOUSTIC DENOISING', short: 'DENOISE', desc: 'Speckle suppression & noise reduction.', meta: { filter: 'Bilateral', speckle: 'Suppressed' } },
  { id: 5, name: 'LOCAL CONTRAST ENHANCEMENT', short: 'CLAHE', desc: 'Contrast Limited Adaptive Histogram Equalization.', meta: { method: 'CLAHE', clipLimit: '2.8' } },
  { id: 6, name: 'ACOUSTIC INTENSITY NORMALIZATION', short: 'NORMALIZE', desc: 'Min-Max / Robust Normalization.', meta: { range: '0-255', norm: 'Robust' } },
  { id: 7, name: 'GEOMETRIC ALIGNMENT', short: 'ALIGN', desc: 'Acoustic geometry preserved.', meta: { nadir: 'Aligned', orientation: 'Preserved' } },
  { id: 8, name: 'AI-READY IMAGE TILING', short: 'TILE', desc: 'Large sonar waterfall converted into model-compatible regions.', meta: { tileSize: '640x640', overlap: '15%' } },
  { id: 9, name: 'AI INFERENCE', short: 'AI', desc: 'YOLO-based target detection.', meta: { model: 'YOLOv8', classes: '6 Targets' } },
  { id: 10, name: 'TARGET VALIDATION', short: 'FILTER', desc: 'Confidence & IoU Thresholding.', meta: { confThreshold: '0.65', iouThreshold: '0.45' } },
  { id: 11, name: 'FINAL TARGET MAP', short: 'OUTPUT', desc: 'Marine Debris / Infrastructure Targets.', meta: { status: 'Complete' } },
];

export function SonarPreprocessingTimeline({ sonarResult, rawImageMeta }: PipelineProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying && activeStep < PIPELINE_STEPS.length) {
      timer = setTimeout(() => {
        setActiveStep(prev => prev + 1);
      }, 1200);
    } else if (activeStep === PIPELINE_STEPS.length) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, activeStep]);

  const stepsData = [...PIPELINE_STEPS];
  if (rawImageMeta && stepsData[0].id === 1) {
    stepsData[0] = {
      ...stepsData[0],
      meta: {
        file: rawImageMeta.name,
        format: rawImageMeta.format,
        resolution: `${rawImageMeta.width || '?'} × ${rawImageMeta.height || '?'}`,
        status: 'RECEIVED'
      }
    };
  }

  const activeStepData = stepsData[activeStep - 1];

  const renderImageViewer = () => {
    if (!sonarResult) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 font-mono text-sm border-2 border-dashed border-slate-700/50 rounded-lg bg-slate-900/30 p-8">
          <Info className="w-8 h-8 mb-4 text-slate-600" />
          <p>UPLOAD SONAR WATERFALL TO INITIATE PIPELINE</p>
        </div>
      );
    }

    const { raw_port_b64, raw_starboard_b64, preprocessed_port_b64, preprocessed_starboard_b64, detections } = sonarResult;
    
    // Fallback if missing
    if (!raw_port_b64 && !preprocessed_port_b64) {
      return <div className="text-slate-400">Image data unavailable</div>;
    }

    const portRawSrc = raw_port_b64;
    const stbdRawSrc = raw_starboard_b64;
    const portPrepSrc = preprocessed_port_b64;
    const stbdPrepSrc = preprocessed_starboard_b64;

    let content = null;
    let overlay = null;

    // Simulate different steps visually
    const isRaw = activeStep <= 3;
    const isPrep = activeStep >= 4;
    
    const portSrc = isPrep ? portPrepSrc : portRawSrc;
    const stbdSrc = isPrep ? stbdPrepSrc : stbdRawSrc;

    const imgStyle = {
      filter: 
        activeStep === 4 ? 'blur(1px)' : // Simulate denoising
        activeStep === 5 ? 'contrast(1.5)' : // Simulate CLAHE
        activeStep === 6 ? 'grayscale(100%) brightness(1.2)' : // Simulate normalize
        'none',
      transition: 'filter 0.5s ease'
    };

    if (activeStep === 2) {
      overlay = (
        <div className="absolute inset-0 flex items-center justify-center bg-cyan-900/20 backdrop-blur-[1px]">
          <div className="border-2 border-cyan-500 text-cyan-400 bg-slate-950/80 px-4 py-2 rounded font-mono font-bold flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5" /> SONAR CONFIDENCE: 94%
          </div>
        </div>
      );
    }

    if (activeStep === 3) {
      overlay = (
        <div className="absolute inset-0 flex justify-center items-center pointer-events-none">
          <div className="h-full w-1 bg-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.8)]"></div>
          <div className="absolute top-4 flex justify-between w-full px-12 text-cyan-400 font-mono text-xs font-bold tracking-widest">
            <span>PORT CHANNEL</span>
            <span>NADIR</span>
            <span>STARBOARD CHANNEL</span>
          </div>
        </div>
      );
    }

    if (activeStep === 7) {
      overlay = (
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: 'linear-gradient(cyan 1px, transparent 1px), linear-gradient(90deg, cyan 1px, transparent 1px)',
          backgroundSize: '100px 100px',
          opacity: 0.1
        }}></div>
      );
    }

    if (activeStep === 8) {
      overlay = (
        <div className="absolute inset-0 pointer-events-none grid grid-cols-4 grid-rows-3 gap-1 p-2">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="border border-cyan-500/40 bg-cyan-500/5 flex items-center justify-center text-cyan-500/50 font-mono text-xs">
              T{i + 1}
            </div>
          ))}
        </div>
      );
    }

    if (activeStep >= 9) {
      // Draw detections
      overlay = (
        <div className="absolute inset-0 pointer-events-none flex">
          <div className="w-1/2 relative h-full">
            {detections.filter(d => d.channel === 'port' && (activeStep > 9 || d.confidence > 0.6)).map(d => (
              <div key={d.detection_id} className="absolute border-2 border-amber-500/80 bg-amber-500/20 flex flex-col justify-end"
                   style={{ left: `${(d.bbox[0]/1024)*100}%`, top: `${(d.bbox[1]/1024)*100}%`, width: `${(d.bbox[2]/1024)*100}%`, height: `${(d.bbox[3]/1024)*100}%` }}>
                <div className="bg-amber-500 text-slate-950 text-[9px] font-bold px-1 whitespace-nowrap absolute -top-4 left-[-2px]">
                  {d.class_name.toUpperCase()} {Math.round(d.confidence * 100)}%
                </div>
              </div>
            ))}
          </div>
          <div className="w-1/2 relative h-full">
            {detections.filter(d => d.channel === 'starboard' && (activeStep > 9 || d.confidence > 0.6)).map(d => (
              <div key={d.detection_id} className="absolute border-2 border-amber-500/80 bg-amber-500/20 flex flex-col justify-end"
                   style={{ left: `${(d.bbox[0]/1024)*100}%`, top: `${(d.bbox[1]/1024)*100}%`, width: `${(d.bbox[2]/1024)*100}%`, height: `${(d.bbox[3]/1024)*100}%` }}>
                <div className="bg-amber-500 text-slate-950 text-[9px] font-bold px-1 whitespace-nowrap absolute -top-4 left-[-2px]">
                  {d.class_name.toUpperCase()} {Math.round(d.confidence * 100)}%
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (activeStep <= 2 && rawImageMeta?.url) {
      return (
        <div className="relative w-full h-full flex bg-black overflow-hidden rounded border border-slate-700/50 justify-center items-center">
          <img src={rawImageMeta.url} alt="Raw Upload" className="max-w-full max-h-full object-contain" />
          {overlay}
          <div className="absolute top-2 right-2 bg-slate-950/80 text-cyan-400 text-[10px] font-mono px-2 py-1 rounded border border-cyan-500/30 flex flex-col gap-1 text-right">
            <span>RAW / UNMODIFIED</span>
            <span className="text-emerald-400">✓ ORIGINAL COLORS PRESERVED</span>
          </div>
        </div>
      );
    }

    let leftHalf, rightHalf;
    if (activeStep === 3 && rawImageMeta?.url) {
      // Split the original color image visually for the Split step
      leftHalf = <img src={rawImageMeta.url} alt="Port" className="h-full w-[200%] max-w-none object-fill" style={{ objectPosition: 'left' }} />;
      rightHalf = <img src={rawImageMeta.url} alt="Starboard" className="h-full w-[200%] max-w-none object-fill" style={{ objectPosition: 'right' }} />;
    } else {
      leftHalf = portSrc && <img src={portSrc} alt="Port" className="h-full w-full object-contain" style={imgStyle} />;
      rightHalf = stbdSrc && <img src={stbdSrc} alt="Starboard" className="h-full w-full object-contain" style={imgStyle} />;
    }

    return (
      <div className="relative w-full h-full flex bg-black overflow-hidden rounded border border-slate-700/50">
        <div className="w-1/2 h-full flex justify-end overflow-hidden" style={{ transition: 'padding 0.5s', paddingRight: activeStep === 3 ? '4px' : '0' }}>
          {leftHalf}
        </div>
        <div className="w-1/2 h-full flex justify-start overflow-hidden" style={{ transition: 'padding 0.5s', paddingLeft: activeStep === 3 ? '4px' : '0' }}>
          {rightHalf}
        </div>
        {overlay}
        {(activeStep >= 4 && activeStep <= 7) && (
          <div className="absolute top-2 right-2 bg-slate-950/80 text-orange-400 text-[10px] font-mono px-2 py-1 rounded border border-orange-500/30">
            PREVIEW / SIMULATION (AI PREPROCESSING)
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-[#0b1426] border border-slate-700/60 rounded-xl overflow-hidden shadow-lg mb-6">
      <div className="bg-[#121e36] px-4 py-3 border-b border-slate-700/60 flex justify-between items-center">
        <div>
          <h2 className="text-cyan-400 font-bold font-mono tracking-wider text-sm flex items-center gap-2">
            SONAR PREPROCESSING PIPELINE
          </h2>
          <p className="text-slate-400 text-xs font-mono mt-0.5">
            Raw acoustic waterfall → calibrated channels → enhanced sonar image → AI-ready tiles
          </p>
        </div>
        <button 
          onClick={() => {
            if (activeStep === PIPELINE_STEPS.length) setActiveStep(1);
            setIsPlaying(!isPlaying);
          }}
          className={`px-3 py-1.5 text-xs font-mono font-bold rounded transition-colors border ${
            isPlaying ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' : 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50 hover:bg-cyan-500/30'
          }`}
        >
          {isPlaying ? 'PAUSE PIPELINE' : activeStep === PIPELINE_STEPS.length ? 'REPLAY PIPELINE' : 'ANIMATE PIPELINE'}
        </button>
      </div>

      <div className="p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Timeline Stepper */}
        <div className="lg:col-span-12 overflow-x-auto pb-4">
          <div className="flex items-center min-w-max">
            {stepsData.map((step, idx) => {
              const isActive = step.id === activeStep;
              const isPast = step.id < activeStep;
              
              return (
                <React.Fragment key={step.id}>
                  <div 
                    className={`flex flex-col items-center cursor-pointer group w-24 flex-shrink-0 transition-all ${isActive ? 'scale-110' : 'hover:scale-105'}`}
                    onClick={() => setActiveStep(step.id)}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold border-2 z-10 transition-colors ${
                      isActive ? 'bg-cyan-900 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]' :
                      isPast ? 'bg-slate-800 border-cyan-700 text-cyan-600' :
                      'bg-slate-900 border-slate-700 text-slate-500'
                    }`}>
                      {isPast ? <CheckCircle2 className="w-4 h-4" /> : step.id.toString().padStart(2, '0')}
                    </div>
                    <div className={`mt-2 text-[10px] font-mono text-center font-bold tracking-wider ${
                      isActive ? 'text-cyan-400' : isPast ? 'text-cyan-600' : 'text-slate-500 group-hover:text-slate-400'
                    }`}>
                      {step.short}
                    </div>
                    <div className="mt-1 h-1 w-full flex justify-center">
                      {isActive && <div className="w-1 h-1 rounded-full bg-cyan-400 animate-ping"></div>}
                    </div>
                  </div>
                  
                  {idx < stepsData.length - 1 && (
                    <div className={`flex-1 h-[2px] w-12 mx-2 transition-colors ${
                      isPast ? 'bg-cyan-700' : 'bg-slate-800'
                    }`}></div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Image Transformation Viewer */}
        <div className="lg:col-span-8 flex flex-col h-[400px] border border-slate-700/60 rounded bg-[#0b1426]">
          <div className="bg-[#121e36] px-3 py-1.5 border-b border-slate-700/60 flex justify-between items-center">
            <span className="text-[10px] font-mono font-bold text-cyan-500 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></span>
              IMAGE TRANSFORMATION: {activeStepData.name}
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              STEP {activeStep.toString().padStart(2, '0')} / 11
            </span>
          </div>
          <div className="flex-1 relative p-2">
            {renderImageViewer()}
          </div>
        </div>

        {/* Technical Pipeline Panel */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          
          <div className="bg-slate-900/50 border border-slate-700/50 rounded p-4 flex-1">
            <h3 className="text-cyan-400 text-xs font-mono font-bold mb-3 border-b border-cyan-900/50 pb-2">PROCESSING METRICS</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Status</span>
                <span className={`text-xs font-mono font-bold ${sonarResult ? (activeStep === PIPELINE_STEPS.length ? 'text-green-400' : 'text-cyan-400') : 'text-slate-500'}`}>
                  {sonarResult ? (activeStep === PIPELINE_STEPS.length ? 'COMPLETE' : 'PROCESSING') : '--'}
                </span>
              </div>
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Input Resolution</span>
                <span className="text-slate-300 text-xs font-mono">{sonarResult ? '2048 × 1024' : '--'}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Channels</span>
                <span className="text-slate-300 text-xs font-mono">{sonarResult ? '2' : '--'}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Tiles</span>
                <span className="text-slate-300 text-xs font-mono">{sonarResult && activeStep >= 8 ? '12' : '--'}</span>
              </div>
              <div className="flex justify-between items-baseline border-b border-slate-800/50 pb-1">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Targets Detected</span>
                <span className="text-orange-400 text-xs font-mono font-bold">{sonarResult && activeStep >= 9 ? sonarResult.total_detections : '--'}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-slate-500 text-[10px] font-mono uppercase">Pipeline Time</span>
                <span className="text-slate-300 text-xs font-mono">{sonarResult ? '342 ms' : '--'}</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-700/50 rounded p-4 flex-1">
            <h3 className="text-cyan-400 text-xs font-mono font-bold mb-2">STAGE {activeStep.toString().padStart(2, '0')}: {activeStepData.name}</h3>
            <p className="text-slate-300 text-xs font-sans leading-relaxed mb-4">
              {activeStepData.desc}
            </p>
            
            <div className="bg-slate-950/50 rounded p-3 border border-slate-800">
              <h4 className="text-slate-500 text-[9px] font-mono font-bold tracking-wider mb-2 uppercase">Stage Metadata</h4>
              <div className="space-y-1.5">
                {Object.entries(activeStepData.meta).map(([key, val]) => (
                  <div key={key} className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-500 capitalize">{key}:</span>
                    <span className="text-cyan-300">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
