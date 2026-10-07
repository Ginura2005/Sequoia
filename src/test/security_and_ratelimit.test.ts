import { describe, it, expect, beforeEach } from 'vitest';
import { checkRateLimit, resetRateLimit } from '../utils/rateLimiter';
import { sanitizeInput, isValidEmail, isAcademicEmail } from '../utils/security';
import { ROUTE_METADATA } from '../utils/seo';

describe('Security & Input Sanitization Suite', () => {
  it('strips script tags and malicious HTML injections', () => {
    const malicious = '<script>alert("hack")</script>Hello World';
    const sanitized = sanitizeInput(malicious);
    expect(sanitized).not.toContain('<script>');
    expect(sanitized).not.toContain('</script>');
    expect(sanitized).toContain('Hello World');
  });

  it('escapes dangerous HTML characters', () => {
    const raw = 'Carrel & "Reading Alcove"';
    const sanitized = sanitizeInput(raw);
    expect(sanitized).toBe('Carrel &amp; &quot;Reading Alcove&quot;');
  });

  it('validates university academic email addresses accurately', () => {
    expect(isAcademicEmail('maya@cmb.ac.lk')).toBe(true);
    expect(isAcademicEmail('fellow@sjp.ac.lk')).toBe(true);
    expect(isAcademicEmail('scholar@harvard.edu')).toBe(true);
    expect(isAcademicEmail('student@kln.ac.lk')).toBe(true);
    expect(isAcademicEmail('general@gmail.com')).toBe(false);
  });

  it('validates general email format', () => {
    expect(isValidEmail('test@domain.com')).toBe(true);
    expect(isValidEmail('not-an-email')).toBe(false);
    expect(isValidEmail('missing@dot')).toBe(false);
  });
});

describe('Token Bucket Rate Limiter Suite', () => {
  const testKey = 'unit_test_limiter_key';

  beforeEach(() => {
    resetRateLimit(testKey);
  });

  it('allows attempts below the rate limit threshold', () => {
    const res1 = checkRateLimit(testKey, 3, 60000);
    expect(res1.allowed).toBe(true);
    expect(res1.remainingAttempts).toBe(2);

    const res2 = checkRateLimit(testKey, 3, 60000);
    expect(res2.allowed).toBe(true);
    expect(res2.remainingAttempts).toBe(1);
  });

  it('blocks attempts exceeding threshold and calculates retryAfterSec', () => {
    checkRateLimit(testKey, 2, 60000);
    checkRateLimit(testKey, 2, 60000);

    const resBlocked = checkRateLimit(testKey, 2, 60000);
    expect(resBlocked.allowed).toBe(false);
    expect(resBlocked.remainingAttempts).toBe(0);
    expect(resBlocked.retryAfterSec).toBeGreaterThan(0);
  });
});

describe('SEO & Route Metadata Suite', () => {
  it('contains metadata definitions for primary routes', () => {
    expect(ROUTE_METADATA.home.title).toContain('SEQUOIA');
    expect(ROUTE_METADATA.spaces.title).toContain('Sanctuaries');
    expect(ROUTE_METADATA.pass.title).toContain('Sequoia Pass');
    expect(ROUTE_METADATA.privacy.title).toContain('Privacy Policy');
    expect(ROUTE_METADATA.faq.title).toContain('Frequently Asked Questions');
  });
});
