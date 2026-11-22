// Nasdaq 실적 달력 행 → 화면용 행.
// 형식 출처: 2026-11-23 api.nasdaq.com/api/calendar/earnings 실측
//  - 키는 epsForecast(예상)·eps(실제, 발표 뒤에만 있음). eps_forecast·eps_actual은 없다
//  - 값은 '$1.24', 음수는 '($0.17)', 없으면 '' 또는 'N/A'
//  - time은 'time-pre-market' · 'time-after-hours' · 'time-not-supplied'

export interface EarningEntry {
  symbol: string
  name: string
  date: string           // YYYY-MM-DD
  epsEstimate: number | null
  epsActual: number | null
  time: 'pre' | 'post' | 'tbd'
  noOfEsts: number
}

export interface NasdaqEarningRow {
  symbol?: string
  name?: string
  epsForecast?: string
  eps?: string
  time?: string
  noOfEsts?: string
}

export function parseNasdaqEps(s: string | undefined): number | null {
  const t = (s ?? '').trim()
  if (!t) return null
  const neg = t.startsWith('(') && t.endsWith(')')
  const n = Number(t.replace(/[()$,\s]/g, ''))
  if (!Number.isFinite(n)) return null // 'N/A' 등
  return neg ? -n : n
}

function timeOf(s: string | undefined): EarningEntry['time'] {
  const t = (s ?? '').toLowerCase()
  if (t.includes('pre-market') || t.includes('before')) return 'pre'
  if (t.includes('after')) return 'post'
  return 'tbd'
}

export function mapNasdaqEarning(r: NasdaqEarningRow, date: string): EarningEntry | null {
  const symbol = r.symbol?.toUpperCase() ?? ''
  if (!symbol) return null
  return {
    symbol,
    name: r.name ?? '',
    date,
    epsEstimate: parseNasdaqEps(r.epsForecast),
    epsActual: parseNasdaqEps(r.eps),
    time: timeOf(r.time),
    noOfEsts: parseInt(r.noOfEsts ?? '') || 0,
  }
}
