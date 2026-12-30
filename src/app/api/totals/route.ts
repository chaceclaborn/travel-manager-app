import { NextResponse } from 'next/server';
import { DAY_MS, isOffice } from '@/lib/office-totals';
import prisma from '@/lib/prisma';
import { internalUserIds } from '@/lib/travelmanager/admin';

/**
 * Totals for the owner's Office page: rows are counted, never read. Our own
 * accounts and Apple's review account are left out.
 */
export async function GET(request: Request) {
  if (!(await isOffice(request))) return new NextResponse('Not found', { status: 404 });

  const now = Date.now();
  const since = (days: number) => ({ gte: new Date(now - days * DAY_MS) });
  const internal = await internalUserIds();
  const recent = { createdAt: since(30), userId: { notIn: internal } };
  const active = (days: number) =>
    prisma.auditLog.groupBy({
      by: ['userId'],
      where: { action: { in: ['daily_visit', 'sign_in'] }, createdAt: since(days), userId: { notIn: internal } },
    });

  const [week, month, accounts, newAccounts, trips, bookings] = await Promise.all([
    active(7),
    active(30),
    prisma.user.count({ where: { id: { notIn: internal } } }),
    prisma.user.count({ where: { id: { notIn: internal }, createdAt: since(30) } }),
    prisma.trip.count({ where: recent }),
    prisma.booking.count({ where: recent }),
  ]);

  return NextResponse.json(
    {
      totals: [
        { label: 'Active accounts, 7 days', value: week.length },
        { label: 'Active accounts, 30 days', value: month.length },
        { label: 'New accounts, 30 days', value: newAccounts },
        { label: 'Accounts', value: accounts },
        { label: 'Trips created, 30 days', value: trips },
        { label: 'Bookings added, 30 days', value: bookings },
      ],
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}
