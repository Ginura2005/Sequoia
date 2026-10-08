import { useState, useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import { RootTab } from './components/layout/BottomNavigation';
import {
  INITIAL_STUDENT_PROFILE,
  SEED_VENUES,
  SEED_BENEFITS,
  SEED_REWARDS,
  SEED_WAYS_TO_EARN,
  INITIAL_BOOKING,
} from './data/seedData';
import { Booking, StudentProfile, Venue, Benefit, Reward, ScholasticRoutine } from './models/types';
import { updateRouteMetadata } from './utils/seo';
import { checkRateLimit } from './utils/rateLimiter';
import { openNavigationDirections } from './utils/geo';
import { subscribeToAuth, logOut, syncUserProfile } from './services/authService';
import {
  saveBookingToFirestore,
  fetchUserBookingsFromFirestore,
  fetchVenuesFromFirestore,
  fetchBenefitsFromFirestore,
  fetchRewardsFromFirestore,
  fetchWaysToEarnFromFirestore,
  syncInitialDatabaseData,
} from './services/dbService';
import { fetchAllNetworkVenues } from './services/adminService';

// Pages & Modals
import { HomePage } from './pages/HomePage';
import { SpacesPage } from './pages/SpacesPage';
import { SpaceDetailPage } from './pages/SpaceDetailPage';
import { BookingPage } from './pages/BookingPage';
import { BookingConfirmPage } from './pages/BookingConfirmPage';
import { CheckInPage } from './pages/CheckInPage';
import { PassPage } from './pages/PassPage';
import { BenefitsPage } from './pages/BenefitsPage';
import { BenefitDetailPage } from './pages/BenefitDetailPage';
import { RewardsPage } from './pages/RewardsPage';
import { SavingsPage } from './pages/SavingsPage';
import { ProfilePage } from './pages/ProfilePage';
import { PrivacyPage } from './pages/PrivacyPage';
import { FaqPage } from './pages/FaqPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { CafePortalPage } from './pages/CafePortalPage';
import { AdminPortalPage } from './pages/AdminPortalPage';
import { AuthModal } from './components/auth/AuthModal';
import { FeedbackModal } from './components/common/FeedbackModal';

export type ViewRoute =
  | 'home'
  | 'spaces'
  | 'space-detail'
  | 'booking'
  | 'booking-confirmation'
  | 'check-in'
  | 'pass'
  | 'benefits'
  | 'benefit-detail'
  | 'rewards'
  | 'savings'
  | 'profile'
  | 'privacy'
  | 'faq'
  | 'cafe'
  | 'admin'
  | 'not-found';

export function App() {
  const [currentRoute, setCurrentRoute] = useState<ViewRoute>('home');
  const [navHistory, setNavHistory] = useState<ViewRoute[]>(['home']);
  const [student, setStudent] = useState<StudentProfile>(() => {
    const saved = localStorage.getItem('sequoia_student');
    return saved ? JSON.parse(saved) : INITIAL_STUDENT_PROFILE;
  });

  const [activeBooking, setActiveBooking] = useState<Booking>(() => {
    const saved = localStorage.getItem('sequoia_active_booking');
    return saved ? JSON.parse(saved) : INITIAL_BOOKING;
  });

  const [networkVenues, setNetworkVenues] = useState<Venue[]>(() => {
    const saved = localStorage.getItem('sequoia_venues');
    return saved ? JSON.parse(saved) : SEED_VENUES;
  });
  const [networkBenefits, setNetworkBenefits] = useState<Benefit[]>(() => {
    const saved = localStorage.getItem('sequoia_benefits');
    return saved ? JSON.parse(saved) : SEED_BENEFITS;
  });
  const [networkRewards, setNetworkRewards] = useState<Reward[]>(() => {
    const saved = localStorage.getItem('sequoia_rewards');
    return saved ? JSON.parse(saved) : SEED_REWARDS;
  });
  const [networkWaysToEarn, setNetworkWaysToEarn] = useState<ScholasticRoutine[]>(() => {
    const saved = localStorage.getItem('sequoia_ways_to_earn');
    return saved ? JSON.parse(saved) : SEED_WAYS_TO_EARN;
  });

  const [selectedVenueId, setSelectedVenueId] = useState<string>('venue-focus-room');
  const [selectedBenefitId, setSelectedBenefitId] = useState<string>('perk-brew-daily');
  const [spacesQuery, setSpacesQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Authentication & Modals
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState<boolean>(false);

  // Initialize and synchronize all mock datasets with Cloud Firestore
  useEffect(() => {
    async function loadAllCloudDatasets() {
      // 1. Verify remote cloud database is initialized
      await syncInitialDatabaseData();

      // 2. Fetch live data from Firestore collections
      try {
        const [remoteVenues, remoteBenefits, remoteRewards, remoteRoutines] = await Promise.all([
          fetchVenuesFromFirestore(),
          fetchBenefitsFromFirestore(),
          fetchRewardsFromFirestore(),
          fetchWaysToEarnFromFirestore(),
        ]);

        if (remoteVenues && remoteVenues.length > 0) setNetworkVenues(remoteVenues);
        if (remoteBenefits && remoteBenefits.length > 0) setNetworkBenefits(remoteBenefits);
        if (remoteRewards && remoteRewards.length > 0) setNetworkRewards(remoteRewards);
        if (remoteRoutines && remoteRoutines.length > 0) setNetworkWaysToEarn(remoteRoutines);
      } catch (err) {
        console.warn('Initial Firestore cloud fetch fallback:', err);
      }
    }

    loadAllCloudDatasets();
  }, []);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('sequoia_student', JSON.stringify(student));
  }, [student]);

  useEffect(() => {
    localStorage.setItem('sequoia_active_booking', JSON.stringify(activeBooking));
  }, [activeBooking]);

  // Firebase Auth State Listener & Cloud Sync
  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (firebaseUser) => {
      if (firebaseUser) {
        setIsAuthenticated(true);
        const profile = await syncUserProfile(firebaseUser);
        setStudent(profile);

        // Synchronize active booking from Firestore database
        try {
          const userBookings = await fetchUserBookingsFromFirestore(profile.id);
          if (userBookings.length > 0) {
            setActiveBooking(userBookings[0]);
          }
        } catch (err) {
          console.warn('Booking sync fallback:', err);
        }
      } else {
        setIsAuthenticated(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Update Dynamic Document Title & SEO on route change
  useEffect(() => {
    updateRouteMetadata(currentRoute);
  }, [currentRoute]);

  // Sync with browser URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      const validRoutes: ViewRoute[] = [
        'home',
        'spaces',
        'space-detail',
        'booking',
        'booking-confirmation',
        'check-in',
        'pass',
        'benefits',
        'benefit-detail',
        'rewards',
        'savings',
        'profile',
        'privacy',
        'faq',
        'cafe',
        'admin',
      ];
      if (hash && validRoutes.includes(hash as ViewRoute)) {
        setCurrentRoute(hash as ViewRoute);
      } else if (hash) {
        setCurrentRoute('not-found');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    if (window.location.hash) {
      handleHashChange();
    }
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (route: ViewRoute) => {
    setNavHistory((prev) => [...prev, route]);
    setCurrentRoute(route);
    window.location.hash = `#/${route}`;
  };

  const handleBack = () => {
    if (navHistory.length > 1) {
      const nextHistory = [...navHistory];
      nextHistory.pop(); // remove current
      const prevRoute = nextHistory[nextHistory.length - 1];
      setNavHistory(nextHistory);
      setCurrentRoute(prevRoute);
      window.location.hash = `#/${prevRoute}`;
    } else {
      navigateTo('home');
    }
  };

  const handleTabChange = (tab: RootTab) => {
    navigateTo(tab as ViewRoute);
  };

  const showGlobalToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3800);
  };

  const handleSignOut = async () => {
    try {
      await logOut();
      setIsAuthenticated(false);
      setStudent(INITIAL_STUDENT_PROFILE);
      showGlobalToast('Signed out of Sequoia Fellowship.');
    } catch (err) {
      console.error('Sign-out error:', err);
    }
  };

  // Determine which root tab is visually active
  const activeRootTab: RootTab = (() => {
    if (currentRoute === 'spaces' || currentRoute === 'space-detail' || currentRoute === 'booking') return 'spaces';
    if (currentRoute === 'pass' || currentRoute === 'benefits' || currentRoute === 'benefit-detail' || currentRoute === 'rewards') return 'pass';
    if (currentRoute === 'profile' || currentRoute === 'savings' || currentRoute === 'privacy' || currentRoute === 'faq') return 'profile';
    return 'home';
  })();

  const currentVenue = networkVenues.find((v) => v.id === selectedVenueId) || networkVenues[0] || SEED_VENUES[0];
  const currentBenefit = networkBenefits.find((b) => b.id === selectedBenefitId) || networkBenefits[0] || SEED_BENEFITS[0];

  // Booking confirmed handler with rate limiting & Firestore sync
  const handleBookingConfirmed = async (newBooking: Booking) => {
    const rateCheck = checkRateLimit('desk_booking', 5, 60000);
    if (!rateCheck.allowed) {
      showGlobalToast(`Booking limit reached. Please wait ${rateCheck.retryAfterSec}s.`);
      return;
    }

    setActiveBooking(newBooking);
    // Persist to Firebase Firestore
    await saveBookingToFirestore(newBooking, student.id);

    // Update student monthly savings
    setStudent((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        monthlySavingsLkr: prev.stats.monthlySavingsLkr + newBooking.passSavingLkr,
      },
    }));

    showGlobalToast(`Reserved ${newBooking.venueName}! Saved LKR ${newBooking.passSavingLkr}.`);
    navigateTo('booking-confirmation');
  };

  // End focus session handler
  const handleEndSession = (minutesFocused: number, pointsEarned: number) => {
    const hours = Math.round((minutesFocused / 60) * 10) / 10;
    setStudent((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        monthlyHoursFocused: prev.stats.monthlyHoursFocused + Math.max(1, Math.round(hours)),
        totalPoints: prev.stats.totalPoints + pointsEarned,
        sessionsCount: prev.stats.sessionsCount + 1,
      },
    }));
    showGlobalToast(`Focus Session Concluded: +${pointsEarned} Sequoia Points Earned!`);
    navigateTo('pass');
  };

  // Claim reward handler
  const handleClaimReward = (_rewardId: string, cost: number) => {
    setStudent((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalPoints: Math.max(0, prev.stats.totalPoints - cost),
      },
    }));
    showGlobalToast('Reward claimed! Presented to carrel attendant.');
  };

  // Standalone Desktop Portal Renderers (Full Width, bypassing mobile container)
  if (currentRoute === 'cafe') {
    return <CafePortalPage onBackToApp={() => navigateTo('home')} />;
  }

  if (currentRoute === 'admin') {
    return (
      <AdminPortalPage
        onBackToApp={() => navigateTo('home')}
        onNavigateToCafe={() => navigateTo('cafe')}
        onVenueAdded={(newV) => {
          setNetworkVenues((prev) => [...prev.filter((v) => v.id !== newV.id), newV]);
        }}
      />
    );
  }

  // Check if current screen is a subpage that should show a back button
  const isSubPage = [
    'space-detail',
    'booking',
    'booking-confirmation',
    'check-in',
    'benefit-detail',
    'savings',
    'privacy',
    'faq',
    'not-found',
  ].includes(currentRoute);

  const getSubPageTitle = () => {
    switch (currentRoute) {
      case 'space-detail':
        return 'Space Detail';
      case 'booking':
        return 'Reserve Desk';
      case 'booking-confirmation':
        return 'Booking Confirmed';
      case 'check-in':
        return 'Focus Session';
      case 'benefit-detail':
        return 'Student Concession';
      case 'savings':
        return 'Fellowship Savings';
      case 'privacy':
        return 'Privacy Charter';
      case 'faq':
        return 'Questions & Answers';
      case 'not-found':
        return 'Not Found';
      default:
        return 'Sequoia';
    }
  };

  return (
    <AppShell
      currentTab={activeRootTab}
      onTabChange={handleTabChange}
      showBack={isSubPage}
      onBack={handleBack}
      title={getSubPageTitle()}
      hideNav={['check-in', 'space-detail', 'booking', 'booking-confirmation'].includes(currentRoute)}
      userName={student.name}
      isAuthenticated={isAuthenticated}
      onAuthClick={() => setShowAuthModal(true)}
    >
      {/* Global Notification Toast */}
      {toastMessage && (
        <div className="fixed top-[calc(4.75rem+env(safe-area-inset-top,0px))] inset-x-4 z-50 max-w-sm mx-auto p-3 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-between shadow-xl border border-secondary/30 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="material-symbols-outlined text-secondary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-on-secondary-container/70 hover:text-on-secondary-container p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Auth Modal for Google & Email/Password */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={(profile) => {
          setStudent(profile);
          setIsAuthenticated(true);
          showGlobalToast(`Welcome, ${profile.name}!`);
        }}
      />

      {/* Peer Feedback & Acoustic Audit Modal */}
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        venueName={currentVenue.name}
        venueId={currentVenue.id}
        studentName={student.name}
        onSuccess={(msg) => showGlobalToast(msg)}
      />

      {/* Route Views */}
      {currentRoute === 'home' && (
        <HomePage
          student={student}
          featuredVenue={networkVenues[1] || SEED_VENUES[1]} // The Reading Library & Roastery
          onNavigateToVenue={(venueId) => {
            setSelectedVenueId(venueId);
            navigateTo('space-detail');
          }}
          onNavigateToSavings={() => navigateTo('savings')}
          onNavigateToSpaces={(query) => {
            if (query) setSpacesQuery(query);
            navigateTo('spaces');
          }}
        />
      )}

      {currentRoute === 'spaces' && (
        <SpacesPage
          venues={networkVenues}
          initialQuery={spacesQuery}
          onSelectVenue={(venueId) => {
            setSelectedVenueId(venueId);
            navigateTo('space-detail');
          }}
          onBookVenue={(venueId) => {
            setSelectedVenueId(venueId);
            navigateTo('booking');
          }}
        />
      )}

      {currentRoute === 'space-detail' && (
        <SpaceDetailPage
          venue={currentVenue}
          onBack={handleBack}
          onBook={() => navigateTo('booking')}
          onDirections={() => {
            openNavigationDirections(currentVenue.coordinates, currentVenue.address);
            showGlobalToast(`Opening route to ${currentVenue.name}...`);
          }}
        />
      )}

      {currentRoute === 'booking' && (
        <BookingPage
          venue={currentVenue}
          onConfirmBooking={handleBookingConfirmed}
          onBack={handleBack}
        />
      )}

      {currentRoute === 'booking-confirmation' && (
        <BookingConfirmPage
          booking={activeBooking}
          onEnterSanctuary={() => navigateTo('check-in')}
          onBackToHome={() => navigateTo('home')}
        />
      )}

      {currentRoute === 'check-in' && (
        <CheckInPage
          booking={activeBooking}
          student={student}
          onEndSession={handleEndSession}
          onOrderPerk={() => navigateTo('benefits')}
        />
      )}

      {currentRoute === 'pass' && (
        <PassPage
          student={student}
          onNavigateToBenefits={() => navigateTo('benefits')}
          onNavigateToRewards={() => navigateTo('rewards')}
          onNavigateToSavings={() => navigateTo('savings')}
        />
      )}

      {currentRoute === 'benefits' && (
        <BenefitsPage
          benefits={networkBenefits}
          onSelectBenefit={(benefitId) => {
            setSelectedBenefitId(benefitId);
            navigateTo('benefit-detail');
          }}
          onBack={handleBack}
        />
      )}

      {currentRoute === 'benefit-detail' && (
        <BenefitDetailPage
          benefit={currentBenefit}
          onBack={handleBack}
        />
      )}

      {currentRoute === 'rewards' && (
        <RewardsPage
          currentPoints={student.stats.totalPoints}
          rewards={networkRewards}
          waysToEarn={networkWaysToEarn}
          onClaimReward={handleClaimReward}
          onBack={handleBack}
        />
      )}

      {currentRoute === 'savings' && (
        <SavingsPage
          student={student}
          onBack={handleBack}
        />
      )}

      {currentRoute === 'profile' && (
        <ProfilePage
          student={student}
          activeBooking={activeBooking}
          isAuthenticated={isAuthenticated}
          onOpenAuth={() => setShowAuthModal(true)}
          onSignOut={handleSignOut}
          onNavigateToPass={() => navigateTo('pass')}
          onNavigateToBenefits={() => navigateTo('benefits')}
          onNavigateToSavings={() => navigateTo('savings')}
          onNavigateToRewards={() => navigateTo('rewards')}
          onNavigateToPrivacy={() => navigateTo('privacy')}
          onNavigateToFaq={() => navigateTo('faq')}
          onOpenFeedback={() => setShowFeedbackModal(true)}
          onViewBooking={(_bookingId) => navigateTo('booking-confirmation')}
          onNavigateToCafe={() => navigateTo('cafe')}
          onNavigateToAdmin={() => navigateTo('admin')}
          onUpdateStudent={(updated) => setStudent(updated)}
          onShowToast={showGlobalToast}
        />
      )}

      {currentRoute === 'privacy' && (
        <PrivacyPage onBack={handleBack} />
      )}

      {currentRoute === 'faq' && (
        <FaqPage onBack={handleBack} />
      )}

      {currentRoute === 'not-found' && (
        <NotFoundPage onBackToHome={() => navigateTo('home')} />
      )}
    </AppShell>
  );
}

export default App;
