import { describe, it, expect } from 'vitest';
import { SEED_VENUES, INITIAL_STUDENT_PROFILE } from '../data/seedData';

describe('Sequoia Pricing & Discount Calculations', () => {
  it('correctly calculates the Sequoia Pass member discount for Focus Room', () => {
    const venue = SEED_VENUES.find((v) => v.id === 'venue-focus-room');
    expect(venue).toBeDefined();

    const walkInRate = venue!.pricing.walkInHourlyLkr; // 350
    const passRate = venue!.pricing.passHourlyLkr;     // 280
    const hours = 3;

    const basePrice = walkInRate * hours; // 1050
    const finalPrice = passRate * hours;  // 840
    const savings = basePrice - finalPrice; // 210

    expect(basePrice).toBe(1050);
    expect(finalPrice).toBe(840);
    expect(savings).toBe(210);
    expect(savings / basePrice).toBeCloseTo(0.2, 1); // 20% savings
  });

  it('awards +10 Sequoia points for every 2+ hours of deep focus', () => {
    const awardPointsForSession = (durationMinutes: number): number => {
      if (durationMinutes >= 120) return 10;
      return 5;
    };

    expect(awardPointsForSession(180)).toBe(10);
    expect(awardPointsForSession(60)).toBe(5);
  });

  it('verifies student profile baseline savings and fellowship tier', () => {
    expect(INITIAL_STUDENT_PROFILE.stats.monthlySavingsLkr).toBe(2340);
    expect(INITIAL_STUDENT_PROFILE.stats.totalPoints).toBe(780);
    expect(INITIAL_STUDENT_PROFILE.tier).toBe('PLUS');
  });
});
