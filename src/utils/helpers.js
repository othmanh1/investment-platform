export const fmt = (n, decimals = 2) => {
  if (n === null || n === undefined || isNaN(n)) return '—'
  return new Intl.NumberFormat('fr-FR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n)
}

export const fmtEur = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '—'
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

export const fmtPct = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '—'
  return (n >= 0 ? '+' : '') + fmt(n, 2) + '%'
}

export const pnlColor = (val) => {
  if (!val || val === 0) return 'text-slate-400'
  return val > 0 ? 'text-emerald-400' : 'text-red-400'
}

export const pnlBg = (val) => {
  if (!val || val === 0) return ''
  return val > 0 ? 'bg-emerald-900/20' : 'bg-red-900/20'
}

export const zoneInfo = (current, target, strongBuy) => {
  if (!current || !target) return { label: '—', color: 'text-slate-400', bg: 'bg-slate-800', emoji: '⬜' }
  const dist = ((current - target) / target) * 100
  if (strongBuy && current <= strongBuy) return { label: 'Strong Buy', color: 'text-emerald-300', bg: 'bg-emerald-900/30', emoji: '💚', dist }
  if (current <= target) return { label: "Zone d'entrée", color: 'text-green-400', bg: 'bg-green-900/20', emoji: '🟢', dist }
  if (dist <= 20) return { label: 'Surveillance', color: 'text-yellow-400', bg: 'bg-yellow-900/20', emoji: '🟡', dist }
  return { label: 'Hors zone', color: 'text-red-400', bg: 'bg-red-900/20', emoji: '🔴', dist }
}

export const exportCSV = (rows, filename) => {
  if (!rows.length) return
  const keys = Object.keys(rows[0])
  const csv = [keys.join(','), ...rows.map(r => keys.map(k => `"${(r[k] ?? '').toString().replace(/"/g, '""')}"`).join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click()
  URL.revokeObjectURL(url)
}

export const THEMES_LIST = ['Défense Europe', 'Space Economy', 'AI Infrastructure', 'Nucléaire/Énergie', 'Critical Minerals', 'Cybersécurité', 'Géopolitique MO', 'Autre']
export const ACCOUNT_TYPES = ['PEA', 'CTO']
export const THEME_COLORS = {
  'Défense Europe': '#3b82f6',
  'Space Economy': '#8b5cf6',
  'AI Infrastructure': '#06b6d4',
  'Nucléaire/Énergie': '#f97316',
  'Critical Minerals': '#84cc16',
  'Cybersécurité': '#ec4899',
  'Géopolitique MO': '#f59e0b',
  'Autre': '#64748b',
}
