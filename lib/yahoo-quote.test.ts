import { test } from 'node:test'
import assert from 'node:assert/strict'
import { yahooChange } from './yahoo-meta.ts'

test('가격이 없으면 0이 아니라 null — 예전에는 0원·-100%로 홈에 떴다', () => {
  assert.equal(yahooChange({ previousClose: 100 }), null)
  assert.equal(yahooChange({ regularMarketPrice: NaN, previousClose: 100 }), null)
})

test('등락: previousClose, 없으면 chartPreviousClose 기준', () => {
  assert.deepEqual(yahooChange({ regularMarketPrice: 110, previousClose: 100 }), { price: 110, change: 10, changePct: 10 })
  assert.deepEqual(yahooChange({ regularMarketPrice: 90, chartPreviousClose: 100 }), { price: 90, change: -10, changePct: -10 })
})

test('전일 종가가 없으면 등락 0', () => {
  assert.deepEqual(yahooChange({ regularMarketPrice: 50 }), { price: 50, change: 0, changePct: 0 })
})
