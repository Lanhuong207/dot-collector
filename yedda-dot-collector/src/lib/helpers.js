export const EVIDENCE_MIN_CHARS = 50
export const charCount = (s) => s.trim().length

export const todayISO = () => new Date().toISOString().slice(0, 10)
export const monthOf  = (iso) => (iso || '').slice(0, 7)

export const weekKey = (iso) => {
  try {
    const d = new Date(iso + 'T00:00:00')
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
    const day = t.getUTCDay() || 7
    t.setUTCDate(t.getUTCDate() + 4 - day)
    const yearStart = new Date(Date.UTC(t.getUTCFullYear(), 0, 1))
    const wk = Math.ceil((((t - yearStart) / 86400000) + 1) / 7)
    return t.getUTCFullYear() + '-W' + String(wk).padStart(2, '0')
  } catch { return '' }
}

export const recentWeeks = (dots) => {
  const wks = [...new Set(dots.map(d => weekKey(d.date)).filter(Boolean))].sort().reverse()
  return { thisWeek: wks[0] || null, lastWeek: wks[1] || null }
}

export const aggregate = (dots) => {
  const byEmp = {}
  for (const d of dots) {
    if (!byEmp[d.empId]) byEmp[d.empId] = []
    byEmp[d.empId].push(d)
  }
  return byEmp
}

export const empStats = (dots) => {
  if (!dots.length) return null
  const byAttr = {}
  for (const d of dots) {
    if (!byAttr[d.attribute]) byAttr[d.attribute] = []
    byAttr[d.attribute].push(d.score)
  }
  const attrAvgs = Object.entries(byAttr).map(([a, arr]) => ({
    attribute: a,
    avg: arr.reduce((x, y) => x + y, 0) / arr.length,
    n: arr.length,
  }))
  const avg = dots.reduce((x, d) => x + d.score, 0) / dots.length
  const sorted   = [...attrAvgs].sort((a, b) => b.avg - a.avg)
  const strengths  = sorted.filter(x => x.avg > 0).slice(0, 3)
  const weaknesses = [...attrAvgs].filter(x => x.avg < 0).sort((a, b) => a.avg - b.avg).slice(0, 3)
  const chron = [...dots].sort((a, b) => a.date.localeCompare(b.date))
  let trend = 0
  if (chron.length >= 4) {
    const k     = Math.max(1, Math.floor(chron.length / 3))
    const first = chron.slice(0, k)
    const last  = chron.slice(-k)
    const fa    = first.reduce((x, d) => x + d.score, 0) / first.length
    const la    = last.reduce((x, d) => x + d.score, 0) / last.length
    trend = la - fa
  }
  return { avg, n: dots.length, attrAvgs, strengths, weaknesses, trend }
}

export const scoreColor = (s) => {
  if (s >= 1.2)  return 'var(--pos2)'
  if (s >= 0.4)  return 'var(--pos1)'
  if (s > -0.4)  return 'var(--neu)'
  if (s > -1.2)  return 'var(--neg1)'
  return 'var(--neg2)'
}

export const scoreBg = (s) => {
  if (s >= 1.2)  return 'rgba(52,199,123,0.14)'
  if (s >= 0.4)  return 'rgba(120,190,90,0.13)'
  if (s > -0.4)  return 'rgba(150,160,180,0.12)'
  if (s > -1.2)  return 'rgba(255,170,60,0.14)'
  return 'rgba(255,90,90,0.15)'
}
