# SEQUOIA — Comprehensive Test Plan

## 1. Unit Testing Strategy (Vitest)
- **Pricing & Discounts**:
  - Test calculation of walk-in vs. Sequoia Pass member rates.
  - Verify exact LKR discount subtraction and session totals.
- **Points & Rewards Engine**:
  - Verify points awarded per study session duration (+10 pts per 2h block).
  - Verify reward eligibility check (e.g., Miyazaki notebook: 850 pts threshold).
- **Acoustic & Certification Logic**:
  - Categorization of venues into `VERIFIED`, `PLUS`, `HUB`.
  - Audited decibel thresholds (<35 dB Pure Solo, <40 dB Quiet Archival).
- **Voucher Expiry**:
  - Verification of 10-minute dynamic voucher countdown and expiry lock.

---

## 2. Component & UI Interaction Testing
- **Tactile Clay Surfaces**:
  - Verify presence of dual drop shadow and specular inner highlights.
  - Verify pressed/active scale transitions (`scale-95`, `active:scale-[0.98]`).
- **Sequoia Pass Card**:
  - Pointer/touch movement tilts card in 3D perspective (`rotateX`, `rotateY`).
  - QR well triggers tactile feedback and simulated NFC broadcast.
- **Interactive Navigation**:
  - Root tab changes route and elevates active icon pill.
  - Keyboard focus states and ARIA labels on all buttons.
- **Interactive Map**:
  - Marker pins display name and decibels.
  - Clicking pin opens bottom sheet and highlights marker halo.
  - View switcher toggles between List and Map seamlessly.

---

## 3. Integration & Critical User Journey Flow
- **End-to-End Student Loop**:
  1. **Find**: Search district (e.g. "Nugegoda") → View *Focus Room*.
  2. **Book**: Select date ("Today 22 Oct"), interval ("09:00 - 12:00"), zone ("Deep Silence").
  3. **Confirm**: Receive confirmation with Carrel #14 and Passcode (`SEQ-14-NUGEGODA`).
  4. **Check-In**: Tap contactless beacon on Arrival → Focus session active.
  5. **Study**: Uninterrupted timer starts, live acoustic baseline displays (36 dB).
  6. **Save**: Order complimentary drip coffee benefit.
  7. **Earn**: End session → Points credited (+10 pts) → Updated balance in Pass & Profile.

---

## 4. Responsive & Device Breakpoints
- **Mobile Extra Small (320px - 360px)**: Compact padding, no text clipping, pill overflow wrapping.
- **Mobile Standard (375px - 390px)**: Primary baseline (iPhone standard, pixel-perfect Stitch match).
- **Mobile Large (414px - 430px)**: Full scale cards, ample whitespace.
- **Tablet (768px - 1024px)**: Dual column adaptive view, side drawers.
- **Desktop (1280px+)**: Centered elegant editorial frame or responsive wide view with side-by-side map and list.

---

## 5. Accessibility & Motion Compliance
- Contrast ratio >= 4.5:1 for all text (`#251913` on `#FFF8F6` yields > 12:1).
- Touch target minimum 44x44px for all primary actions.
- `@media (prefers-reduced-motion: reduce)` disables heavy pulse and tilt animations.
