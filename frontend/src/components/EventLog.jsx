import { Clock, RotateCcw } from 'lucide-react'
import { getSev } from '../lib/constants'
import { fmtEventType } from '../lib/utils'

function EventRow({ event }) {
  const s = getSev(event.severity)
  return (
    <div className="flex items-start gap-3 px-4 py-2.5 border-b border-slate-900/70 hover:bg-slate-900/30 transition-colors">
      <span className={`w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0 ${s.dot}`} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-slate-300 font-medium truncate">
          {fmtEventType(event.event_type)}
        </p>
        <p className="font-mono text-[9px] text-slate-600 mt-0.5">
          {event.entity_id} · {event.camera_id}
        </p>
      </div>
    </div>
  )
}

export default function EventLog({ events, onRefresh }) {
  return (
    <div className="border-t border-cyan-900/15 flex flex-col" style={{ maxHeight: '240px' }}>
      {/* Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-900/60 flex-shrink-0">
        <Clock size={10} className="text-slate-700" />
        <span className="font-mono text-[9px] font-bold tracking-[0.15em] text-slate-600 uppercase flex-1">
          Event Log — DB
        </span>
        <button
          onClick={onRefresh}
          className="font-mono text-[9px] text-cyan-700 hover:text-cyan-400 transition-colors flex items-center gap-1"
        >
          <RotateCcw size={9} />
          sync
        </button>
      </div>

      {/* Rows */}
      <div className="overflow-y-auto flex-1">
        {events.length === 0 ? (
          <p className="font-mono text-[9px] text-slate-700 text-center py-5 tracking-wider">
            NO RECORDS
          </p>
        ) : (
          events.map((ev, i) => <EventRow key={i} event={ev} />)
        )}
      </div>
    </div>
  )
}