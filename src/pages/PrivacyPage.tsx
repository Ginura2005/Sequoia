import React from 'react';

interface PrivacyPageProps {
  onBack: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-24 space-y-5">
      {/* Editorial Header */}
      <div className="text-center pt-2">
        <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
          Legal &amp; Trust Charter
        </span>
        <h1 className="font-serif text-3xl font-semibold text-on-surface tracking-tight mt-0.5">
          Privacy Policy
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto mt-1 leading-relaxed">
          The Sequoia Student Data Charter · Built to protect academic autonomy.
        </p>
      </div>

      {/* Main Charter Card */}
      <div className="rounded-2xl bg-surface-container p-5 shadow-[0px_8px_24px_-4px_rgba(52,38,32,0.08),inset_0px_1.5px_0px_rgba(255,255,255,0.7)] border border-outline-variant/30 space-y-5 text-left">
        {/* Section 1 */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">verified_user</span>
            <span>1. Zero Student Data Monetization</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Sequoia never sells, rents, or licenses student profiles, study hours, or academic histories to third-party ad networks or brokers. All data is exclusively utilized to maintain sanctuary quiet standards and calculate collegiate fellowship savings.
          </p>
        </div>

        {/* Section 2 */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">hearing</span>
            <span>2. Ambient Acoustic Decibel Telemetry</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Acoustic monitors in verified carrels measure purely instantaneous Sound Pressure Level (SPL in dB-A). Audio streams are processed ephemerally on-edge and never recorded, saved, transcribed, or transmitted over the network.
          </p>
        </div>

        {/* Section 3 */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">pin_drop</span>
            <span>3. Non-Continuous Ephemeral Location</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Location access is requested only to compute walking distances along Colombo corridors (e.g., Cinnamon Gardens, Reid Avenue, Nugegoda). Background continuous GPS tracking is disabled by protocol design.
          </p>
        </div>

        {/* Section 4 */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">school</span>
            <span>4. Academic Verification &amp; Retention</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            University affiliations (@cmb.ac.lk, @sjp.ac.lk, etc.) are validated to unlock subsidized pricing. Identity tokens are cryptographically hashed and stored in Google Firebase under enterprise security safeguards.
          </p>
        </div>

        {/* Section 5 */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider">
            <span className="material-symbols-outlined text-[16px]">gavel</span>
            <span>5. Regulatory Compliance</span>
          </div>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            We adhere to the Sri Lanka Personal Data Protection Act (PDPA No. 9 of 2022), FERPA student confidentiality protocols, and GDPR data minimisation standards.
          </p>
        </div>
      </div>

      {/* Back CTA */}
      <button
        type="button"
        onClick={onBack}
        className="w-full py-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-on-surface text-xs font-semibold shadow-sm border border-outline-variant/40 active:scale-[0.98] transition-all cursor-pointer"
      >
        ← Return to Fellowship
      </button>
    </div>
  );
};
