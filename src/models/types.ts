export type CertificationLevel = 'VERIFIED' | 'PLUS' | 'HUB';

export interface VenueReview {
  id: string;
  authorName: string;
  authorRole: string;        // e.g. 'Law Fellow', 'Postgraduate Scholar'
  avatarLetter: string;
  rating: number;            // 4.8
  timeAgo: string;           // '2d ago'
  content: string;
  tags: string[];            // ['Audited <40dB', 'Ergonomic Seating', 'Focus Verified']
}

export interface Venue {
  id: string;
  name: string;
  tagline: string;
  district: string;           // 'Cinnamon Gardens', 'Nugegoda', 'Colpetty', 'Reid Avenue'
  address: string;
  distanceKm: number;
  coordinates: {
    lat: number;
    lng: number;
    // Normalized layout coordinates for architectural map canvas (0..430, 0..520)
    mapX: number;
    mapY: number;
  };
  certificationLevel: CertificationLevel;
  auditInfo: {
    acousticDb: number;       // e.g. 38.4
    acousticLabel: string;    // 'Audited quiet' | '<35 dB Pure Solo'
    lastAuditDate: string;
    verifiedFellowsCount: number;
    verifiedNoisePass: boolean;
  };
  pricing: {
    walkInHourlyLkr: number;  // 350
    passHourlyLkr: number;    // 280
    discountPercent: number;  // 20
  };
  facilities: string[];       // ['Silent', 'High-speed Wi-Fi', 'Power at every seat', 'Mini library', 'Cotton rag printing']
  currentAvailability: {
    openNow: boolean;
    availableDesks: number;
    totalDesks: number;
    closingTime: string;      // '21:00' or '24/7'
  };
  images: {
    hero: string;
    carrel: string;
    alcove?: string;
  };
  reviews: VenueReview[];
}

export interface StudentProfile {
  id: string;
  name: string;
  university: string;
  faculty: string;
  studentType: string;
  memberId: string;           // 'SQ-84920'
  tier: CertificationLevel;
  status: 'ACTIVE' | 'EXPIRED';
  enrolledSince: string;      // 'Oct 2023'
  stats: {
    monthlyHoursFocused: number;
    monthlySavingsLkr: number;
    totalPoints: number;
    sessionsCount: number;
  };
  activeEntitlements: {
    id: string;
    title: string;
    subtitle: string;
    badge: string;
    icon: string;
  }[];
  pledgeAffirmedAt?: string;
  referralCode?: string;
  settings?: {
    liveMicMeter: boolean;
    hapticsEnabled: boolean;
    ambientAutoPlay: boolean;
    notificationsEnabled: boolean;
  };
}

export interface Booking {
  id: string;
  venueId: string;
  venueName: string;
  district: string;
  dateStr: string;            // 'Today, 22 Oct'
  timeSlot: string;           // '09:00 – 12:00'
  hours: number;
  zone: 'Deep Silence' | 'Quiet Collab';
  carrelNumber: string;       // 'Carrel #14'
  passcode: string;           // 'SEQ-14-NUGEGODA'
  baseRateLkr: number;
  passSavingLkr: number;
  totalLkr: number;
  status: 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  createdAt: string;
}

export type BenefitCategory = 'all' | 'brew' | 'tools';

export interface Benefit {
  id: string;
  perkNumber: string;         // 'Perk #01'
  title: string;
  subtitle: string;
  category: BenefitCategory;
  partnerName: string;
  partnerDescription: string;
  entitlement: string;
  terms: string;
  schedule: string;
  outposts: string;
  discountBadge: string;      // '20% OFF' or 'FREE DAILY'
  avgSavingLkr: number;
  isFeatured?: boolean;
}

export interface Reward {
  id: string;
  title: string;
  subtitle: string;
  pointsCost: number;
  icon: string;
  locationAccess: string;
  isUnlocked: boolean;
  category: string;
}

export interface ScholasticRoutine {
  id: string;
  title: string;
  description: string;
  pointsReward: number;
  icon: string;
}
