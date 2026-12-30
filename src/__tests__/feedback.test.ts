import { describe, it, expect } from 'vitest';
import { escapeForDisplay } from '@/lib/sanitize';

describe('feedback message sanitization', () => {
  it('escapes HTML entities in feedback messages', () => {
    const input = '<script>alert("xss")</script>';
    const result = escapeForDisplay(input);
    expect(result).not.toContain('<script>');
    expect(result).toContain('&lt;script&gt;');
  });

  it('preserves normal feedback text', () => {
    const input = 'The calendar is hard to use on mobile';
    expect(escapeForDisplay(input)).toBe(input);
  });

  it('escapes quotes in feedback', () => {
    const input = 'Can\'t click the "Save" button';
    const result = escapeForDisplay(input);
    expect(result).toContain('&#x27;');
    expect(result).toContain('&quot;');
  });

  it('handles empty feedback', () => {
    expect(escapeForDisplay('')).toBe('');
  });

  it('handles feedback with ampersands', () => {
    const input = 'Trips & Bookings page is slow';
    expect(escapeForDisplay(input)).toBe('Trips &amp; Bookings page is slow');
  });
});
