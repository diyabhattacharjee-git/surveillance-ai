import { Shield, ShieldAlert, Radio, Eye } from 'lucide-react'
import { getSev } from '../lib/constants'

export default function Topbar({ isRunning, detCount, threat }) {
  const s = getSev(threat.level)

  return (
    <header className="flex items-center justify-between px-5 py-2.5 bg-[#020817] border-b border-cyan-900/20 flex-shrink-0">

      {/* Left — brand + status */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Shield size={14} className="text-cyan-400" />
          </div>
          <div className="leading-none">
            <p className="font-display font-bold text-cyan-400 text-sm tracking-[0.1em] uppercase">
              SurveillanceAI
            </p>
            <p className="font-mono text-[8px] text-slate-700 tracking-widest mt-0.5">
              AUTONOMOUS INTELLIGENCE SYSTEM
            </p>
          </div>
        </div>

        <div className="w-px h-6 bg-slate-800" />

        {/* Live dot */}
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-emerald-400 animate-pulse-slow' : 'bg-slate-700'}`} />
          <span className="font-mono text-[10px] text-slate-500 tracking-wider">
            {isRunning ? 'PROCESSING' : 'STANDBY'}
          </span>
        </div>

        {/* Camera */}
        <div className="flex items-center gap-1.5">
          <Radio size={10} className={isRunning ? 'text-cyan-500 animate-pulse-slow' : 'text-slate-700'} />
          <span className="font-mono text-[10px] text-slate-600">CAM_01 · MAIN GATE</span>
        </div>
      </div>

      {/* Right — stats + threat */}
      <div className="flex items-center gap-5">
        <div className="flex items-center gap-1.5">
          <Eye size={11} className="text-slate-600" />
          <span className="font-mono text-[10px] text-slate-500">{detCount} detected</span>
        </div>

        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider ${s.badge} ${s.flash ? 'animate-flash' : ''}`}>
          <ShieldAlert size={10} />
          THREAT: {threat.level} · {threat.score}/100
        </div>

        <span className="font-mono text-[10px] text-slate-700">
          {new Date().toLocaleTimeString()}
        </span>
      </div>
    </header>
  )
}