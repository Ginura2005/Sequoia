import React, { useState, useEffect } from 'react';
import { Venue, CertificationLevel } from '../models/types';
import { SEED_VENUES, INITIAL_STUDENT_PROFILE } from '../data/seedData';
import {
  fetchAllFeedbacksFromFirestore,
  recordAcousticAudit,
  pushAllMockDataToFirestore,
  SanctuaryFeedback,
  AcousticAuditRecord,
} from '../services/dbService';
import {
  SUPER_ADMIN_EMAIL,
  AdminUser,
  fetchAdminList,
  addAdminEmail,
  removeAdminEmail,
  saveNewVenue,
  fetchAllNetworkVenues,
} from '../services/adminService';
import { auth, googleProvider } from '../services/firebase';
import { signInWithPopup } from 'firebase/auth';
import { sanitizeInput, isValidEmail } from '../utils/security';

interface AdminPortalPageProps {
  onBackToApp: () => void;
  onNavigateToCafe: () => void;
  onVenueAdded?: (venue: Venue) => void;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  onBackToApp,
  onNavigateToCafe,
  onVenueAdded,
}) => {
  // Current admin session
  const [currentAdminEmail, setCurrentAdminEmail] = useState<string>(() => {
    return auth.currentUser?.email || SUPER_ADMIN_EMAIL;
  });
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(true);

  // Admin and Venue lists
  const [venues, setVenues] = useState<Venue[]>(SEED_VENUES);
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [feedbacks, setFeedbacks] = useState<SanctuaryFeedback[]>([]);

  // Add Admin form states
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminActionMsg, setAdminActionMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Add Restaurant / Sanctuary form states
  const [showAddVenueModal, setShowAddVenueModal] = useState(false);
  const [venueName, setVenueName] = useState('');
  const [venueTagline, setVenueTagline] = useState('');
  const [venueDistrict, setVenueDistrict] = useState('Cinnamon Gardens');
  const [venueAddress, setVenueAddress] = useState('');
  const [venueTier, setVenueTier] = useState<CertificationLevel>('PLUS');
  const [walkInRate, setWalkInRate] = useState<number>(380);
  const [passRate, setPassRate] = useState<number>(300);
  const [acousticBaseline, setAcousticBaseline] = useState<number>(36.0);
  const [totalDesks, setTotalDesks] = useState<number>(24);
  const [venueFeedbackMsg, setVenueFeedbackMsg] = useState<string | null>(null);

  // Hardware audit form states
  const [selectedAuditVenue, setSelectedAuditVenue] = useState<Venue>(SEED_VENUES[0]);
  const [auditDbInput, setAuditDbInput] = useState<number>(36.5);
  const [auditorName, setAuditorName] = useState<string>('Auditor Fellow Dr. Senaratne');
  const [auditFeedback, setAuditFeedback] = useState<string | null>(null);

  // Load Initial Data from Firestore
  useEffect(() => {
    fetchAllNetworkVenues().then((vList) => setVenues(vList));
    fetchAdminList().then((aList) => setAdmins(aList));
    fetchAllFeedbacksFromFirestore().then((fbs) => setFeedbacks(fbs));
  }, []);

  // Sync auth state
  useEffect(() => {
    if (auth.currentUser?.email) {
      setCurrentAdminEmail(auth.currentUser.email);
    }
  }, []);

  const handleAdminGoogleLogin = async () => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const email = res.user.email || '';
      setCurrentAdminEmail(email);
      const list = await fetchAdminList();
      const isAllowed =
        email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
        list.some((a) => a.email.toLowerCase() === email.toLowerCase());
      setIsAdminAuthorized(isAllowed);
    } catch (err: any) {
      console.warn('Admin Google login failed:', err);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminActionMsg(null);

    const clean = sanitizeInput(newAdminEmail);
    if (!isValidEmail(clean)) {
      setAdminActionMsg({ type: 'error', text: 'Please provide a valid email address.' });
      return;
    }

    const res = await addAdminEmail(clean, currentAdminEmail);
    if (res.success) {
      setAdminActionMsg({ type: 'success', text: res.message });
      setNewAdminEmail('');
      const updated = await fetchAdminList();
      setAdmins(updated);
    } else {
      setAdminActionMsg({ type: 'error', text: res.message });
    }
    setTimeout(() => setAdminActionMsg(null), 4000);
  };

  const handleRemoveAdmin = async (email: string) => {
    const res = await removeAdminEmail(email);
    if (res.success) {
      setAdminActionMsg({ type: 'success', text: res.message });
      const updated = await fetchAdminList();
      setAdmins(updated);
    } else {
      setAdminActionMsg({ type: 'error', text: res.message });
    }
    setTimeout(() => setAdminActionMsg(null), 4000);
  };

  const handleCreateVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!venueName.trim() || !venueAddress.trim()) return;

    const discountPercent = Math.round(((walkInRate - passRate) / walkInRate) * 100);
    const newId = `venue-${venueName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now().toString().slice(-4)}`;

    const newVenue: Venue = {
      id: newId,
      name: sanitizeInput(venueName),
      tagline: sanitizeInput(venueTagline) || 'Certified quiet study sanctuary prepped for collegiate focus.',
      district: venueDistrict,
      address: sanitizeInput(venueAddress),
      distanceKm: 0.9,
      coordinates: {
        lat: 6.905,
        lng: 79.865,
        mapX: 250,
        mapY: 150,
      },
      certificationLevel: venueTier,
      auditInfo: {
        acousticDb: acousticBaseline,
        acousticLabel: acousticBaseline <= 36 ? 'Monastic silence' : 'Audited quiet',
        lastAuditDate: 'Today (Newly Certified)',
        verifiedFellowsCount: 0,
        verifiedNoisePass: acousticBaseline <= 39,
      },
      pricing: {
        walkInHourlyLkr: walkInRate,
        passHourlyLkr: passRate,
        discountPercent: Math.max(10, discountPercent),
      },
      facilities: [
        'Deep Silence Zone (<35dB)',
        '65W Power at Seat',
        '200 Mbps Fiber',
        'Espresso & Tea Bar',
        'Ergonomic Task Chairs',
      ],
      currentAvailability: {
        openNow: true,
        availableDesks: totalDesks,
        totalDesks,
        closingTime: '23:00',
      },
      images: {
        hero: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80',
        carrel: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
      },
      reviews: [],
    };

    await saveNewVenue(newVenue);
    setVenues((prev) => [...prev, newVenue]);
    onVenueAdded?.(newVenue);
    setVenueFeedbackMsg(`Sanctuary "${newVenue.name}" successfully registered and added to the Sequoia network!`);
    setShowAddVenueModal(false);
    setVenueName('');
    setVenueAddress('');
    setVenueTagline('');
    setTimeout(() => setVenueFeedbackMsg(null), 5000);
  };

  const handleRunAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    const auditRecord: AcousticAuditRecord = {
      venueId: selectedAuditVenue.id,
      venueName: selectedAuditVenue.name,
      acousticDb: auditDbInput,
      auditorName,
      status: auditDbInput <= 39.0 ? 'PASS' : 'FLAGGED',
      certificationTier: selectedAuditVenue.certificationLevel,
    };

    await recordAcousticAudit(auditRecord);

    setVenues((prev) =>
      prev.map((v) =>
        v.id === selectedAuditVenue.id
          ? {
              ...v,
              auditInfo: {
                ...v.auditInfo,
                acousticDb: auditDbInput,
                lastAuditDate: 'Today (Verified HQ)',
                verifiedNoisePass: auditDbInput <= 39.0,
              },
            }
          : v
      )
    );

    setAuditFeedback(`Audit logged for ${selectedAuditVenue.name}: ${auditDbInput} dB (${auditRecord.status})`);
    setTimeout(() => setAuditFeedback(null), 4000);
  };

  const [syncStatus, setSyncStatus] = useState<string | null>(null);

  const handleSyncDatabase = async () => {
    setSyncStatus('Pushing all datasets to Cloud Firestore...');
    const res = await pushAllMockDataToFirestore();
    const freshVenues = await fetchAllNetworkVenues();
    if (freshVenues.length > 0) setVenues(freshVenues);
    setSyncStatus(`Cloud Database Seeded: ${res.venuesCount} venues, ${res.benefitsCount} benefits, ${res.rewardsCount} rewards pushed to Firestore.`);
    setTimeout(() => setSyncStatus(null), 5000);
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f5f2] text-on-surface flex flex-col font-sans selection:bg-primary-fixed selection:text-on-primary-fixed">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/30 px-6 py-3.5 shadow-[0_2px_12px_rgba(52,38,32,0.04)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-surface-container flex items-center justify-center p-1.5 shadow-sm border border-outline-variant/30">
              <img src="/assets/brand/sequoia-leaf.png" alt="Sequoia" className="w-full h-full object-contain" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-tight text-primary">SEQUOIA HQ</span>
                <span className="text-[10px] uppercase font-bold tracking-widest bg-primary-fixed/50 px-2 py-0.5 rounded-full text-primary">
                  Network Central Admin
                </span>
                <span className="text-[10px] font-mono font-semibold bg-secondary-container text-secondary px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  <span>Admin: {currentAdminEmail}</span>
                </span>
              </div>
              <p className="text-[11px] text-on-surface-variant font-medium">
                Super Admin: <strong className="text-primary">{SUPER_ADMIN_EMAIL}</strong> · Full Network Authority
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Sync Cloud Database Button */}
            <button
              type="button"
              onClick={handleSyncDatabase}
              className="px-3.5 py-1.5 rounded-full bg-surface-container text-primary text-xs font-semibold tracking-wide border border-primary/30 hover:bg-primary-fixed/40 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
              title="Push all mock data into Cloud Firestore database"
            >
              <span className="material-symbols-outlined text-[15px]">cloud_upload</span>
              <span>Sync Cloud DB</span>
            </button>

            {/* Add Restaurant CTA Button */}
            <button
              type="button"
              onClick={() => setShowAddVenueModal(true)}
              className="px-3.5 py-1.5 rounded-full bg-secondary text-on-secondary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add_location_alt</span>
              <span>Add Partner Restaurant</span>
            </button>

            {/* Direct Switcher to Cafe Terminal */}
            <button
              type="button"
              onClick={onNavigateToCafe}
              className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold tracking-wide border border-outline-variant/40 hover:bg-surface-container-high active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px] text-secondary">storefront</span>
              <span>Open Café Terminal</span>
            </button>

            {/* Switch to Student Mobile App */}
            <button
              type="button"
              onClick={onBackToApp}
              className="px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold tracking-wide shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">smartphone</span>
              <span>Student App View</span>
            </button>
          </div>
        </div>
        {syncStatus && (
          <div className="mt-2 py-1.5 px-4 rounded-xl bg-primary-fixed/30 border border-primary/20 text-xs font-medium text-primary text-center animate-fade-in">
            {syncStatus}
          </div>
        )}
      </header>

      {/* Main Admin Workspace */}
      <main className="max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col gap-6">
        {/* Banner Alert for Feedback */}
        {venueFeedbackMsg && (
          <div className="p-4 rounded-2xl bg-secondary-container text-secondary text-xs font-semibold border border-secondary/30 flex items-center gap-2 animate-fade-in">
            <span className="material-symbols-outlined text-[20px]">verified</span>
            <span>{venueFeedbackMsg}</span>
          </div>
        )}

        {/* Network Overview KPI Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <span className="text-outline text-xs font-semibold uppercase tracking-wider">
              Registered Student Fellows
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-on-surface">1,482</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Undergraduates &amp; Legal Fellows
              </span>
            </div>
            <span className="text-[10px] text-secondary font-semibold bg-secondary-container px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              +184 new this week
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <span className="text-outline text-xs font-semibold uppercase tracking-wider">
              Network Sanctuaries &amp; Cafes
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-primary">{venues.length} Active Venues</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Across Colombo, Reid Ave &amp; Nugegoda
              </span>
            </div>
            <span className="text-[10px] text-primary font-semibold bg-primary-fixed/40 px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              Hardware Certified
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <span className="text-outline text-xs font-semibold uppercase tracking-wider">
              Authorized Network Admins
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-secondary">{admins.length} Admins</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium truncate">
                Super: {SUPER_ADMIN_EMAIL}
              </span>
            </div>
            <span className="text-[10px] text-secondary font-semibold bg-secondary-container px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              Full Delegation Enabled
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <span className="text-outline text-xs font-semibold uppercase tracking-wider">
              Network Gross Volume (GMV)
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-on-surface">LKR 3,842,000</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Pass memberships &amp; hourly bookings
              </span>
            </div>
            <span className="text-[10px] text-outline font-medium mt-3 block">
              Disbursed to partner venues
            </span>
          </div>
        </section>

        {/* Section: Manage Administrators (buddilaginura@gmail.com permission engine) */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">admin_panel_settings</span>
                <h2 className="font-serif text-xl font-bold text-on-surface">
                  Administrator Access &amp; Delegation Control
                </h2>
              </div>
              <p className="text-xs text-on-surface-variant">
                Super Admin <strong className="text-primary">{SUPER_ADMIN_EMAIL}</strong> can delegate administrative privileges to team members
              </p>
            </div>
            <span className="text-[10px] uppercase font-mono font-bold px-3 py-1 rounded-full bg-surface-container text-on-surface border border-outline-variant/40">
              RBAC · Level 1 Superuser
            </span>
          </div>

          {/* Action Message Alert */}
          {adminActionMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                adminActionMsg.type === 'success'
                  ? 'bg-secondary-container text-secondary border border-secondary/20'
                  : 'bg-error-container text-on-error-container border border-error/20'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {adminActionMsg.type === 'success' ? 'check_circle' : 'error'}
              </span>
              <span>{adminActionMsg.text}</span>
            </div>
          )}

          {/* Form to Grant New Admin Access */}
          <form onSubmit={handleAddAdmin} className="p-4 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-2">
            <span className="text-xs font-bold text-on-surface block">
              Grant New Administrator Privileges
            </span>
            <div className="flex gap-2">
              <input
                type="email"
                required
                placeholder="colleague@domain.com or student.admin@cmb.ac.lk"
                value={newAdminEmail}
                onChange={(e) => setNewAdminEmail(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">person_add</span>
                <span>Grant Admin Access</span>
              </button>
            </div>
          </form>

          {/* Active Admins List */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-high/60 text-on-surface-variant uppercase text-[10px] tracking-wider border-b border-outline-variant/30">
                <tr>
                  <th className="py-2.5 px-3">Administrator Email</th>
                  <th className="py-2.5 px-3">Role / Authority</th>
                  <th className="py-2.5 px-3">Granted By</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {admins.map((adm) => {
                  const isSuper = adm.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
                  return (
                    <tr key={adm.email} className="hover:bg-surface-container-high/30 transition-colors">
                      <td className="py-2.5 px-3 font-mono font-medium">
                        <span className="text-on-surface font-semibold">{adm.email}</span>
                        {isSuper && (
                          <span className="ml-2 text-[10px] bg-primary text-white px-2 py-0.5 rounded-full font-bold">
                            PRIMARY OWNER
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="text-[10px] uppercase font-bold text-secondary">
                          {adm.role === 'superadmin' ? 'Super Administrator' : 'Network Administrator'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-on-surface-variant">{adm.addedBy || 'System Setup'}</td>
                      <td className="py-2.5 px-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-secondary bg-secondary-container px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                          <span>ACTIVE</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {!isSuper && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAdmin(adm.email)}
                            className="px-2.5 py-1 rounded-lg bg-error-container text-on-error-container text-[11px] font-semibold hover:bg-error hover:text-white transition-colors cursor-pointer"
                          >
                            Revoke
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Section 2: Venue Certification & Hardware Audits */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-on-surface">
                Sanctuary &amp; Restaurant Partner Registry ({venues.length} locations)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Audited against The Sequoia Standard V2.4 (<span className="font-semibold text-secondary">&lt;38 dB baseline</span>)
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddVenueModal(true)}
              className="px-3.5 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]">add</span>
              <span>Register New Restaurant</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-high/60 text-on-surface-variant uppercase text-[10px] tracking-wider border-b border-outline-variant/30">
                <tr>
                  <th className="py-2.5 px-3">Sanctuary Name</th>
                  <th className="py-2.5 px-3">District</th>
                  <th className="py-2.5 px-3">Tier</th>
                  <th className="py-2.5 px-3">Acoustic Baseline</th>
                  <th className="py-2.5 px-3">Last Hardware Audit</th>
                  <th className="py-2.5 px-3">Pass / Walk-In Rate</th>
                  <th className="py-2.5 px-3">Total Desks</th>
                  <th className="py-2.5 px-3">Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20">
                {venues.map((v) => (
                  <tr key={v.id} className="hover:bg-surface-container-high/30 transition-colors">
                    <td className="py-3 px-3 font-medium">
                      <span className="font-serif font-bold text-sm block">{v.name}</span>
                      <span className="text-[11px] text-outline truncate block max-w-xs">{v.address}</span>
                    </td>
                    <td className="py-3 px-3 font-medium">{v.district}</td>
                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        v.certificationLevel === 'HUB'
                          ? 'bg-primary text-white'
                          : v.certificationLevel === 'PLUS'
                          ? 'bg-secondary text-white'
                          : 'bg-surface-container-highest text-on-surface'
                      }`}>
                        Sequoia {v.certificationLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-on-surface">
                      {v.auditInfo.acousticDb} dB
                    </td>
                    <td className="py-3 px-3 text-on-surface-variant">{v.auditInfo.lastAuditDate}</td>
                    <td className="py-3 px-3 font-serif font-semibold">
                      LKR {v.pricing.passHourlyLkr} <span className="text-outline text-[10px]">/ LKR {v.pricing.walkInHourlyLkr}</span>
                    </td>
                    <td className="py-3 px-3 font-medium">{v.currentAvailability.totalDesks} carrels</td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        v.auditInfo.verifiedNoisePass
                          ? 'bg-secondary-container text-secondary'
                          : 'bg-error-container text-error'
                      }`}>
                        <span>{v.auditInfo.verifiedNoisePass ? 'PASS' : 'FLAGGED'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Quick Hardware Acoustic Audit Entry Form */}
          <div className="p-4 rounded-2xl bg-surface-container border border-outline-variant/30 space-y-3 mt-4">
            <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider">
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>Execute Hardware Acoustic Meter Audit (Firestore Log)</span>
            </div>

            {auditFeedback && (
              <div className="p-2.5 rounded-xl bg-secondary-container text-secondary text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[16px]">check_circle</span>
                <span>{auditFeedback}</span>
              </div>
            )}

            <form onSubmit={handleRunAudit} className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">Target Sanctuary</label>
                <select
                  value={selectedAuditVenue.id}
                  onChange={(e) => {
                    const found = venues.find((x) => x.id === e.target.value);
                    if (found) setSelectedAuditVenue(found);
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs font-medium text-on-surface border border-outline-variant/40 cursor-pointer"
                >
                  {venues.map((v) => (
                    <option key={v.id} value={v.id}>{v.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">Audited dB-A Level</label>
                <input
                  type="number"
                  step="0.1"
                  min="20"
                  max="70"
                  value={auditDbInput}
                  onChange={(e) => setAuditDbInput(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold text-on-surface border border-outline-variant/40"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">Lead Acoustic Auditor</label>
                <input
                  type="text"
                  value={auditorName}
                  onChange={(e) => setAuditorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full py-2 px-4 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  Publish Audit to Network
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Section 3: Student Peer Reviews & Acoustic Audits Stream */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-on-surface">
                Student Peer Audits &amp; Field Observations ({feedbacks.length} reviews)
              </h2>
              <p className="text-xs text-on-surface-variant">
                Live feedback stream submitted by student fellows from the field
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-wider text-outline font-semibold">
              Source: Firestore `feedbacks`
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feedbacks.map((fb, idx) => (
              <div key={fb.id || idx} className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 shadow-sm space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-on-surface">{fb.venueName}</h4>
                    <p className="text-[11px] text-on-surface-variant font-medium">Audited by {fb.studentName}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-primary-fixed/40 px-2 py-0.5 rounded-full text-xs font-bold text-primary">
                    <span>★ {fb.acousticQuietRating}.0</span>
                    <span className="text-[9px] uppercase font-medium">Quiet</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 py-1 text-center bg-surface-container-low/60 rounded-xl p-1.5 text-[10px]">
                  <div>
                    <span className="text-outline block">Wi-Fi</span>
                    <strong className="text-on-surface">{fb.wifiSpeedRating} / 5</strong>
                  </div>
                  <div>
                    <span className="text-outline block">Seating</span>
                    <strong className="text-on-surface">{fb.seatingComfortRating} / 5</strong>
                  </div>
                  <div>
                    <span className="text-outline block">Hospitality</span>
                    <strong className="text-on-surface">{fb.hospitalityRating} / 5</strong>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant italic leading-relaxed">
                  "{fb.comments}"
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Modal: Add Partner Restaurant / Cafe Sanctuary */}
      {showAddVenueModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-surface-container p-6 shadow-2xl border border-outline-variant/30 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-primary">
                  The Sequoia Standard Expansion
                </span>
                <h3 className="font-serif text-2xl font-bold text-on-surface mt-0.5">
                  Register Partner Restaurant / Café
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Add an accredited study space to the live Sequoia network.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddVenueModal(false)}
                className="w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-outline cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateVenue} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Restaurant / Cafe Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Barefoot Garden Cafe & Roastery"
                    value={venueName}
                    onChange={(e) => setVenueName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Colombo District *
                  </label>
                  <select
                    value={venueDistrict}
                    onChange={(e) => setVenueDistrict(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 cursor-pointer"
                  >
                    <option value="Cinnamon Gardens">Colombo 07 · Cinnamon Gardens</option>
                    <option value="Reid Avenue">Colombo 04 · Reid Avenue</option>
                    <option value="Kollupitiya">Colombo 03 · Kollupitiya</option>
                    <option value="Nugegoda">Nugegoda University Corridor</option>
                    <option value="Rajagiriya">Rajagiriya Student Hub</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                  Physical Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 704 Galle Road, Colombo 03"
                  value={venueAddress}
                  onChange={(e) => setVenueAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                  Tagline / Architectural Character
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shaded courtyard carrels bathed in natural light with espresso bar."
                  value={venueTagline}
                  onChange={(e) => setVenueTagline(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Certification Tier
                  </label>
                  <select
                    value={venueTier}
                    onChange={(e) => setVenueTier(e.target.value as CertificationLevel)}
                    className="w-full px-2.5 py-2 rounded-xl bg-surface-container-lowest text-xs font-semibold text-on-surface border border-outline-variant/40 cursor-pointer"
                  >
                    <option value="VERIFIED">VERIFIED</option>
                    <option value="PLUS">PLUS</option>
                    <option value="HUB">HUB</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Walk-In Rate (LKR/h)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="10"
                    value={walkInRate}
                    onChange={(e) => setWalkInRate(parseInt(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold text-on-surface border border-outline-variant/40"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Pass Member (LKR/h)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="10"
                    value={passRate}
                    onChange={(e) => setPassRate(parseInt(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold text-primary border border-outline-variant/40"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                    Acoustic Baseline (dB)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="25"
                    max="50"
                    value={acousticBaseline}
                    onChange={(e) => setAcousticBaseline(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold text-secondary border border-outline-variant/40"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-semibold text-outline block mb-1">
                  Study Carrels Capacity (Total Desks)
                </label>
                <input
                  type="number"
                  min="4"
                  max="100"
                  value={totalDesks}
                  onChange={(e) => setTotalDesks(parseInt(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs font-mono font-bold text-on-surface border border-outline-variant/40"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddVenueModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-surface-container-low text-xs font-semibold text-on-surface border border-outline-variant/40 hover:bg-surface-container-high cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
                >
                  Confirm &amp; Register Sanctuary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
