export const API_BASE = 'http://localhost:8000'
export const WS_URL   = 'ws://localhost:8000/ws'

export const SEVERITY = {
  CRITICAL: {
    hex:        '#f87171',
    text:       'text-red-400',
    bg:         'bg-red-500/10',
    border:     'border-red-500/30',
    borderLeft: 'border-l-red-500',
    dot:        'bg-red-500',
    badge:      'bg-red-500/15 text-red-400 border border-red-500/30',
    glow:       'glow-red',
    flash:      true,
  },
  HIGH: {
    hex:        '#fb923c',
    text:       'text-orange-400',
    bg:         'bg-orange-500/10',
    border:     'border-orange-500/30',
    borderLeft: 'border-l-orange-400',
    dot:        'bg-orange-400',
    badge:      'bg-orange-500/15 text-orange-400 border border-orange-500/30',
    glow:       '',
    flash:      false,
  },
  MEDIUM: {
    hex:        '#facc15',
    text:       'text-yellow-400',
    bg:         'bg-yellow-500/10',
    border:     'border-yellow-500/30',
    borderLeft: 'border-l-yellow-400',
    dot:        'bg-yellow-400',
    badge:      'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
    glow:       '',
    flash:      false,
  },
  LOW: {
    hex:        '#34d399',
    text:       'text-emerald-400',
    bg:         'bg-emerald-500/10',
    border:     'border-emerald-500/30',
    borderLeft: 'border-l-emerald-400',
    dot:        'bg-emerald-400',
    badge:      'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    glow:       '',
    flash:      false,
  },
}

export function getSev(level) {
  return SEVERITY[level] || SEVERITY.LOW
}