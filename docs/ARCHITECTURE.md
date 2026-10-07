# SEQUOIA — System Architecture Document

## 1. Architecture Overview
Sequoia is built as a **Mobile-First Progressive Web Application** engineered for high-performance mobile devices, smooth micro-interactions, offline resilience, and modular scaling.

```mermaid
flowchart TD
    subgraph Client ["Client Layer (React 19 / Vite / TS)"]
        UI[UI & Tactile Components]
        Shell[App Shell & Bottom Nav]
        Router[Hash / Browser Router]
        State[Domain State Stores]
        MapEngine[Interactive Cartography Engine]
    end

    subgraph Domain ["Domain Logic & Services"]
        SpaceService[Space & Discovery Service]
        BookingService[Booking & Digital Key Service]
        PassService[Pass & Fellowship Service]
        BenefitsService[Benefits & Concessions Service]
        RewardsService[Points & Rewards Service]
        AcousticService[Acoustic Baseline Simulator]
    end

    subgraph Data ["Data Layer & Persistence"]
        SeedData[(Sequoia Seed Store)]
        LocalStorage[(Local Storage / Cache)]
    end

    UI --> Shell
    Shell --> Router
    Router --> Domain
    Domain --> State
    Domain --> MapEngine
    Domain --> Data
```

---

## 2. Directory Structure
```
/Sequoia
├── /docs
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── DESIGN_SYSTEM.md
│   ├── ARCHITECTURE.md
│   ├── ROUTES.md
│   └── TEST_PLAN.md
├── /public
│   ├── /assets
│   │   ├── /brand        # SVG Leaf emblem, logo mark, official seals
│   │   └── /photos       # High-res curated architectural sanctuary photos
│   └── favicon.ico
├── /src
│   ├── /components
│   │   ├── /brand        # SequoiaLeafLogo, SequoiaSeal, BrandHeader
│   │   ├── /common       # Button, Card, Badge, ClaySurface, Chip, Modal, Sheet
│   │   ├── /layout       # AppShell, TopBar, BottomNav, PageTransition
│   │   ├── /map          # SequoiaMap, MapMarker, VenueBottomSheet, ClusterPin
│   │   ├── /pass         # SequoiaPassCard, QRWell, TiltContainer
│   │   └── /session      # BeaconDisc, FocusTimer, AcousticMeter
│   ├── /data
│   │   ├── venues.ts     # Seeded Sri Lankan venues (Colombo, Nugegoda, Reid Ave)
│   │   ├── benefits.ts   # Curated concessions (Coffee, Printing, Books)
│   │   ├── rewards.ts    # Curated rewards (Notebook, Full day pass)
│   │   └── student.ts    # Student profile: Maya Senanayake
│   ├── /hooks
│   │   ├── useAcoustic.ts
│   │   ├── useFocusSession.ts
│   │   └── useGeolocation.ts
│   ├── /models
│   │   ├── venue.ts
│   │   ├── booking.ts
│   │   ├── pass.ts
│   │   ├── benefit.ts
│   │   └── reward.ts
│   ├── /pages
│   │   ├── HomePage.tsx
│   │   ├── SpacesPage.tsx
│   │   ├── SpaceDetailPage.tsx
│   │   ├── BookingPage.tsx
│   │   ├── BookingConfirmPage.tsx
│   │   ├── CheckInPage.tsx
│   │   ├── PassPage.tsx
│   │   ├── BenefitsPage.tsx
│   │   ├── BenefitDetailPage.tsx
│   │   ├── RewardsPage.tsx
│   │   ├── SavingsPage.tsx
│   │   └── ProfilePage.tsx
│   ├── /services
│   │   ├── storage.ts
│   │   └── api.ts
│   ├── /styles
│   │   └── index.css     # Tailored claymorphic utility classes & fonts
│   ├── App.tsx
│   ├── main.tsx
│   └── vite-env.d.ts
├── DEVELOPMENT_STATUS.md
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Domain Models (TypeScript)

### 3.1 Venue & Certification
```typescript
export type CertificationLevel = 'VERIFIED' | 'PLUS' | 'HUB';

export interface Venue {
  id: string;
  name: string;
  tagline: string;
  district: string;           // 'Cinnamon Gardens', 'Nugegoda', etc.
  address: string;
  distanceKm: number;
  coordinates: {
    lat: number;
    lng: number;
  };
  certificationLevel: CertificationLevel;
  auditInfo: {
    acousticDb: number;       // e.g. 38.4
    acousticLabel: string;    // 'Audited Quiet' | '<35 dB Pure Solo'
    lastAuditDate: string;    // '2026-09-15'
    verifiedFellowsCount: number;
  };
  pricing: {
    walkInHourly: number;     // LKR 350
    passHourly: number;       // LKR 280
    discountPercent: number;  // 20%
  };
  facilities: string[];       // ['65W Power', 'Silent Carrels', 'Wi-Fi 200Mbps', ...]
  currentAvailability: {
    openNow: boolean;
    availableDesks: number;
    totalDesks: number;
  };
  images: string[];
  reviews: VenueReview[];
}
```

### 3.2 Sequoia Pass & Fellowship
```typescript
export interface StudentProfile {
  id: string;
  name: string;
  university: string;
  faculty: string;
  studentType: string;        // 'Undergraduate'
  memberId: string;           // 'SQ-84920'
  tier: 'VERIFIED' | 'PLUS' | 'HUB';
  status: 'ACTIVE' | 'EXPIRED';
  enrolledSince: string;      // 'Oct 2023'
  stats: {
    monthlyHoursFocused: number;
    monthlySavingsLkr: number;
    totalPoints: number;
    completedSessions: number;
  };
}
```

### 3.3 Booking & Digital Key
```typescript
export interface Booking {
  id: string;
  venueId: string;
  venueName: string;
  district: string;
  date: string;               // '2026-10-22'
  timeSlot: string;           // '09:00 – 12:00'
  zone: 'Deep Silence' | 'Quiet Collab';
  carrelNumber: string;       // 'Carrel #14'
  passcode: string;           // 'SEQ-14-NUGEGODA'
  basePriceLkr: number;
  savingLkr: number;
  finalPriceLkr: number;
  status: 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}
```

---

## 4. Map Abstraction Layer
The application implements an extensible **Map Engine**:
- Renders an authentic Sri Lankan cartographic grid centered on Colombo (Kollupitiya, Cinnamon Gardens, Reid Avenue, Nugegoda).
- Coordinates with GPS geolocation when granted; falls back smoothly to manual district selection.
- Synchronizes pin states with the bottom sheet drawer and list view.
- Supports smooth pan, marker clustering, and acoustic noise level halos.
