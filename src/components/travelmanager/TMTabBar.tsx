'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, LayoutGrid } from 'lucide-react';
import { useNavPreferences } from '@/lib/travelmanager/useNavPreferences';

/**
 * The mobile tab bar.
 *
 * Five slots. Home and More are fixed — Home is the anchor, More is the escape
 * hatch — and the three between them are chosen in Settings, mirroring how the
 * desktop sidebar is already customisable. Anything not on the bar stays
 * reachable under More, so the choice only changes what is one tap away, never
 * what exists.
 *
 * A floating glass pill. It sits `max(12px, safe-area-inset-bottom)` off the
 * bottom edge, NOT a fixed value plus the inset, which would double-count the
 * home indicator. Screens reserve its height through `--tm-tabbar-space`.
 */
export function TMTabBar() {
  const pathname = usePathname();
  const { tabItems } = useNavPreferences();

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  // "More" stays lit while you're inside anything it leads to — i.e. any route
  // that isn't Home and isn't currently on the bar.
  const barHrefs = tabItems.map((i) => i.href);
  const moreActive =
    pathname !== '/' && !barHrefs.some((h) => isActive(h));

  const tabs = [
    { href: '/', label: 'Home', icon: LayoutDashboard, active: isActive('/', true) },
    ...tabItems.map((item) => ({
      href: item.href,
      label: item.label,
      icon: item.icon,
      active: isActive(item.href),
    })),
    { href: '/more', label: 'More', icon: LayoutGrid, active: moreActive },
  ];

  return (
    <nav
      className="glass fixed inset-x-3 z-40 flex h-[60px] rounded-full p-[5px] md:hidden"
      style={{ bottom: 'max(12px, var(--safe-area-bottom))' }}
      aria-label="Primary"
    >
      {tabs.map(({ href, label, icon: Icon, active }) => (
        <Link
          key={href}
          href={href}
          aria-current={active ? 'page' : undefined}
          className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-[2px] rounded-full ${
            active ? 'bg-tm-ink/[0.08]' : ''
          }`}
        >
          <Icon
            className={`size-5 ${active ? 'text-tm-accent-text' : 'text-tm-muted'}`}
            strokeWidth={active ? 2.2 : 2}
            aria-hidden="true"
          />
          <span className={`text-[10px] ${active ? 'font-semibold text-tm-ink' : 'font-medium text-tm-muted'}`}>
            {label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
