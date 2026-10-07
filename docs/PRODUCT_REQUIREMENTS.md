# SEQUOIA — Product Requirements Document (PRD)

## 1. Executive Summary & Brand Foundation
- **Product Name**: SEQUOIA
- **Positioning**: "The student-first study network."
- **Brand Line**: "Study. Save. Grow."
- **Mission**: Every student deserves a place to focus. Every place that serves students should meet a standard.
- **Core Loop**: `FIND → CHECK IN → STUDY → SAVE → EARN → RETURN`
- **Primary Market Context**: Sri Lanka higher-education students & A/L candidates (Colombo, Cinnamon Gardens, Nugegoda, Reid Avenue, Colpetty, Rajagiriya, Malabe) with expansion capability.

---

## 2. Platform Participants & Three Revenue Engines
Based on the official Sequoia Pitch Deck:

1. **B2C — Students**:
   - Access to audited, reliable, distraction-free study sanctuaries.
   - Membership via **Sequoia Pass** (Daily passes, Monthly membership, Annual membership).
   - Real-time desk availability, live acoustic monitoring (<40dB), power outlets at every desk, high-speed Wi-Fi.
   - Financial savings on study sessions, printing, and partner concessions (e.g. coffee, books, academic tools).
   - Loyalty rewards (Sequoia Points) earned for focused study sessions.

2. **B2B — Spaces (Venues)**:
   - Certification fees, annual renewal, platform SaaS subscription.
   - Venues audited against the **Sequoia Standard** to earn Sequoia Certification.
   - Space management: capacity, quiet zones, audit scores, student visits, bookings, real-time desk availability.

3. **B2B2C — Sponsors / Partners**:
   - Sponsored student benefits, targeted academic campaigns, partner-funded rewards.
   - Tangible student engagement metrics: reach, redemption, conversion, repeat usage, verified ROI (not vanity banner ads).

---

## 3. The Sequoia Standard & Certification Progression
Certification is earned, audited, and renewed — not simply purchased.

### The 8 Pillars of the Sequoia Standard:
1. **Space**: Ergonomic study seating, carrels, group rooms, private pods.
2. **Connectivity**: Enterprise-grade high-speed Wi-Fi (low latency).
3. **Power**: Guaranteed power (min 65W) at every single seat.
4. **Comfort**: Climate control, ergonomic chairs, natural and glare-free task lighting.
5. **Study Environment**: Audited acoustic quietness (<35dB deep silence, <42dB whisper zones).
6. **Services**: Printing/scanning facilities, mini-libraries, lockers, clean washrooms, pantry/coffee.
7. **Safety**: Secure access control, NFC/digital key validation, verified student community.
8. **Value**: Transparent student pricing, Sequoia Pass member discounts.

### Certification Tiers:
- **Sequoia Verified**: Essential student infrastructure (Wi-Fi, Power, Study seating, Student-friendly pricing).
- **Sequoia Plus**: Enhanced study experience (Quiet zones <38dB, Printing, Group study, Extended/24-7 hours).
- **Sequoia Hub**: Complete Sequoia experience (Mini library, Lockers, Private group rooms, Desk reservations, Full student benefits).

---

## 4. Student User Personas & Core Journeys

### Primary Persona: Maya Senanayake
- **Profile**: Undergraduate, Faculty of Science, University of Colombo.
- **Goal**: Needs a quiet, guaranteed study desk with reliable Wi-Fi and power for exam preparation, away from crowded cafes with purchase pressure and noisy home environments.
- **Journey**:
  1. Opens Sequoia web app on mobile.
  2. Greets Maya: *"Find your focus."* Sees nearby curated space: *The Reading Library & Roastery* (0.6 km away, 38.4 dB live acoustic, 4 desks free, LKR 280/hr Pass rate).
  3. Explores interactive Map / List of certified sanctuaries in Colombo & Nugegoda.
  4. Selects a venue, checks audited live noise levels, amenities, and student reviews.
  5. Reserves a 3-hour study block (Total LKR 840 vs LKR 1,050 standard; saving LKR 210 with Sequoia Pass).
  6. Receives instant Digital Key / NFC Passcode (#SEQ-14-NUGEGODA).
  7. Arrives at the sanctuary, holds phone to desk beacon / scans QR, activates focus session.
  8. Enjoys uninterrupted study with live acoustic baseline and focus timer.
  9. Orders complimentary pour-over filter coffee using active Pass benefit.
  10. Ends focus session, logs 3h focus time, earns +10 Sequoia Points.
  11. Views updated Fellowship Balance: LKR 2,340 saved, 780 points earned (*"Your Sequoia Pass paid for itself this month."*).

---

## 5. Functional Scope (Phase 1 through Phase 12)

### 5.1 Home Experience
- Brand header with official leaf insignia & user avatar.
- Time-of-day greeting & editorial headline (*"Find your focus."*).
- Tactile clay search bar with quick filter pills (*Silent*, *Group*, *Open now*).
- Curated nearby sanctuary card with photography, certification badge, live availability, distance, and pricing.
- Personal study summary strip (e.g. *31h focused this month · LKR 2,340 saved*).

### 5.2 Interactive Spaces Map & Discovery
- High-fidelity cartography with custom warm aesthetic (Colombo, Reid Avenue, Cinnamon Gardens, Nugegoda).
- Dual view toggle: `LIST | MAP` with fluid synchronization.
- Filter chips: *Silent (<40dB)*, *Single Desks*, *Open till Late*, *With Roastery*.
- Tactile pins showing venue name, noise level (dB), and certification status.
- Selected pin animation with acoustic halo effect.
- Bottom sheet modal on mobile with venue overview, availability, rate, and direct link to booking/details.
- Interactive controls: recenter to user location, manual district search, cluster handling.

### 5.3 Venue Details & Audited Reviews
- Image gallery with serene architectural photography.
- Sequoia Certification badge (`VERIFIED`, `PLUS`, `HUB`) with audit metrics (dB acoustic rating, last audit date).
- Available amenities (65W power, Wi-Fi speed, silent carrels, lockers, pantry).
- Real-time carrel availability.
- Verified academic reviews by student fellows with ratings and acoustic endorsements.
- Clear action CTAs: `Directions` & `Book desk now`.

### 5.4 Booking Flow & Digital Key
- Date selection chips (*Today*, *Tomorrow*, custom date).
- Session interval slider / selector (e.g., Morning Quiet Block 09:00 - 12:00).
- Sanctuary zone selector (*Deep Silence <35dB* vs *Quiet Collab*).
- Transparent pricing breakdown: Base rate, Sequoia Pass saving, total investment in LKR.
- Booking confirmation screen with dynamic NFC contactless digital key, passcode, and Apple/Google Wallet integration stub.

### 5.5 Focus Session & Check-In
- Interactive debossed tactile beacon touchpoint.
- Real-time session clock tracking uninterrupted reading/focus time.
- Live acoustic baseline indicator (e.g. 36 dB Quiet Archival).
- Quick perks during session: `Order drip tea / coffee`, `End session`.
- End session flow with feedback prompt and Sequoia Points allocation.

### 5.6 Sequoia Pass (Digital Credential)
- Tactile molded clay card with 3D tilt effect on pointer movement.
- Student identity: Name, university, faculty, member ID (`SQ-84920`), membership tier (`Sequoia Plus`).
- Ceramic QR code well with tap-to-broadcast NFC interaction.
- Fellowship Balance: Monthly savings counter (LKR 2,340), Points balance (780 pts).
- Active Venue Entitlements drawer (unlocked spaces and perks).
- Digital wallet export (*Add to Wallet*).

### 5.7 Student Benefits & Concessions
- Curated concession catalog (Coffee & Brew, Academic Tools, Books, Printing).
- Benefit details with terms, validity period, and single-use voucher activation timer (e.g. 10-minute counter).
- Fraud prevention with dynamic timed QR/barcode generator.

### 5.8 Rewards & Points Ledger
- Points balance display with progress bar to next academic tier.
- Curated rewards catalog (Full Day Pass, Miyazaki Cotton Notebook & Pen, Private Research Booth).
- Claimable states and progress indicators.
- "Ways to Earn" scholastic routines (Deep Study Session +10 pts, Research Circle +25 pts, Peer Referral +50 pts).

### 5.9 Scholastic Savings & Financial Impact
- Clear value ledger showing total monthly savings in LKR.
- Breakdown: Desk sessions & focus carrels, Roastery & tea perks, Archival printing, Academic bookstore discounts.
- Affirmation badge: *"Your Sequoia Pass paid for itself this month."*

### 5.10 Student Profile & Account Hub
- Scholar credentials and student ID verification status.
- Navigation to Active & Past Bookings, Saved Sanctuaries, Study & Acoustic History, Benefits.
- Quiet Hours Pledge agreement and institution link.

---

## 6. Non-Functional Requirements
- **Mobile-First Responsiveness**: Tailored for 320px, 375px, 390px, 430px mobile viewports, extending elegantly to tablets (768px - 1024px) and desktops (1280px+).
- **Tactile Micro-Interactions**: Claymorphic depth with subtle inner shadows, top rim specular highlights, spring presses, and zero lag.
- **Acoustic and Motion Accessibility**: Full `prefers-reduced-motion` support, WCAG AA color contrast against dark espresso on warm ivory, keyboard navigation, and semantic ARIA roles.
- **Offline / Degraded Mode**: Local state persistence for active sessions, saved spaces, and pass credentials.
