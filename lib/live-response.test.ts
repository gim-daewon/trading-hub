/**
 * 실시간 시세 응답 읽기 — 실패 응답이 받아 둔 값을 지우지 않는다(밤작업 2026-11-27).
 * /api/live는 조회가 실패해도 200 + { quotes: {}, open: false, error }를 준다.
 * 예전 훅은 이것을 그대로 받아 보이던 등락률을 지우고, 장중에도 "장 마감"을 띄웠다.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { readLiveResponse } from './live-response.ts'

test('정상 응답은 시세·장 열림·시각·권고 간격을 읽는다', () => {
  const r = readLiveResponse(true, { quotes: { AAPL: { price: 1, pct: 2 } }, open: true, at: 5, suggestedIntervalMs: 70_000 })
  assert.deepEqual(r, { quotes: { AAPL: { price: 1, pct: 2 } }, open: true, at: 5, suggestedIntervalMs: 70_000 })
})

test('라우트가 error를 실어 보낸 응답은 실패(null) — 빈 시세와 "장 마감"으로 덮지 않는다', () => {
  assert.equal(readLiveResponse(true, { quotes: {}, open: false, at: 5, error: 'Error: timeout' }), null)
})

test('HTTP 오류·객체가 아닌 본문은 실패(null)', () => {
  assert.equal(readLiveResponse(false, { quotes: {}, open: true }), null)
  assert.equal(readLiveResponse(true, null), null)
  assert.equal(readLiveResponse(true, 'oops'), null)
})

test('빠진 값: quotes는 빈 객체, at은 지금, 권고 간격은 0', () => {
  const r = readLiveResponse(true, { open: false })
  assert.ok(r)
  assert.deepEqual(r.quotes, {})
  assert.ok(r.at > 0)
  assert.equal(r.suggestedIntervalMs, 0)
})

test('app/components/useLiveQuotes.ts: 응답은 readLiveResponse로 읽는다', () => {
  const src = readFileSync(new URL('../app/components/useLiveQuotes.ts', import.meta.url), 'utf8')
  assert.match(src, /readLiveResponse\(/)
})
