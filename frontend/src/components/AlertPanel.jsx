import { Clock, ShieldOff } from 'lucide-react'
import { getSev } from '../lib/constants'
import { formatTime, fmtEventType } from '../lib/utils'

function AlertItem({ event }) {
  const s = getSev(event.severity)
  return (
    <div className={`border-l-[3px] ${s.borderLeft} ${s.bg} rounded-r-lg px-3 py-2.5 mb-2 animate-slide-down ${s.flash ? 'animate-flash' : ''}`}>
      <div className="flex items-center justify-between mb-1">
        <span className={`font-mono text-[10px] font-bold tracking-wider ${s.text}`}>
          {fmtEventType(event.event_type)}
        </span>
        <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded font-bold ${s.badge}`}>
          {event.severity}
        </span>
      </div>
      <p className="text-[11px] text-slate-400 leading-relaxed">
        {event.description}
      </p>
      <div className="flex items-center gap-1.5 mt-1.5">
        <Clock size={9} className="text-slate-700" />
        <span className="font-mono text-[9px] text-slate-600">
          {formatTime(event.timestamp)} UTC · {event.camera_id}
        </span>
      </div>
    </div>
  )
}

export default function AlertPanel({ events }) {
  return (
    <div className="flex-1 overflow-y-auto p-3 min-h-0">
      {events.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 gap-2.5">
          <ShieldOff size={28} className="text-slate-800" strokeWidth={1} />
          <p className="font-mono text-[10px] text-slate-700 tracking-widest uppercase">
            No active alerts
          </p>
        </div>
      ) : (
        events.map((ev, i) => <AlertItem key={i} event={ev} />)
      )}
    </div>
  )
}