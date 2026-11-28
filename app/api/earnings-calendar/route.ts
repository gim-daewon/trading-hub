import { NextResponse } from 'next/server'
import { failedDays, mapNasdaqEarning, parseWeekOffset, weekDays, type EarningEntry, type NasdaqEarningRow } from '@/lib/earnings-calendar'

export type { EarningEntry }

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json,text/plain,*/*',
  'Accept-Language': 'en-US,en;q=0.9',
}

// 못 받으면 null — 빈 배열(그날 실적 없음)과 구분해야 화면이 "실적 발표 없음"으로 속이지 않는다
async function fetchDay(dateStr: string): Promise<EarningEntry[] | null> {
  try {
    const url = `https://api.nasdaq.com/api/calendar/earnings?date=${dateStr}`
    const res = await fetch(url, { headers: HEADERS, next: { revalidate: 1800 } })
    if (!res.ok) return null
    const json = await res.json()
    const rows: NasdaqEarningRow[] = json?.data?.rows ?? []
    if (!Array.isArray(rows)) return []
    return rows.map(r => mapNasdaqEarning(r, dateStr)).filter((e): e is EarningEntry => e !== null)
  } catch (e) {
    console.error('[earnings-calendar]', dateStr, e)
    return null
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const offset = parseWeekOffset(searchParams.get('week'))
  const days = weekDays(new Date(), offset)
  const results = await Promise.all(days.map(fetchDay))
  const failed = failedDays(days, results)
  const entries = results.flatMap(r => r ?? [])
  return NextResponse.json({ days, failed, entries })
}
