/**
 * 라이브 스캔 예비 경로(스냅샷이 없을 때, 미국)의 행 만들기 — 2026-11-22 밤작업.
 * app/api/screener/route.ts가 computeFlow 결과에서 필드를 손으로 골랐는데 chg1·high·atr14를 빠뜨렸고,
 * 나스닥 목록에서 거래대금(dollarVol)도 버렸다. 그래서 그 경로에서는 낙폭 반등이 두 탭 다 늘 비고
 * (buildRebound가 dollarVol >= minVol로 거른다) 손절·익절가(atr14)도 안 나왔다.
 * 스냅샷 경로(mapScreenerRow)와 같은 필드를 채우는지로 앞으로의 누락도 잡는다.
 * 사용: npm test
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mapLiveRow, mapScreenerRow, type DbScreenerRow } from './screener-row.ts'
import type { FlowMetrics } from './flow.ts'

const 지표: FlowMetrics = {
  f5: 1, f20: 2, f60: 3, rvol: 1.2, chg20: 4, chg1: -2.5, avgDollarVol: 8e8, pctB: 0.5,
  vwma20: 190, vwma60: 180, wClose: 199, wVwma20: 185, wVwma60: 170, wAboveRun: 2,
  low: 195, atr14: 4, high: 205, wLow: 180, aboveRun: 3, prevRun: 5, wPrevRun: 7,
}
const 종목 = { symbol: 'AAPL', name: 'Apple', sector: 'Tech', marketCap: 3e12, dollarVol: 1e9 }

test('chg1·high·atr14·dollarVol을 넘긴다 — 낙폭 반등과 손절·익절가가 쓴다', () => {
  const r = mapLiveRow(종목, 지표, 200)
  assert.equal(r.chg1, -2.5)
  assert.equal(r.high, 205)
  assert.equal(r.atr14, 4)
  assert.equal(r.dollarVol, 1e9)
  assert.equal(r.price, 200)
  assert.equal(r.tier, 'large')
})

test('스냅샷 경로가 채우는 필드를 라이브 경로도 모두 채운다(스냅샷 전용 셋 빼고)', () => {
  const 스냅샷전용 = new Set(['display', 'capKnown', 'premium'])
  const 전부: DbScreenerRow = {
    symbol: 'AAPL', name: 'Apple', sector: 'Tech', market_cap: 3e12, cap_known: true,
    f5: 1, f20: 2, f60: 3, rvol: 1.2, chg20: 4, pct_b: 0.5, price: 200,
    vwma20: 190, vwma60: 180, above_run: 3, prev_run: 5,
    w_close: 199, w_vwma20: 185, w_vwma60: 170, w_above_run: 2, w_prev_run: 7,
    low: 195, w_low: 180, high: 205, chg1: -2.5, atr14: 4, dollar_vol: 1e9,
    display: 'AAPL', premium: null,
  }
  const 스냅샷 = mapScreenerRow(전부, 'us') as unknown as Record<string, unknown>
  const 라이브 = mapLiveRow(종목, 지표, 200) as unknown as Record<string, unknown>
  const 빠짐 = Object.keys(스냅샷).filter(k => !스냅샷전용.has(k) && 라이브[k] === undefined)
  assert.deepEqual(빠짐, [])
})

test('app/api/screener/route.ts: 라이브 행은 mapLiveRow로 만들고, 나스닥 목록에서 거래대금을 버리지 않는다', () => {
  const src = readFileSync(new URL('../app/api/screener/route.ts', import.meta.url), 'utf8')
  assert.ok(src.includes('mapLiveRow('), 'mapLiveRow를 안 쓴다')
  assert.ok(!/wClose:\s*m\.wClose/.test(src), '라이브 행 매핑 복사본이 남았다')
  assert.ok(!/\.map\(\(\{ symbol, name, sector, marketCap \}\)/.test(src), 'dollarVol을 버린다')
})
