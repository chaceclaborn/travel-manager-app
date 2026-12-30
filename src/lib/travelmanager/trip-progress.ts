/**
 * Where a trip stands in time, and what is still missing from it.
 *
 * Pure functions with no imports, so the dashboard, the trip list and the trip
 * page all agree on what "now" and "next" mean.
 */

export type TripPhase =
  | { kind: 'undated' }
  | { kind: 'upcoming'; days: number }
  | { kind: 'now'; day: number; total: number }
  | { kind: 'past' };

interface TripTiming {
  startDate?: string | null;
  endDate?: string | null;
  status?: string | null;
}

/** Whole days since the epoch for the calendar date in a YYYY-MM-DD[T…] string. */
function dayNumber(date: string): number {
  const [y, m, d] = date.split('T')[0].split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/** @param today the traveller's local date, YYYY-MM-DD. */
export function tripPhase(trip: TripTiming, today: string): TripPhase {
  if (trip.status === 'COMPLETED' || trip.status === 'CANCELLED') return { kind: 'past' };
  if (!trip.startDate) return { kind: 'undated' };
  const now = dayNumber(today);
  const start = dayNumber(trip.startDate);
  const end = Math.max(start, trip.endDate ? dayNumber(trip.endDate) : start);
  if (now < start) return { kind: 'upcoming', days: start - now };
  if (now > end) return { kind: 'past' };
  return { kind: 'now', day: now - start + 1, total: end - start + 1 };
}

/** "Today", "Tomorrow", "In 13 days", "Day 2 of 6", or null when there is nothing useful to say. */
export function phaseLabel(phase: TripPhase): string | null {
  if (phase.kind === 'now') return phase.total === 1 ? 'Today' : `Day ${phase.day} of ${phase.total}`;
  if (phase.kind === 'upcoming') return phase.days === 1 ? 'Tomorrow' : `In ${phase.days} days`;
  return null;
}

/** Status for a new trip, worked out from what was filled in so nobody has to pick one. */
export function inferStatus(
  trip: { destination?: string | null; startDate?: string | null; endDate?: string | null },
  today: string,
): 'DRAFT' | 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' {
  if (!trip.destination || !trip.startDate || !trip.endDate) return 'DRAFT';
  const phase = tripPhase(trip, today);
  if (phase.kind === 'past') return 'COMPLETED';
  return phase.kind === 'now' ? 'IN_PROGRESS' : 'PLANNED';
}

/** "Lisbon, Portugal" becomes "Lisbon trip". */
export function suggestTitle(destination: string): string {
  const place = destination.split(',')[0].trim();
  return place ? `${place} trip` : '';
}

export type ReadinessKey = 'dates' | 'transport' | 'stay' | 'plans' | 'checklist';

export interface ReadinessStep {
  key: ReadinessKey;
  label: string;
  done: boolean;
}

/** The short list of things most trips need. Day trips skip the place to stay. */
export function tripReadiness(trip: {
  destination?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  transportMode?: string | null;
  bookings: Array<{ type: string; status?: string | null }>;
  itineraryCount: number;
  checklistCount: number;
}): ReadinessStep[] {
  const active = trip.bookings.filter((b) => b.status !== 'CANCELLED');
  const has = (...types: string[]) => active.some((b) => types.includes(b.type));
  const dayTrip =
    !!trip.startDate && !!trip.endDate && dayNumber(trip.startDate) === dayNumber(trip.endDate);

  const steps: ReadinessStep[] = [
    { key: 'dates', label: 'Set a place and dates', done: !!(trip.destination && trip.startDate && trip.endDate) },
    {
      key: 'transport',
      label: 'Add how you’re getting there',
      done: trip.transportMode === 'CAR' || has('FLIGHT', 'TRAIN', 'BUS', 'CAR_RENTAL'),
    },
    { key: 'stay', label: 'Add where you’re staying', done: has('HOTEL') },
    { key: 'plans', label: 'Plan your first day', done: trip.itineraryCount > 0 },
    { key: 'checklist', label: 'Start a packing list', done: trip.checklistCount > 0 },
  ];
  return dayTrip ? steps.filter((s) => s.key !== 'stay') : steps;
}
