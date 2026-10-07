export interface RouteMeta {
  title: string;
  description: string;
}

export const ROUTE_METADATA: Record<string, RouteMeta> = {
  home: {
    title: 'Find Your Focus | SEQUOIA — Student Study Network',
    description: 'Discover quiet certified sanctuaries, carrels under 35dB, and student perks across Colombo university corridors with Sequoia.'
  },
  spaces: {
    title: 'Curated Sanctuaries & Quiet Corridors | SEQUOIA',
    description: 'Explore acoustically audited study spaces, roasteries, and quiet carrels in Colombo 07, Reid Avenue, and Nugegoda.'
  },
  'space-detail': {
    title: 'Sanctuary Architectural Profile | SEQUOIA',
    description: 'Acoustic decibel levels, ergonomic desk carrels, power density, and peer student reviews for this sanctuary.'
  },
  booking: {
    title: 'Reserve Carrel & Quiet Desk | SEQUOIA',
    description: 'Instant contactless desk reservation with transparent student rates and Sequoia Pass fellowship savings.'
  },
  'booking-confirmation': {
    title: 'Digital NFC Key Issued | SEQUOIA',
    description: 'Your verified contactless access credentials, carrel allocation, and sanctuary arrival instructions.'
  },
  'check-in': {
    title: 'Active Focus Session & Acoustic Monitor | SEQUOIA',
    description: 'Tactile study timer, live noise level baseline, and Sequoia scholastic points earning engine.'
  },
  pass: {
    title: 'Sequoia Pass & Collegiate Credential | SEQUOIA',
    description: 'Your tactile 3D student identity, contactless NFC key well, and academic fellowship savings ledger.'
  },
  benefits: {
    title: 'Curated Student Concessions | SEQUOIA',
    description: 'Exclusive 20% roastery discounts, free daily filter brews, and bookshop vouchers for pass members.'
  },
  'benefit-detail': {
    title: 'Concession Details & Redemption | SEQUOIA',
    description: 'Redeem verified collegiate partner perks with 10-minute dynamic countdown window.'
  },
  rewards: {
    title: 'Scholastic Rewards & Points | SEQUOIA',
    description: 'Exchange sustained focus points for noise-canceling headphone loans, specialty roasts, and carrel vouchers.'
  },
  savings: {
    title: 'Scholastic Value Ledger | SEQUOIA',
    description: 'Transparent audit of collegiate savings — see how your Sequoia Pass pays for itself every month.'
  },
  profile: {
    title: 'Scholar Profile & Credentials | SEQUOIA',
    description: 'Manage verified student status, view reservation history, and uphold the Quiet Hours Scholar Pledge.'
  },
  privacy: {
    title: 'Privacy Policy & Student Data Charter | SEQUOIA',
    description: 'Our commitment to student privacy, zero data selling, and non-invasive acoustic decibel measurement.'
  },
  faq: {
    title: 'Frequently Asked Questions (FAQ) | SEQUOIA',
    description: 'Everything you need to know about the Sequoia Pass, acoustic audits, Quiet Hours pledges, and desk bookings.'
  },
  feedback: {
    title: 'Sanctuary Feedback & Acoustic Audit | SEQUOIA',
    description: 'Share your academic study experience, acoustic fidelity rating, and Wi-Fi speed at Sequoia partner venues.'
  },
  cafe: {
    title: 'Café & Sanctuary Partner Operations Terminal | SEQUOIA',
    description: 'Real-time carrel floor matrix, barista passcode verification, concession redemption, and acoustic decibel monitor for partner spaces.'
  },
  admin: {
    title: 'Network HQ Admin Dashboard | SEQUOIA',
    description: 'Central network governance, sanctuary hardware acoustic audits, certification progression, and student fellows registry.'
  },
  'not-found': {
    title: 'Sanctuary Not Found (404) | SEQUOIA',
    description: 'The requested study carrel or sanctuary could not be located in the Sequoia network.'
  }
};

/**
 * Updates browser document title and meta description dynamically.
 */
export function updateRouteMetadata(route: string, customTitle?: string): void {
  const meta = ROUTE_METADATA[route] || ROUTE_METADATA.home;
  document.title = customTitle ? `${customTitle} | SEQUOIA` : meta.title;

  let descEl = document.querySelector('meta[name="description"]');
  if (!descEl) {
    descEl = document.createElement('meta');
    descEl.setAttribute('name', 'description');
    document.head.appendChild(descEl);
  }
  descEl.setAttribute('content', meta.description);

  let ogTitleEl = document.querySelector('meta[property="og:title"]');
  if (ogTitleEl) ogTitleEl.setAttribute('content', customTitle || meta.title);

  let ogDescEl = document.querySelector('meta[property="og:description"]');
  if (ogDescEl) ogDescEl.setAttribute('content', meta.description);
}
