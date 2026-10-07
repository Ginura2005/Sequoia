import React, { useState, useEffect } from 'react';
import { Venue, CertificationLevel } from '../models/types';
import { SEED_VENUES, INITIAL_STUDENT_PROFILE } from '../data/seedData';
import {
  fetchAllFeedbacksFromFirestore,
  recordAcousticAudit,
  fetchAllBookingsFromFirestore,
  SanctuaryFeedback,
  AcousticAuditRecord
} from '../services/dbService';
import { Booking } from '../models/types';

interface AdminPortalPageProps {
  onBackToApp: () => void;
  onNavigateToCafe: () => void;
}

export const AdminPortalPage: React.FC<AdminPortalPageProps> = ({
  onBackToApp,
  onNavigateToCafe,
}) => {
  const [venues, setVenues] = useState<Venue[]>(SEED_VENUES);
  const [feedbacks, setFeedbacks] = useState<SanctuaryFeedback[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedAuditVenue, setSelectedAuditVenue] = useState<Venue>(SEED_VENUES[0]);
  const [auditDbInput, setAuditDbInput] = useState<number>(36.5);
  const [auditorName, setAuditorName] = useState<string>('Auditor Fellow Dr. Senaratne');
  const [auditFeedback, setAuditFeedback] = useState<string | null>(null);

  // Load Feedbacks and Bookings from Firestore
  useEffect(() => {
    fetchAllFeedbacksFromFirestore().then((fbs) => setFeedbacks(fbs));
    fetchAllBookingsFromFirestore().then((bks) => setBookings(bks));
  }, []);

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

    // Update venue state locally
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

  const handleTierChange = (venueId: string, newTier: CertificationLevel) => {
    setVenues((prev) =>
      prev.map((v) => (v.id === venueId ? { ...v, certificationLevel: newTier } : v))
    );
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
              </div>
              <p className="text-[11px] text-on-surface-variant font-medium">
                Sanctuary Certification, Acoustic Governance &amp; Student Registry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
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
      </header>

      {/* Main Admin Workspace */}
      <main className="max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col gap-6">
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
              Audited Sanctuaries
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-primary">{venues.length} Spaces</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                Across Colombo, Reid Ave &amp; Nugegoda
              </span>
            </div>
            <span className="text-[10px] text-primary font-semibold bg-primary-fixed/40 px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              100% Hardware Certified
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 shadow-sm flex flex-col justify-between">
            <span className="text-outline text-xs font-semibold uppercase tracking-wider">
              Hours of Focus Logged
            </span>
            <div className="mt-2">
              <span className="font-serif text-3xl font-bold text-secondary">12,840h</span>
              <span className="text-xs text-on-surface-variant block mt-0.5 font-medium">
                This academic term
              </span>
            </div>
            <span className="text-[10px] text-secondary font-semibold bg-secondary-container px-2 py-0.5 rounded-full inline-block w-fit mt-3">
              Zero distraction metric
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
              Disbursed to partner roasteries
            </span>
          </div>
        </section>

        {/* Section 1: Venue Certification & Hardware Audits */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-on-surface">
                Sanctuary Certification &amp; Acoustic Standards Registry
              </h2>
              <p className="text-xs text-on-surface-variant">
                Manage partner certification tiers and record hardware acoustic audit logs into Firestore
              </p>
            </div>
            <span className="text-[10px] uppercase tracking-wider bg-surface-container px-2.5 py-1 rounded-full font-semibold text-outline">
              The Sequoia Standard V2.4
            </span>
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
                  <th className="py-2.5 px-3">Compliance</th>
                  <th className="py-2.5 px-3">Manage Tier</th>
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
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        v.auditInfo.verifiedNoisePass
                          ? 'bg-secondary-container text-secondary'
                          : 'bg-error-container text-error'
                      }`}>
                        <span>{v.auditInfo.verifiedNoisePass ? 'PASS' : 'FLAGGED'}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={v.certificationLevel}
                        onChange={(e) => handleTierChange(v.id, e.target.value as CertificationLevel)}
                        className="bg-surface-container-lowest px-2 py-1 rounded-lg text-xs font-semibold border border-outline-variant/40 cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary"
                      >
                        <option value="VERIFIED">VERIFIED</option>
                        <option value="PLUS">PLUS</option>
                        <option value="HUB">HUB</option>
                      </select>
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

        {/* Section 2: Student Peer Reviews & Acoustic Audits Stream */}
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

        {/* Section 3: Student Fellows Registry */}
        <section className="bg-surface-container-low p-5 rounded-3xl border border-outline-variant/30 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-xl font-bold text-on-surface">
                Student Scholars &amp; Fellowship Directory
              </h2>
              <p className="text-xs text-on-surface-variant">
                Verified student identities and academic focus points ledger
              </p>
            </div>
            <span className="text-xs font-semibold text-secondary bg-secondary-container px-3 py-1 rounded-full">
              University Domain Verified
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-surface-container-lowest border border-outline-variant/30 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center font-serif text-lg font-bold text-primary border border-outline-variant/30">
                M
              </div>
              <div>
                <h4 className="font-serif text-base font-bold text-on-surface">{INITIAL_STUDENT_PROFILE.name}</h4>
                <p className="text-xs text-on-surface-variant">
                  {INITIAL_STUDENT_PROFILE.university} · Member ID: <strong className="font-mono">{INITIAL_STUDENT_PROFILE.memberId}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-right">
              <div>
                <span className="text-outline text-[10px] uppercase block">Monthly Focus</span>
                <span className="font-serif font-bold text-base text-primary">{INITIAL_STUDENT_PROFILE.stats.monthlyHoursFocused}h</span>
              </div>
              <div>
                <span className="text-outline text-[10px] uppercase block">Points Ledger</span>
                <span className="font-serif font-bold text-base text-secondary">{INITIAL_STUDENT_PROFILE.stats.totalPoints} pts</span>
              </div>
              <span className="px-3 py-1 rounded-full bg-secondary-container text-secondary text-[11px] font-bold uppercase">
                {INITIAL_STUDENT_PROFILE.tier} ACTIVE
              </span>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
