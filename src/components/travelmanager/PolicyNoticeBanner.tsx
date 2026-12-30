'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Shield, X } from 'lucide-react';
import { formatNoticeDate } from '@/lib/policy-notice';
import { usePolicyNotice } from '@/lib/travelmanager/usePolicyNotice';

const DISMISS_KEY = 'tm-policy-notice-dismissed';

function wasDismissed(effectiveOn: string): boolean {
  try {
    return localStorage.getItem(DISMISS_KEY) === effectiveOn;
  } catch {
    return false;
  }
}

/** In-app half of the 14-day notice promised by the privacy policy. */
export function PolicyNoticeBanner() {
  const { notice, phase } = usePolicyNotice();
  const [dismissed, setDismissed] = useState(false);

  if (!notice || phase !== 'upcoming' || dismissed || wasDismissed(notice.effectiveOn)) return null;

  // Remembered per change, so a later notice is shown again.
  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, notice.effectiveOn);
    } catch {
      // Storage unavailable: hidden for this session only.
    }
    setDismissed(true);
  };

  return (
    <div
      role="region"
      aria-label="Privacy policy notice"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(66px+max(8px,var(--safe-area-bottom)))] z-[205] flex justify-center px-4 md:bottom-6 md:left-[248px]"
    >
      <div className="pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-slate-900/10">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
          <Shield className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-800">Our privacy policy is changing</p>
          <p className="mt-1 text-sm leading-relaxed text-slate-600">
            From {formatNoticeDate(notice.effectiveOn)}, we will count website visits and overall
            totals, such as active accounts and new trips.
          </p>
          <Link
            href="/privacy"
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-tm-accent-text hover:text-tm-accent-text-hover"
          >
            See what is changing
          </Link>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss privacy policy notice"
          className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-md text-slate-400 hover:text-slate-600"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
