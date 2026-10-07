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
import { Booking, StudentProfile } from './models/types';

// Pages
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

type ViewRoute =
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
  | 'profile';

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

  const [selectedVenueId, setSelectedVenueId] = useState<string>('venue-focus-room');
  const [selectedBenefitId, setSelectedBenefitId] = useState<string>('perk-brew-daily');
  const [spacesQuery, setSpacesQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem('sequoia_student', JSON.stringify(student));
  }, [student]);

  useEffect(() => {
    localStorage.setItem('sequoia_active_booking', JSON.stringify(activeBooking));
  }, [activeBooking]);

  // Sync with browser URL hash
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (hash && ['home', 'spaces', 'pass', 'profile', 'check-in', 'benefits', 'rewards', 'savings'].includes(hash)) {
        setCurrentRoute(hash as ViewRoute);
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
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Determine which root tab is visually active
  const activeRootTab: RootTab = (() => {
    if (currentRoute === 'spaces' || currentRoute === 'space-detail' || currentRoute === 'booking') return 'spaces';
    if (currentRoute === 'pass' || currentRoute === 'benefits' || currentRoute === 'benefit-detail' || currentRoute === 'rewards') return 'pass';
    if (currentRoute === 'profile' || currentRoute === 'savings') return 'profile';
    return 'home';
  })();

  const currentVenue = SEED_VENUES.find((v) => v.id === selectedVenueId) || SEED_VENUES[0];
  const currentBenefit = SEED_BENEFITS.find((b) => b.id === selectedBenefitId) || SEED_BENEFITS[0];

  // Booking confirmed handler
  const handleBookingConfirmed = (newBooking: Booking) => {
    setActiveBooking(newBooking);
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
  };

  // Check if current screen is a subpage that should show a back button
  const isSubPage = [
    'space-detail',
    'booking',
    'booking-confirmation',
    'check-in',
    'benefit-detail',
    'savings',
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
      hideNav={currentRoute === 'check-in'}
    >
      {/* Global Notification Toast */}
      {toastMessage && (
        <div className="fixed top-18 inset-x-4 z-50 max-w-sm mx-auto p-3 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-between shadow-xl border border-secondary/30 animate-fade-in">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="material-symbols-outlined text-secondary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              verified
            </span>
            <span>{toastMessage}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-on-secondary-container/70 hover:text-on-secondary-container p-1"
          >
            ✕
          </button>
        </div>
      )}

      {/* Route Views */}
      {currentRoute === 'home' && (
        <HomePage
          student={student}
          featuredVenue={SEED_VENUES[1]} // The Reading Library & Roastery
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
          venues={SEED_VENUES}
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
          onDirections={() => showGlobalToast(`Directions opened for ${currentVenue.address}`)}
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
          benefits={SEED_BENEFITS}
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
          rewards={SEED_REWARDS}
          waysToEarn={SEED_WAYS_TO_EARN}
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
          onNavigateToPass={() => navigateTo('pass')}
          onNavigateToBenefits={() => navigateTo('benefits')}
          onNavigateToSavings={() => navigateTo('savings')}
          onNavigateToRewards={() => navigateTo('rewards')}
          onViewBooking={(_bookingId) => navigateTo('booking-confirmation')}
        />
      )}
    </AppShell>
  );
}
export default App;
