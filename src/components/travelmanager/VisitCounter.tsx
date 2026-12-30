'use client';

import { Analytics, type BeforeSend } from '@vercel/analytics/react';
import { analyticsOptedOut } from '@/components/travelmanager/ClickTracker';

/**
 * Sends only that a page was opened: no path, search text, id or share link. The
 * plain React version is used because the Next.js one also sends the route.
 */
const countOnly: BeforeSend = (event) =>
  analyticsOptedOut() ? null : { ...event, url: new URL('/', event.url).href };

/**
 * Cookie-free visit totals, counted by Vercel. Off in development and for anyone
 * who turned off usage analytics. The root layout leaves it out of the iOS app.
 */
export function VisitCounter() {
  if (process.env.NODE_ENV !== 'production') return null;
  return <Analytics beforeSend={countOnly} />;
}
