import { ChevronRight } from 'lucide-react'
import { getSev } from '../lib/constants'

const R = 38
const ARC = Math.PI * R  // half-circle circumference ≈ 119.4

export default function ThreatMeter({ threat }) {
  const { score = 0, level = 'LOW', reasons = [] } = threat
  const s = getSev(level)
  const filled = (score / 100) * ARC

  return (
    <div className="flex items-start gap-5">

      {/* SVG half-circle gauge */}
      <div className="flex-shrink-0 w-[108px]">
        <svg viewBox="0 0 100 58" className="w-full overflow-visible">
          {/* Background arc */}
          <path
            d="M 11 54 A 38 38 0 0 1 89 54"
            fill="none"
            stroke="#0f172a"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Filled arc */}
          <path
            d="M 11 54 A 38 38 0 0 1 89 54"
            fill="none"
            stroke={s.hex}
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${ARC}`}
            style={{ transition: 'stroke-dasharray 0.6s ease, stroke 0.4s ease' }}
          />
          {/* Score number */}
          <text
            x="50" y="50"
            textAnchor="middle"
            fontSize="20"
            fontWeight="700"
            fontFamily="'JetBrains Mono', monospace"
            fill={s.hex}
            style={{ transition: 'fill 0.4s ease' }}
          >
            {score}
          </text>
        </svg>
        <p className="text-center font-mono text-[9px] text-slate-700 tracking-widest -mt-1">
          / 100
        </p>
      </div>

      {/* Level + reasons */}
      <div className="flex-1 min-w-0 pt-1">
        <div className="flex items-center gap-2 mb-2">
          <span className={`font-display font-bold text-2xl tracking-widest leading-none ${s.text}`}>
            {level}
          </span>
          <span className={`font-mono text-[9px] px-2 py-0.5 rounded font-bold tracking-wider ${s.badge}`}>
            RISK
          </span>
        </div>

        {reasons.length > 0 ? (
          <ul className="space-y-1.5">
            {reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-slate-400">
                <ChevronRight size={10} className="flex-shrink-0 mt-0.5 text-slate-700" />
                {r}
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-mono text-[10px] text-slate-700 italic">No anomalies detected</p>
        )}
      </div>
    </div>
  )
}