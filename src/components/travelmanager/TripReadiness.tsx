'use client';

import { useState } from 'react';
import { CalendarDays, CheckSquare, ChevronRight, Hotel, Map as MapIcon, Plane, X, Check } from 'lucide-react';
import type { ReadinessKey, ReadinessStep } from '@/lib/travelmanager/trip-progress';

const ICONS: Record<ReadinessKey, typeof Plane> = {
  dates: CalendarDays,
  transport: Plane,
  stay: Hotel,
  plans: MapIcon,
  checklist: CheckSquare,
};

const hiddenKey = (tripId: string) => `tm-readiness-hidden-${tripId}`;

function readHidden(tripId: string): boolean {
  try {
    return localStorage.getItem(hiddenKey(tripId)) === '1';
  } catch {
    return false;
  }
}

/**
 * "Get this trip ready": the next few things a trip still needs, each one a
 * tap away from the form that adds it. It goes away once everything is done,
 * or when dismissed (staying with friends, nothing to book).
 */
export function TripReadiness({
  tripId,
  steps,
  onStart,
}: {
  tripId: string;
  steps: ReadinessStep[];
  onStart: (key: ReadinessKey) => void;
}) {
  const [hidden, setHidden] = useState(() => readHidden(tripId));
  const doneCount = steps.filter((s) => s.done).length;
  if (hidden || doneCount === steps.length) return null;

  const hide = () => {
    try {
      localStorage.setItem(hiddenKey(tripId), '1');
    } catch {
      // Storage unavailable: hidden for this visit only.
    }
    setHidden(true);
  };

  return (
    <section className="tm-card p-5" aria-label="Get this trip ready">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-tm-ink">Get this trip ready</h2>
          <p className="mt-0.5 text-[13px] text-tm-subtle">
            {doneCount} of {steps.length} done
          </p>
        </div>
        <button
          type="button"
          onClick={hide}
          aria-label="Hide these suggestions"
          className="-mr-2 flex size-11 items-center justify-center rounded-full text-tm-subtle hover:bg-tm-fill"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 flex gap-1" aria-hidden="true">
        {steps.map((s) => (
          <span key={s.key} className={`h-1.5 flex-1 rounded-full ${s.done ? 'bg-tm-done-dot' : 'bg-tm-fill'}`} />
        ))}
      </div>
      <ul className="mt-3 flex flex-col">
        {steps.map((s) => {
          const Icon = ICONS[s.key];
          return s.done ? (
            <li key={s.key} className="flex min-h-11 items-center gap-3 text-[14px] text-tm-subtle">
              <span className="flex size-8 items-center justify-center rounded-full bg-tm-done-bg text-tm-done-text">
                <Check className="size-4" aria-hidden="true" />
              </span>
              <span>
                {s.label}
                <span className="sr-only"> (done)</span>
              </span>
            </li>
          ) : (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => onStart(s.key)}
                className="-mx-2 flex min-h-12 w-[calc(100%+16px)] items-center gap-3 rounded-[14px] px-2 text-left text-[14px] font-medium text-tm-ink hover:bg-white/70"
              >
                <span className="flex size-8 items-center justify-center rounded-full bg-tm-accent-bg text-tm-accent-text">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="flex-1">{s.label}</span>
                <ChevronRight className="size-4 text-tm-ghost" aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
