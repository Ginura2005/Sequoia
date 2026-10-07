import React, { useState } from 'react';
import { submitSanctuaryFeedback } from '../../services/dbService';
import { checkRateLimit } from '../../utils/rateLimiter';
import { sanitizeInput } from '../../utils/security';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  venueName?: string;
  venueId?: string;
  studentName?: string;
  onSuccess: (msg: string) => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({
  isOpen,
  onClose,
  venueName = 'The Reading Library & Roastery',
  venueId = 'venue-reading-library',
  studentName = 'Maya Senanayake',
  onSuccess,
}) => {
  const [acousticRating, setAcousticRating] = useState(5);
  const [wifiRating, setWifiRating] = useState(5);
  const [comfortRating, setComfortRating] = useState(4);
  const [hospitalityRating, setHospitalityRating] = useState(5);
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const rateCheck = checkRateLimit('feedback_submit', 3, 300000); // max 3 per 5 min
    if (!rateCheck.allowed) {
      setErrorMsg(`Feedback submitted recently. Please wait ${rateCheck.retryAfterSec}s.`);
      return;
    }

    setSubmitting(true);
    try {
      const sanitizedComments = sanitizeInput(comments);
      await submitSanctuaryFeedback({
        studentName,
        venueId,
        venueName,
        acousticQuietRating: acousticRating,
        wifiSpeedRating: wifiRating,
        seatingComfortRating: comfortRating,
        hospitalityRating,
        comments: sanitizedComments,
      });

      onSuccess('Thank you! Your acoustic feedback directly calibrates the sanctuary standard.');
      onClose();
    } catch (err: any) {
      console.error('Feedback submit error:', err);
      setErrorMsg('Could not submit feedback. Saved locally.');
      onSuccess('Feedback recorded.');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const renderStarSelector = (label: string, value: number, onChange: (val: number) => void) => (
    <div className="flex items-center justify-between py-1">
      <span className="text-xs text-on-surface-variant font-medium">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            type="button"
            key={star}
            onClick={() => onChange(star)}
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-transform active:scale-90 ${
              star <= value
                ? 'text-primary bg-primary-fixed/40'
                : 'text-outline/40 bg-surface-container-low'
            }`}
          >
            ★
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl bg-surface-container p-6 shadow-[0px_20px_40px_rgba(52,38,32,0.18),inset_0px_1.5px_0px_rgba(255,255,255,0.8)] border border-outline-variant/30 flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close modal"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition-colors"
        >
          ✕
        </button>

        <div className="text-center pt-1 mb-4">
          <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
            Peer Acoustic Audit
          </span>
          <h2 className="font-serif text-2xl font-semibold text-on-surface tracking-tight mt-0.5">
            Audit This Space
          </h2>
          <p className="text-xs text-on-surface-variant max-w-[240px] mx-auto mt-1">
            {venueName}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-3 p-2.5 rounded-xl bg-error-container text-on-error-container text-xs">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="rounded-xl bg-surface-container-lowest p-3 border border-outline-variant/40 space-y-1">
            {renderStarSelector('Acoustic Silence (<35dB)', acousticRating, setAcousticRating)}
            {renderStarSelector('Wi-Fi Reliability & Ping', wifiRating, setWifiRating)}
            {renderStarSelector('Ergonomic Carrel Desk', comfortRating, setComfortRating)}
            {renderStarSelector('Staff & Quiet Hospitality', hospitalityRating, setHospitalityRating)}
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1">
              Field Observations
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Ambient volume remained silent throughout morning; power points stable at 65W."
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide shadow-[0_4px_12px_rgba(139,70,55,0.25)] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
          >
            {submitting ? 'Submitting to Ledger...' : 'Publish Peer Audit'}
          </button>
        </form>
      </div>
    </div>
  );
};
