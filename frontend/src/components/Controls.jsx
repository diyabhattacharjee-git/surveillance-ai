import { useRef } from 'react'
import { Video, VideoOff, Upload, RotateCcw, Wifi, WifiOff } from 'lucide-react'

function Btn({ onClick, disabled = false, variant = 'secondary', children }) {
  const base = 'flex items-center gap-2 px-4 py-2 rounded-lg font-display font-semibold text-sm tracking-wide transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed border'
  const variants = {
    primary:   'bg-cyan-700/80 hover:bg-cyan-600 text-white border-cyan-600/40',
    secondary: 'bg-slate-800/80 hover:bg-slate-700 text-slate-200 border-slate-700/50',
    danger:    'bg-red-900/50 hover:bg-red-800/60 text-red-300 border-red-700/40',
    ghost:     'bg-transparent hover:bg-slate-800/50 text-slate-500 border-slate-800/60',
  }
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  )
}

export default function Controls({ isRunning, onWebcam, onUpload, onStop, onRefresh }) {
  const fileRef = useRef(null)

  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      <Btn variant="primary" onClick={onWebcam} disabled={isRunning}>
        <Video size={14} />
        Start Webcam
      </Btn>

      <Btn variant="secondary" onClick={() => fileRef.current?.click()} disabled={isRunning}>
        <Upload size={14} />
        Upload Video
      </Btn>

      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={onUpload}
      />

      <Btn variant="danger" onClick={onStop} disabled={!isRunning}>
        <VideoOff size={14} />
        Stop
      </Btn>

      <div className="flex-1" />

      <Btn variant="ghost" onClick={onRefresh}>
        <RotateCcw size={12} />
        Refresh DB
      </Btn>

      <div className="flex items-center gap-1.5 border border-slate-800 px-3 py-2 rounded-lg">
        {isRunning
          ? <Wifi size={11} className="text-emerald-400" />
          : <WifiOff size={11} className="text-slate-700" />
        }
        <span className="font-mono text-[9px] text-slate-600">
          {isRunning ? 'WS CONNECTED' : 'WS IDLE'}
        </span>
      </div>
    </div>
  )
}