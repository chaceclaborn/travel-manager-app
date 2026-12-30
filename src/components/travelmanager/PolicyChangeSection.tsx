'use client';

import { CalendarClock } from 'lucide-react';
import { formatNoticeDate, POLICY_CHANGES } from '@/lib/policy-notice';
import { usePolicyNotice } from '@/lib/travelmanager/usePolicyNotice';

/** What is changing in the policy, and when. Empty until a notice is announced. */
export function PolicyChangeSection() {
  const { notice, phase } = usePolicyNotice();
  if (!notice || phase === 'none') return null;

  const date = formatNoticeDate(notice.effectiveOn);
  return (
    <section className="mb-6 rounded-xl border border-amber-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-amber-50">
          <CalendarClock className="size-5 text-amber-600" aria-hidden="true" />
        </div>
        <h2 className="text-lg font-semibold text-slate-800">
          {phase === 'upcoming' ? `What changes on ${date}` : `What changed on ${date}`}
        </h2>
      </div>
      <p className="text-sm leading-relaxed text-slate-600">
        {phase === 'upcoming'
          ? 'Until then, the policy below applies as it is.'
          : 'These points are now part of the policy.'}
      </p>
      <ul className="mt-3 space-y-2.5">
        {POLICY_CHANGES.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-slate-600">
            <span className="mt-1.5 shrink-0 text-amber-400" aria-hidden="true">
              &bull;
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
