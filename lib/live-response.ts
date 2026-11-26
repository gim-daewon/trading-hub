/**
 * /api/live 응답 읽기 — app/components/useLiveQuotes.ts가 쓴다. 시험: lib/live-response.test.ts
 *
 * 라우트(app/api/live/route.ts)는 조회가 실패해도 화면을 죽이지 않으려고
 * 200 + { quotes: {}, open: false, error }를 준다. 이것을 정상 응답처럼 받으면
 * 받아 둔 등락률이 사라지고 장중에도 "장 마감"이 뜬다. 그래서 실패는 null로 돌려준다.
 */
export interface LiveQuoteLite { price: number; pct: number }

export interface LiveRead {
  quotes: Record<string, LiveQuoteLite>
  open: boolean
  at: number
  suggestedIntervalMs: number
}

export function readLiveResponse(ok: boolean, body: unknown): LiveRead | null {
  if (!ok || !body || typeof body !== 'object') return null
  const j = body as Record<string, unknown>
  if (j.error) return null
  const quotes = j.quotes && typeof j.quotes === 'object' ? j.quotes as Record<string, LiveQuoteLite> : {}
  const at = Number(j.at)
  return {
    quotes,
    open: !!j.open,
    at: Number.isFinite(at) && at > 0 ? at : Date.now(),
    suggestedIntervalMs: Number(j.suggestedIntervalMs) || 0,
  }
}
