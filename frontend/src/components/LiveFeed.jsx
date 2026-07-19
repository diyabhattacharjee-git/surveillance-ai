import { VideoOff } from 'lucide-react'

function Corners() {
  const base = 'absolute w-5 h-5 border-cyan-400/50'
  return (
    <>
      <div className={`${base} top-3 left-3 corner-tl`} />
      <div className={`${base} top-3 right-3 corner-tr`} />
      <div className={`${base} bottom-3 left-3 corner-bl`} />
      <div className={`${base} bottom-3 right-3 corner-br`} />
    </>
  )
}

export default function LiveFeed({ frame, isRunning, detCount }) {
  return (
    <div className="relative rounded-lg overflow-hidden bg-black border border-cyan-900/20 group">

      {/* Video / placeholder */}
      {frame ? (
        <img
          src={frame}
          alt="Surveillance live feed"
          className="w-full block"
          style={{ maxHeight: '400px', objectFit: 'contain' }}
        />
      ) : (
        <div className="h-[360px] flex flex-col items-center justify-center gap-3 dot-grid">
          <VideoOff size={40} className="text-slate-800" strokeWidth={1} />
          <p className="font-mono text-[11px] text-slate-700 tracking-[0.2em] uppercase">Feed Inactive</p>
          <p className="text-xs text-slate-800">Start webcam or upload a video file to begin</p>
        </div>
      )}

      {/* Scan line */}
      {isRunning && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="animate-scan absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent" />
        </div>
      )}

      {/* Corner decorators */}
      <Corners />

      {/* Top-left badges */}
      <div className="absolute top-3.5 left-8 flex items-center gap-2">
        {isRunning && (
          <span className="flex items-center gap-1.5 bg-red-600 text-white font-mono text-[9px] font-bold px-2 py-0.5 rounded tracking-widest">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse-slow" />
            REC
          </span>
        )}
        <span className="bg-black/70 border border-slate-700/40 text-slate-400 font-mono text-[9px] px-2 py-0.5 rounded tracking-widest">
          CAM_01 · MAIN GATE
        </span>
      </div>

      {/* Bottom-right detection counter */}
      {isRunning && detCount > 0 && (
        <div className="absolute bottom-3.5 right-8 bg-black/70 border border-cyan-500/30 text-cyan-400 font-mono text-[9px] px-2 py-0.5 rounded tracking-widest">
          {detCount} PERSON{detCount !== 1 ? 'S' : ''} DETECTED
        </div>
      )}

      {/* Bottom-left timestamp */}
      {isRunning && (
        <div className="absolute bottom-3.5 left-8 text-slate-700 font-mono text-[9px]">
          {new Date().toLocaleTimeString()} LOCAL
        </div>
      )}
    </div>
  )
}