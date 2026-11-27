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

/** ?week= 값. 숫자가 아니면 이번 주(0) — NaN이 날짜 계산에 들어가면 toISOString이 던진다 */
export function parseWeekOffset(raw: string | null): number {
  const n = parseInt(raw ?? '', 10)
  return Number.isFinite(n) ? n : 0
}

/**
 * now가 든 주(월요일 시작, 일요일은 직전 주)의 월~금 날짜, weekOffset 주만큼 옮겨서.
 * UTC 메서드만 쓴다 — 예전에는 서버 시간대의 자정을 toISOString()으로 바꿔
 * 한국 시간에서 돌리면 날짜가 하루씩 앞당겨졌다(일~목). Vercel(UTC) 결과와 같게 맞춘다.
 */
export function weekDays(now: Date, weekOffset: number): string[] {
  const day = now.getUTCDay()
  const mondayDelta = day === 0 ? -6 : 1 - day
  const monday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + mondayDelta + weekOffset * 7)
  return [0, 1, 2, 3, 4].map(i => new Date(monday + i * 86_400_000).toISOString().slice(0, 10))
}
