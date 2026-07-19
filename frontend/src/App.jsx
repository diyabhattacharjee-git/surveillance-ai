import { useState, useEffect, useRef, useCallback } from 'react'
import { Activity, Shield, Cpu, AlertTriangle } from 'lucide-react'

import { API_BASE, WS_URL } from './lib/constants'

import Topbar         from './components/Topbar'
import LiveFeed       from './components/LiveFeed'
import Controls       from './components/Controls'
import ThreatMeter    from './components/ThreatMeter'
import IncidentReport from './components/IncidentReport'
import AlertPanel     from './components/AlertPanel'
import EventLog       from './components/EventLog'

/* ── tiny section header ─────────────────────────────── */
function SectionTitle({ icon: Icon, label, iconClass = 'text-cyan-400' }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      {Icon && <Icon size={12} className={iconClass} strokeWidth={2.5} />}
      <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-slate-600 uppercase">
        {label}
      </span>
    </div>
  )
}

/* ── card wrapper ────────────────────────────────────── */
function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl border border-cyan-900/15 bg-[#060f23] ${className}`}>
      {children}
    </div>
  )
}

/* ══════════════════════════════════════════════════════ */
export default function App() {
  const [frame,      setFrame]      = useState(null)
  const [threat,     setThreat]     = useState({ score: 0, level: 'LOW', reasons: [] })
  const [liveAlerts, setLiveAlerts] = useState([])
  const [dbEvents,   setDbEvents]   = useState([])
  const [report,     setReport]     = useState(null)
  const [isRunning,  setIsRunning]  = useState(false)
  const [detCount,   setDetCount]   = useState(0)

  const wsRef = useRef(null)

  /* ── WebSocket ─────────────────────────────────────── */
  const connectWS = useCallback(() => {
    // don't double-open
    if (wsRef.current && wsRef.current.readyState < 2) return

    const ws = new WebSocket(WS_URL)
    wsRef.current = ws

    ws.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data)
        if (data.type !== 'frame') return

        setFrame(`data:image/jpeg;base64,${data.frame}`)
        setThreat(data.threat ?? { score: 0, level: 'LOW', reasons: [] })
        setDetCount(data.detections?.length ?? 0)

        if (data.events?.length > 0) {
          setLiveAlerts(prev => [...data.events, ...prev].slice(0, 80))
        }
        if (data.report) {
          setReport(data.report)
        }
      } catch (_) {}
    }

    ws.onerror = () => ws.close()

    ws.onclose = () => {
      // auto-reconnect only while still "running"
      setTimeout(() => {
        if (isRunning) connectWS()
      }, 2000)
    }
  }, [isRunning])

  /* ── DB fetch ──────────────────────────────────────── */
  const fetchDbEvents = async () => {
    try {
      const res = await fetch(`${API_BASE}/events`)
      if (!res.ok) return
      setDbEvents(await res.json())
    } catch (_) {}
  }

  useEffect(() => {
    fetchDbEvents()
  }, [])

  /* ── Controls ──────────────────────────────────────── */
  const startWebcam = async () => {
    try {
      await fetch(`${API_BASE}/start/webcam`, { method: 'POST' })
      setIsRunning(true)
      connectWS()
    } catch (_) {}
  }

  const stopProcessing = async () => {
    try {
      await fetch(`${API_BASE}/stop`, { method: 'POST' })
    } catch (_) {}
    setIsRunning(false)
    wsRef.current?.close()
  }

  const uploadVideo = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const form = new FormData()
    form.append('file', file)
    try {
      await fetch(`${API_BASE}/upload`, { method: 'POST', body: form })
      setIsRunning(true)
      connectWS()
    } catch (_) {}
    // reset input so same file can be re-selected
    e.target.value = ''
  }

  /* ── Render ────────────────────────────────────────── */
  return (
    /* Outer wrapper: full height, no overflow, dot-grid bg */
    <div className="flex flex-col h-full dot-grid overflow-hidden">

      <Topbar isRunning={isRunning} detCount={detCount} threat={threat} />

      {/* Body — main panel + sidebar */}
      <div className="flex flex-1 min-h-0">

        {/* ── Main Panel ───────────────────────────────── */}
        <main className="flex-1 flex flex-col gap-4 p-4 overflow-y-auto min-w-0">

          {/* Live Feed */}
          <Card>
            <div className="p-4">
              <SectionTitle icon={Activity} label="Live Feed — CAM_01" />
              <LiveFeed frame={frame} isRunning={isRunning} detCount={detCount} />
            </div>
          </Card>

          {/* Controls */}
          <Card>
            <div className="p-4">
              <SectionTitle icon={Cpu} label="Input Controls" iconClass="text-slate-600" />
              <Controls
                isRunning={isRunning}
                onWebcam={startWebcam}
                onUpload={uploadVideo}
                onStop={stopProcessing}
                onRefresh={fetchDbEvents}
              />
            </div>
          </Card>

          {/* Threat Meter */}
          <Card>
            <div className="p-4">
              <SectionTitle icon={Shield} label="Threat Assessment" iconClass="text-orange-400" />
              <ThreatMeter threat={threat} />
            </div>
          </Card>

          {/* AI Incident Report — only when present */}
          {report && <IncidentReport report={report} />}

        </main>

        {/* ── Sidebar ──────────────────────────────────── */}
        <aside className="w-[360px] flex-shrink-0 flex flex-col border-l border-cyan-900/15 bg-[#060f23]/80 overflow-hidden">

          {/* Alerts header */}
          <div className="flex items-center gap-2 px-4 py-3 border-b border-cyan-900/15 flex-shrink-0">
            <AlertTriangle size={11} className="text-orange-400" />
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase flex-1">
              Live Alerts
            </span>
            {liveAlerts.length > 0 && (
              <span className="bg-orange-500/15 text-orange-400 border border-orange-500/25 font-mono text-[9px] px-1.5 py-0.5 rounded font-bold">
                {liveAlerts.length}
              </span>
            )}
          </div>

          {/* Alert list */}
          <AlertPanel events={liveAlerts} />

          {/* DB event log */}
          <EventLog events={dbEvents} onRefresh={fetchDbEvents} />

        </aside>
      </div>
    </div>
  )
}