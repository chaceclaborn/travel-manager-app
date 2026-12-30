import { describe, it, expect } from 'vitest';
import {
  formatNoticeDate,
  noticeDays,
  POLICY_NOTICE,
  POLICY_NOTICE_MIN_DAYS,
  policyNoticePhase,
  type PolicyNotice,
} from '@/lib/policy-notice';

const notice: PolicyNotice = { announcedOn: '2027-01-05', effectiveOn: '2027-01-20' };

describe('policy notice', () => {
  it('shows nothing until a notice is announced', () => {
    expect(policyNoticePhase(null, new Date('2027-01-10T12:00:00Z'))).toBe('none');
    expect(policyNoticePhase(notice, new Date('2027-01-04T23:59:59Z'))).toBe('none');
  });

  it('is upcoming from the announcement until the effective date', () => {
    expect(policyNoticePhase(notice, new Date('2027-01-05T00:00:00Z'))).toBe('upcoming');
    expect(policyNoticePhase(notice, new Date('2027-01-19T23:59:59Z'))).toBe('upcoming');
    expect(policyNoticePhase(notice, new Date('2027-01-20T00:00:00Z'))).toBe('in-effect');
  });

  it('ignores malformed dates', () => {
    expect(policyNoticePhase({ ...notice, effectiveOn: 'soon' }, new Date())).toBe('none');
  });

  it('formats the same day everywhere', () => {
    expect(formatNoticeDate('2027-01-20')).toBe('January 20, 2027');
  });

  // The policy promises at least 14 days. A shorter notice must not ship.
  it('any configured notice gives the promised 14 days', () => {
    expect(noticeDays(notice)).toBe(15);
    const configured = POLICY_NOTICE as PolicyNotice | null;
    if (configured) {
      expect(noticeDays(configured)).toBeGreaterThanOrEqual(POLICY_NOTICE_MIN_DAYS);
    }
  });
});
