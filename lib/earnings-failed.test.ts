import { test } from 'node:test'
import assert from 'node:assert/strict'
import { earningsEmptyText, failedDays } from './earnings-calendar.ts'

test('못 받은 날(null)만 failed로 모은다 — 받았는데 빈 날은 넣지 않는다', () => {
  const days = ['2026-11-30', '2026-12-01', '2026-12-02']
  assert.deepEqual(failedDays(days, [[], null, []]), ['2026-12-01'])
  assert.deepEqual(failedDays(days, [[], [], []]), [])
})

test('못 받은 날을 "실적 발표 없음"으로 보이지 않는다', () => {
  // 주 전체를 못 받음(네트워크 오류) — 고를 날 자체가 없다
  assert.ok(earningsEmptyText(undefined, undefined).includes('불러오지 못했다'))
  // 그날만 Nasdaq 응답 실패
  assert.ok(earningsEmptyText('2026-12-01', ['2026-12-01']).includes('불러오지 못했다'))
  // 받았는데 정말 비었음
  assert.equal(earningsEmptyText('2026-12-01', []), '실적 발표 없음')
  assert.equal(earningsEmptyText('2026-12-01', undefined), '실적 발표 없음')
})
