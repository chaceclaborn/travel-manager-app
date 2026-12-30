'use client';

import { useEffect, useState } from 'react';
import {
  POLICY_NOTICE,
  policyNoticePhase,
  type PolicyNotice,
  type PolicyNoticePhase,
} from '@/lib/policy-notice';
import { installNativeApiFetchPatch } from '@/lib/travelmanager/native-fetch';

/**
 * Current notice, from /api/app-config. Starts from the bundled value and keeps
 * it if the request fails, so a network error never breaks the page.
 */
export function usePolicyNotice(): { notice: PolicyNotice | null; phase: PolicyNoticePhase } {
  const [notice, setNotice] = useState<PolicyNotice | null>(POLICY_NOTICE);
  // The clock is read after mount: reading it during render would let the
  // prerendered page and the browser disagree.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    // The policy page sits outside the (app) layout that normally installs this.
    installNativeApiFetchPatch();
    (async () => {
      let latest = POLICY_NOTICE;
      try {
        const res = await fetch('/api/app-config');
        if (res.ok) latest = (await res.json()).policyNotice ?? null;
      } catch {
        // Offline: use the bundled value.
      }
      if (cancelled) return;
      setNotice(latest);
      setNow(new Date());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { notice, phase: now ? policyNoticePhase(notice, now) : 'none' };
}
