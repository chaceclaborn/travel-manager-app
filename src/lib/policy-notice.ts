/**
 * The privacy policy promises notice "by email and via an in-app banner at
 * least 14 days before" a material change takes effect. This is the switch for
 * the banner and for the "what is changing" section of the policy page.
 *
 * Dates are served by /api/app-config rather than read from the bundle, so the
 * iOS binary follows them without another App Store release. Keep this file
 * dependency-free: the server route and the client both import it.
 */

export interface PolicyNotice {
  /** Day the email goes out and the banner appears, YYYY-MM-DD. */
  announcedOn: string;
  /** Day the change starts, YYYY-MM-DD. At least 14 days after announcedOn. */
  effectiveOn: string;
}

export const POLICY_NOTICE_MIN_DAYS = 14;

/**
 * null = nothing announced, nothing shown. Set both dates on the day the email
 * goes out, never before. The change itself must not ship before effectiveOn.
 */
export const POLICY_NOTICE: PolicyNotice | null = {
  announcedOn: 'SET ON THE DAY THE EMAIL GOES OUT',
  effectiveOn: 'SET TO 15 DAYS LATER',
};

export type PolicyNoticePhase = 'none' | 'upcoming' | 'in-effect';

const DAY_MS = 24 * 60 * 60 * 1000;

function parseDay(day: string): number {
  return /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN;
}

/** Whole days of notice given, or NaN if either date is malformed. */
export function noticeDays(notice: PolicyNotice): number {
  return (parseDay(notice.effectiveOn) - parseDay(notice.announcedOn)) / DAY_MS;
}

export function policyNoticePhase(notice: PolicyNotice | null, now: Date): PolicyNoticePhase {
  if (!notice) return 'none';
  const starts = parseDay(notice.announcedOn);
  const effective = parseDay(notice.effectiveOn);
  if (Number.isNaN(starts) || Number.isNaN(effective) || now.getTime() < starts) return 'none';
  return now.getTime() < effective ? 'upcoming' : 'in-effect';
}

/** "January 20, 2027". UTC, so every reader sees the same date. */
export function formatNoticeDate(day: string): string {
  return new Date(parseDay(day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export const POLICY_CHANGES: string[] = [
  'Website visits: our web host, Vercel, will count visits and page views on the website, without cookies. Each count includes the type of device and browser and the approximate location of the visit. It does not include your account, the address of the page, or anything you enter. The iPhone app does not send this.',
  'If you turn off usage analytics in Settings, your website visits are not counted either. That setting is saved on each device, so turn it off on every device you use.',
  'Totals: we will count how many accounts are active or new, and how many trips and bookings are added, to see how the app is doing. These totals come from information we already store, including the record of sign-ins and daily visits that we keep for security. They are numbers only and do not identify anyone. Turning off usage analytics does not remove your account from these totals.',
];
