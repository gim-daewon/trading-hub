import { test } from 'node:test'
import assert from 'node:assert/strict'
import { weekDays, parseWeekOffset } from './earnings-calendar.ts'

test('주 날짜는 UTC 기준 월~금이다(서버 시간대와 무관)', () => {
  // 2026-11-26(목) 15:30 UTC — 한국 시간으로는 11-27 00:30
  const now = new Date(Date.UTC(2026, 10, 26, 15, 30))
  assert.deepEqual(weekDays(now, 0), ['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'])
  assert.deepEqual(weekDays(now, 1), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'])
  assert.deepEqual(weekDays(now, -1), ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20'])
})

test('일요일은 직전 월요일의 주로 본다', () => {
  const sunday = new Date(Date.UTC(2026, 10, 29, 12))
  assert.equal(weekDays(sunday, 0)[0], '2026-11-23')
})

test('week 값: 숫자가 아니면 0(이번 주) — 예전에는 Invalid Date로 500이 났다', () => {
  assert.equal(parseWeekOffset(null), 0)
  assert.equal(parseWeekOffset('abc'), 0)
  assert.equal(parseWeekOffset('2'), 2)
  assert.equal(parseWeekOffset('-1'), -1)
})
