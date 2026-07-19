export function formatTime(isoString) {
  if (!isoString) return '--:--:--'
  return isoString.slice(11, 19)
}

export function fmtEventType(type) {
  if (!type) return 'Unknown Event'
  return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
}

export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max)
}