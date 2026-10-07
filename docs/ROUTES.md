# SEQUOIA — Application Route Map

| Path | Page Component | Primary Goal & Stitch Reference | Primary Nav State |
|---|---|---|---|
| `/` | `HomePage` | "Find your focus" · Greeting, quick filters, curated nearby space, monthly summary | `Home` |
| `/spaces` | `SpacesPage` | Interactive exploration map & list view with district filters and bottom sheet | `Spaces` |
| `/spaces/:id` | `SpaceDetailPage` | Venue photos, acoustic audit (dB), facilities, reviews, book CTA | `Spaces` |
| `/booking/:id` | `BookingPage` | Reserve desk · Date, interval, zone, transparent LKR pricing breakdown | `Spaces` |
| `/booking-confirmation/:bookingId` | `BookingConfirmPage` | "Your sanctuary is ready." · NFC Key, passcode, wallet integration | Stack Back |
| `/check-in` | `CheckInPage` | "You're here." · Tactile NFC beacon touchpoint, focus timer, acoustic baseline | Stack Back |
| `/pass` | `PassPage` | Sequoia Pass tactile tilt card, QR ceramic well, fellowship balance, unlocked spaces | `Pass` |
| `/benefits` | `BenefitsPage` | Student concessions & privileges · Coffee, books, printing vouchers | `Pass` |
| `/benefits/:id` | `BenefitDetailPage` | Concession terms, timed activation counter (10 min), voucher code | `Pass` |
| `/rewards` | `RewardsPage` | "Your rewards." · Points balance (780 pts), progress bar, curated rewards | `Pass` |
| `/savings` | `SavingsPage` | Scholastic Value Ledger · LKR 2,340 saved, "Your Pass paid for itself" | `Profile` |
| `/profile` | `ProfilePage` | Scholar ID, membership tier, active bookings, saved spaces, study history | `Profile` |
| `/privacy` | `PrivacyPage` | Student Data Charter, PDPA compliance, ambient telemetry disclosure | Stack Back |
| `/faq` | `FaqPage` | Knowledge base, acoustic criteria, pledge details, booking policies | Stack Back |
| `/cafe` | `CafePortalPage` | **Desktop-optimized** café POS, 24-carrel matrix, passcode check-in, perk redemption | Direct / Profile |
| `/admin` | `AdminPortalPage` | **Network HQ** admin, sanctuary hardware audits, certification progression, student directory | Direct / Profile |

---

## Navigation Transitions & State
- **Bottom Navigation Bar**: Fixed at bottom of screen with safe area padding. 4 root tabs:
  1. `Home` (`local_library`)
  2. `Spaces` (`chair` / `explore`)
  3. `Pass` (`badge` / `credit_card`)
  4. `Profile` (`person`)
- **Micro-Animations**:
  - Tab icon lifts with a subtle spring on active selection.
  - Active tab is enveloped in a soft terracotta pill container (`#8B4637`) with white specular rim.
  - Back transitions smoothly animate slide-out with haptic-inspired feedback.
