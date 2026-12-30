import { describe, it, expect } from 'vitest';
import { tripPhase, phaseLabel, inferStatus, suggestTitle, tripReadiness } from './trip-progress';

const lisbon = { destination: 'Lisbon, Portugal', startDate: '2027-01-12T00:00:00.000Z', endDate: '2027-01-17T00:00:00.000Z' };

describe('tripPhase', () => {
  it('counts down to departure', () => {
    expect(tripPhase(lisbon, '2026-12-30')).toEqual({ kind: 'upcoming', days: 13 });
  });
  it('is "now" from the first day through the last', () => {
    expect(tripPhase(lisbon, '2027-01-12')).toEqual({ kind: 'now', day: 1, total: 6 });
    expect(tripPhase(lisbon, '2027-01-17')).toEqual({ kind: 'now', day: 6, total: 6 });
    expect(tripPhase(lisbon, '2027-01-18')).toEqual({ kind: 'past' });
  });
  it('treats finished and cancelled trips as past whatever their dates', () => {
    expect(tripPhase({ ...lisbon, status: 'CANCELLED' }, '2026-12-30')).toEqual({ kind: 'past' });
  });
  it('handles missing dates', () => {
    expect(tripPhase({}, '2026-12-30')).toEqual({ kind: 'undated' });
    expect(tripPhase({ startDate: '2026-12-30' }, '2026-12-30')).toEqual({ kind: 'now', day: 1, total: 1 });
  });
});

describe('phaseLabel', () => {
  it('reads naturally', () => {
    expect(phaseLabel({ kind: 'upcoming', days: 1 })).toBe('Tomorrow');
    expect(phaseLabel({ kind: 'upcoming', days: 13 })).toBe('In 13 days');
    expect(phaseLabel({ kind: 'now', day: 2, total: 6 })).toBe('Day 2 of 6');
    expect(phaseLabel({ kind: 'now', day: 1, total: 1 })).toBe('Today');
    expect(phaseLabel({ kind: 'past' })).toBeNull();
  });
});

describe('inferStatus', () => {
  it('stays a draft until the API would accept it as planned', () => {
    expect(inferStatus({ destination: 'Lisbon' }, '2026-12-30')).toBe('DRAFT');
    expect(inferStatus({ ...lisbon, destination: '' }, '2026-12-30')).toBe('DRAFT');
  });
  it('follows the dates', () => {
    expect(inferStatus(lisbon, '2026-12-30')).toBe('PLANNED');
    expect(inferStatus(lisbon, '2027-01-14')).toBe('IN_PROGRESS');
    expect(inferStatus(lisbon, '2027-02-01')).toBe('COMPLETED');
  });
});

describe('suggestTitle', () => {
  it('uses the city', () => {
    expect(suggestTitle('Lisbon, Portugal')).toBe('Lisbon trip');
    expect(suggestTitle('  ')).toBe('');
  });
});

describe('tripReadiness', () => {
  const base = { ...lisbon, bookings: [], itineraryCount: 0, checklistCount: 0 };
  const done = (t: Parameters<typeof tripReadiness>[0]) => tripReadiness(t).filter((s) => s.done).map((s) => s.key);

  it('ticks steps from what the trip already holds', () => {
    expect(done(base)).toEqual(['dates']);
    expect(done({ ...base, bookings: [{ type: 'FLIGHT' }, { type: 'HOTEL' }], itineraryCount: 2, checklistCount: 1 }))
      .toEqual(['dates', 'transport', 'stay', 'plans', 'checklist']);
  });
  it('counts driving as transport and ignores cancelled bookings', () => {
    expect(done({ ...base, transportMode: 'CAR' })).toContain('transport');
    expect(done({ ...base, bookings: [{ type: 'HOTEL', status: 'CANCELLED' }] })).not.toContain('stay');
  });
  it('does not ask a day trip for a hotel', () => {
    expect(tripReadiness({ ...base, endDate: base.startDate }).map((s) => s.key)).not.toContain('stay');
  });
});
