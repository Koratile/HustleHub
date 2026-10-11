import { describe, expect, it } from 'vitest';
import { formatDate, formatMonth, formatRand } from './format.js';

describe('display helpers', () => {
  it('shows whole Rands with cents and a space between thousands', () => {
    expect(formatRand(850)).toBe('R850.00');
    expect(formatRand(12345)).toBe('R12 345.00');
    expect(formatRand(1250000)).toBe('R1 250 000.00');
  });

  it('shows R0.00 instead of crashing when the amount is missing', () => {
    expect(formatRand(undefined)).toBe('R0.00');
    expect(formatRand('not a number')).toBe('R0.00');
  });

  it('turns a YYYY-MM month into a readable month', () => {
    expect(formatMonth('2026-10')).toBe('Oct 2026');
    expect(formatMonth('2026-09')).toBe('Sep 2026');
  });

  it('shows dates the same way in every browser', () => {
    expect(formatDate('2026-09-28T12:00:00.000Z')).toBe('28 Sep 2026');
    expect(formatDate('not a date')).toBe('');
  });
});
