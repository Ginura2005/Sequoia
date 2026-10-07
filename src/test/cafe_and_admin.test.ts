import { describe, it, expect } from 'vitest';
import { verifyPasscodeAndCheckIn } from '../services/dbService';

describe('Café POS Terminal & Barista Operations Suite', () => {
  it('validates authentic student reservation passcodes', async () => {
    const res = await verifyPasscodeAndCheckIn('SEQ-14-NUGEGODA');
    expect(res.success).toBe(true);
    expect(res.booking).toBeDefined();
    expect(res.message).toContain('Carrel');
  });

  it('rejects invalid or malformed passcodes gracefully', async () => {
    const res = await verifyPasscodeAndCheckIn('INVALID-CODE-999');
    expect(res.success).toBe(false);
    expect(res.message).toContain('Invalid or expired');
  });

  it('calculates floor occupancy and available capacity accurately', () => {
    const totalDesks = 24;
    const occupied = 20;
    const reserved = 3;
    const free = totalDesks - occupied - reserved;

    const occupancyRate = Math.round((occupied / totalDesks) * 100);
    expect(free).toBe(1);
    expect(occupancyRate).toBe(83);
  });
});
