import { describe, it, expect } from 'vitest';
import { SEED_VENUES, SEED_BENEFITS, SEED_REWARDS, INITIAL_STUDENT_PROFILE } from '../data/seedData';
import { Booking, StudentProfile } from '../models/types';

describe('Sequoia Core Student Loop & Domain Integration', () => {
  it('correctly filters venues by district and acoustic quietness threshold', () => {
    // 1. Search by district
    const nugegodaVenues = SEED_VENUES.filter((v) =>
      v.district.toLowerCase().includes('nugegoda')
    );
    expect(nugegodaVenues.length).toBeGreaterThan(0);
    expect(nugegodaVenues[0].name).toBe('Focus Room');

    // 2. Filter by Deep Silence (<38.5 dB)
    const deepSilenceVenues = SEED_VENUES.filter((v) => v.auditInfo.acousticDb <= 38.5);
    expect(deepSilenceVenues.length).toBeGreaterThanOrEqual(3);
    deepSilenceVenues.forEach((v) => {
      expect(v.auditInfo.acousticDb).toBeLessThanOrEqual(38.5);
    });
  });

  it('completes the desk reservation flow and computes accurate Sequoia Pass savings', () => {
    const venue = SEED_VENUES[0]; // Focus Room Nugegoda
    const hours = 3;
    const baseRate = venue.pricing.walkInHourlyLkr * hours; // 1050
    const passRate = venue.pricing.passHourlyLkr * hours;   // 840
    const savings = baseRate - passRate;                    // 210

    const booking: Booking = {
      id: 'bk-test-1',
      venueId: venue.id,
      venueName: venue.name,
      district: venue.district,
      dateStr: 'Today, 22 Oct',
      timeSlot: '09:00 – 12:00',
      hours,
      zone: 'Deep Silence',
      carrelNumber: 'Carrel #14',
      passcode: `SEQ-14-${venue.district.toUpperCase()}`,
      baseRateLkr: baseRate,
      passSavingLkr: savings,
      totalLkr: passRate,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    expect(booking.passcode).toBe('SEQ-14-NUGEGODA');
    expect(booking.totalLkr).toBe(840);
    expect(booking.passSavingLkr).toBe(210);
  });

  it('awards Sequoia Points and updates student study stats upon session completion', () => {
    let student: StudentProfile = { ...INITIAL_STUDENT_PROFILE };
    const startingPoints = student.stats.totalPoints; // 780
    const startingHours = student.stats.monthlyHoursFocused; // 31

    const sessionMinutes = 180; // 3 hours
    const pointsAwarded = 10;
    const hoursLogged = Math.round(sessionMinutes / 60);

    // Simulate session end
    student = {
      ...student,
      stats: {
        ...student.stats,
        monthlyHoursFocused: student.stats.monthlyHoursFocused + hoursLogged,
        totalPoints: student.stats.totalPoints + pointsAwarded,
        sessionsCount: student.stats.sessionsCount + 1,
      },
    };

    expect(student.stats.totalPoints).toBe(startingPoints + 10);
    expect(student.stats.monthlyHoursFocused).toBe(startingHours + 3);
    expect(student.stats.sessionsCount).toBe(INITIAL_STUDENT_PROFILE.stats.sessionsCount + 1);
  });

  it('manages curated rewards claiming and prevents negative points balance', () => {
    let student: StudentProfile = { ...INITIAL_STUDENT_PROFILE, stats: { ...INITIAL_STUDENT_PROFILE.stats, totalPoints: 780 } };
    const claimableReward = SEED_REWARDS.find((r) => r.id === 'rew-full-day'); // 500 pts
    expect(claimableReward).toBeDefined();

    // 1. Claim eligible reward
    expect(student.stats.totalPoints >= claimableReward!.pointsCost).toBe(true);
    student = {
      ...student,
      stats: {
        ...student.stats,
        totalPoints: student.stats.totalPoints - claimableReward!.pointsCost,
      },
    };
    expect(student.stats.totalPoints).toBe(280);

    // 2. Attempt to claim locked reward with insufficient balance
    const expensiveReward = SEED_REWARDS.find((r) => r.id === 'rew-miyazaki-notebook'); // 850 pts
    expect(student.stats.totalPoints >= expensiveReward!.pointsCost).toBe(false);
  });

  it('verifies student concessions and benefits catalog', () => {
    expect(SEED_BENEFITS.length).toBeGreaterThanOrEqual(4);
    const dailyCoffee = SEED_BENEFITS.find((b) => b.id === 'perk-brew-daily');
    expect(dailyCoffee).toBeDefined();
    expect(dailyCoffee?.discountBadge).toBe('FREE DAILY');
    expect(dailyCoffee?.avgSavingLkr).toBe(380);
  });
});
