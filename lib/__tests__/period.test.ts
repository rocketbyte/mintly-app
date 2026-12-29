import { test } from 'node:test';
import assert from 'node:assert/strict';

import { buildPeriod, dayIn, daysInMonth, describePeriod, formatDay, isDay, PERIOD_KEYS, timeIn } from '@/lib/period';

test('a day depends on the timezone of the wallet, not of the device', () => {
  const instant = '2026-06-01T02:30:00Z';
  assert.equal(dayIn('America/Santo_Domingo', instant), '2026-05-31');
  assert.equal(dayIn('Asia/Tokyo', instant), '2026-06-01');
  assert.equal(timeIn('America/Santo_Domingo', instant), '22:30');
  assert.equal(timeIn('UTC', '2026-06-01T00:05:00Z'), '00:05');
});

test('named periods end today, but for last month', () => {
  const today = '2026-05-20';
  assert.deepEqual(buildPeriod('thisWeek', today), { startDate: '2026-05-18', endDate: today });
  assert.deepEqual(buildPeriod('last7', today), { startDate: '2026-05-14', endDate: today });
  assert.deepEqual(buildPeriod('lastMonth', today), { startDate: '2026-04-01', endDate: '2026-04-30' });
  assert.deepEqual(buildPeriod('thisQuarter', today), { startDate: '2026-04-01', endDate: today });
  assert.deepEqual(buildPeriod('thisYear', today), { startDate: '2026-01-01', endDate: today });
  for (const key of PERIOD_KEYS) assert.ok(buildPeriod(key, today).startDate <= buildPeriod(key, today).endDate);
});

test('periods cross years and leap days', () => {
  assert.deepEqual(buildPeriod('lastMonth', '2026-01-03'), { startDate: '2025-12-01', endDate: '2025-12-31' });
  assert.deepEqual(buildPeriod('last30', '2028-03-01'), { startDate: '2028-02-01', endDate: '2028-03-01' });
  assert.equal(daysInMonth('2028-02-10'), 29);
});

test('only real days are days', () => {
  assert.ok(isDay('2028-02-29'));
  for (const value of ['2026-02-29', '2026-13-01', '2026-1-1', '', null, 5]) assert.ok(!isDay(value));
});

test('names days and periods in both languages', () => {
  assert.equal(formatDay('2026-12-27', 'en', '2026-12-28'), 'Dec 27');
  assert.equal(formatDay('2025-12-27', 'en', '2026-12-28'), 'Dec 27, 2025');
  assert.equal(describePeriod({ startDate: '2026-04-01', endDate: '2026-04-30' }, 'es'), 'abril de 2026');
});
