import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseNasdaqEps, mapNasdaqEarning } from './earnings-calendar.ts'

// 2026-11-23 api.nasdaq.com/api/calendar/earnings 실제 응답에서 옮긴 행
const REPORTED = {
  eps: '$1.73', surprise: '39.52', time: 'time-not-supplied', symbol: 'BJ',
  name: "BJ's Wholesale Club Holdings, Inc.", marketCap: '$13,989,352,400',
  fiscalQuarterEnding: 'Oct/2026', epsForecast: '$1.24', noOfEsts: '11',
}
const UPCOMING = {
  lastYearRptDt: '11/25/2025', lastYearEPS: '$2.35', time: 'time-after-hours', symbol: 'DELL',
  name: 'Dell Technologies Inc.', marketCap: '$198,716,916,000',
  fiscalQuarterEnding: 'Oct/2026', epsForecast: '$6.55', noOfEsts: '8',
}

test('EPS 글자: $·괄호 음수·빈칸·N/A', () => {
  assert.equal(parseNasdaqEps('$1.24'), 1.24)
  assert.equal(parseNasdaqEps('($0.17)'), -0.17)
  assert.equal(parseNasdaqEps('$0.00'), 0) // 0은 '값 없음'이 아니다
  assert.equal(parseNasdaqEps(''), null)
  assert.equal(parseNasdaqEps('N/A'), null)
  assert.equal(parseNasdaqEps(undefined), null)
})

test('발표된 행: 실제(eps)와 예상(epsForecast)을 읽는다', () => {
  const e = mapNasdaqEarning(REPORTED, '2026-11-20')
  assert.equal(e?.epsActual, 1.73)
  assert.equal(e?.epsEstimate, 1.24)
  assert.equal(e?.noOfEsts, 11)
  assert.equal(e?.date, '2026-11-20')
})

test('발표 전 행: 실제는 null, 예상은 숫자, 장후', () => {
  const e = mapNasdaqEarning(UPCOMING, '2026-11-24')
  assert.equal(e?.epsActual, null)
  assert.equal(e?.epsEstimate, 6.55)
  assert.equal(e?.time, 'post')
})

test('발표 시각: time-pre-market은 장전, time-not-supplied는 미정', () => {
  assert.equal(mapNasdaqEarning({ ...UPCOMING, time: 'time-pre-market' }, '2026-11-24')?.time, 'pre')
  assert.equal(mapNasdaqEarning(REPORTED, '2026-11-20')?.time, 'tbd')
})

test('심볼이 없는 행은 버린다, 예상 수 N/A는 0', () => {
  assert.equal(mapNasdaqEarning({ ...UPCOMING, symbol: '' }, '2026-11-24'), null)
  assert.equal(mapNasdaqEarning({ ...REPORTED, noOfEsts: 'N/A' }, '2026-11-20')?.noOfEsts, 0)
})
