import React, { useState, useEffect } from 'react';
import { Booking, StudentProfile } from '../models/types';
import { ambientSound } from '../utils/audioMask';
import { haptics } from '../utils/haptics';
import { acousticMeter, AcousticReading } from '../utils/acousticMeter';
import { QrScannerModal } from '../components/common/QrScannerModal';

interface CheckInPageProps {
  booking: Booking;
  student?: StudentProfile;
  onEndSession: (minutesFocused: number, pointsEarned: number) => void;
  onOrderPerk: () => void;
}

export const CheckInPage: React.FC<CheckInPageProps> = ({
  booking,
  student,
  onEndSession,
  onOrderPerk,
}) => {
  // Start with 6138 seconds (~01:42:18)
  const [seconds, setSeconds] = useState(6138);
  const [beaconTapped, setBeaconTapped] = useState(false);
  const [beaconFeedback, setBeaconFeedback] = useState<string | null>(null);
  const [sessionActive, setSessionActive] = useState(true);
  const [showEndModal, setShowEndModal] = useState(false);
  const [showQrScanner, setShowQrScanner] = useState(false);

  // Acoustic Decibel Telemetry (Live mic or calibrated baseline)
  const [useLiveMic, setUseLiveMic] = useState(() => Boolean(student?.settings?.liveMicMeter));
  const [acousticReading, setAcousticReading] = useState<AcousticReading>({
    db: 35.4,
    isLiveMic: false,
    statusText: 'Quiet Archival',
  });

  // Ambient sound masking state
  const [soundMode, setSoundMode] = useState<'off' | 'library' | 'rain'>('off');
  const [soundVolume, setSoundVolume] = useState(() => {
    const saved = localStorage.getItem('sequoia_sound_volume');
    return saved ? parseFloat(saved) : 0.15;
  });

  useEffect(() => {
    if (student?.settings?.ambientAutoPlay) {
      ambientSound.play('library', soundVolume);
      setSoundMode('library');
    }
  }, []);

  // Focus timer interval
  useEffect(() => {
    if (!sessionActive) return;
    const interval = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [sessionActive]);

  // Decibel telemetry listener setup
  useEffect(() => {
    if (useLiveMic) {
      acousticMeter.startLiveMicrophone((reading) => {
        setAcousticReading(reading);
      });
    } else {
      acousticMeter.startSimulatedTelemetry((reading) => {
        setAcousticReading(reading);
      });
    }

    return () => {
      acousticMeter.stop();
    };
  }, [useLiveMic]);

  // Clean up sound and mic on unmount
  useEffect(() => {
    return () => {
      ambientSound.stop();
      acousticMeter.stop();
    };
  }, []);

  const formatTime = (totalSecs: number) => {
    const hrs = Math.floor(totalSecs / 3600)
      .toString()
      .padStart(2, '0');
    const mins = Math.floor((totalSecs % 3600) / 60)
      .toString()
      .padStart(2, '0');
    const secs = (totalSecs % 60).toString().padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const handleBeaconClick = async () => {
    setBeaconTapped(true);
    const result = await haptics.scanNfcBeacon('SEQ-14');
    setBeaconFeedback(
      result.isRealNfc
        ? `NFC tag registered! Beacon #${result.serial}`
        : 'Carrel beacon calibrated · 528Hz Solfeggio focus resonance synchronized'
    );
    setTimeout(() => setBeaconTapped(false), 500);
    setTimeout(() => setBeaconFeedback(null), 3800);
  };

  const handleQrScanned = async (code: string) => {
    setBeaconTapped(true);
    await haptics.scanNfcBeacon(booking.carrelNumber || 'Carrel 14');
    setBeaconFeedback(
      `QR verified! Carrel sticker #${code} registered · 528Hz Solfeggio focus resonance calibrated`
    );
    setTimeout(() => setBeaconTapped(false), 500);
    setTimeout(() => setBeaconFeedback(null), 4000);
  };

  const toggleLiveMic = async () => {
    setUseLiveMic(!useLiveMic);
  };

  const handleSoundToggle = (mode: 'library' | 'rain') => {
    if (soundMode === mode) {
      ambientSound.stop();
      setSoundMode('off');
    } else {
      ambientSound.play(mode, soundVolume);
      setSoundMode(mode);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    setSoundVolume(vol);
    ambientSound.setVolume(vol);
    localStorage.setItem('sequoia_sound_volume', vol.toString());
  };

  const handleEndClick = () => {
    setShowEndModal(true);
  };

  const handleConfirmEnd = () => {
    ambientSound.stop();
    setSessionActive(false);
    setShowEndModal(false);
    const minutes = Math.floor(seconds / 60);
    const points = 10;
    onEndSession(minutes, points);
  };

  return (
    <div className="flex flex-col w-full px-4 pt-2 pb-16 space-y-4">
      {/* Venue Location Badge */}
      <div className="flex items-center justify-center pt-2">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container-low shadow-sm border border-outline-variant/30">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
            {booking.venueName} · {booking.carrelNumber}
          </span>
        </div>
      </div>

      {/* Editorial Quiet Header */}
      <div className="text-center px-2">
        <h1 className="font-serif text-3xl italic text-on-surface tracking-tight mb-1">
          You're here.
        </h1>
        <p className="text-xs text-on-surface-variant max-w-[280px] mx-auto leading-relaxed">
          Hold device near desk beacon or scan carrel QR to calibrate your focus space.
        </p>
      </div>

      {/* Central Tactile Debossed Beacon Disc */}
      <div className="flex justify-center items-center my-2 relative">
        {/* Ambient Rhythmic Pulse Waves */}
        <div
          className="absolute w-56 h-56 rounded-full bg-surface-container-highest/40 animate-ping pointer-events-none opacity-20"
          style={{ animationDuration: '4s' }}
        />
        <div className="absolute w-48 h-48 rounded-full bg-surface-container-low/70 pointer-events-none" />

        {/* Debossed Touchpoint Pedestal */}
        <button
          type="button"
          onClick={handleBeaconClick}
          aria-label="NFC Desk Beacon Touchpoint"
          className={`relative w-36 h-36 rounded-full bg-surface-container-low flex flex-col items-center justify-center shadow-[inset_0_4px_10px_rgba(52,38,32,0.12),inset_0_1px_2px_rgba(52,38,32,0.08),0_1px_0_rgba(255,255,255,0.8)] border border-surface-container-highest/60 transition-transform duration-200 active:scale-95 focus:outline-none cursor-pointer ${
            beaconTapped ? 'scale-95' : ''
          }`}
        >
          {/* Inner Inset Cavity */}
          <div className="absolute inset-2 rounded-full shadow-[inset_0_2px_6px_rgba(52,38,32,0.08)] pointer-events-none" />

          {/* Leaf Emblem */}
          <div className="w-10 h-10 flex items-center justify-center mb-1 drop-shadow-sm">
            <img
              src="/assets/brand/sequoia-leaf.png"
              alt="Sequoia Leaf"
              className="w-full h-full object-contain"
            />
          </div>

          {/* Contactless symbol & status micro-label */}
          <div className="flex items-center gap-1 text-on-surface-variant">
            <span className="material-symbols-outlined text-[15px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              contactless
            </span>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-outline">
              Calibrated
            </span>
          </div>
        </button>
      </div>

      {/* Dual Calibration Controls (NFC Beacon + QR Camera Scanner) */}
      <div className="flex items-center justify-center gap-2.5 my-1">
        <button
          type="button"
          onClick={handleBeaconClick}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface text-xs font-semibold shadow-sm border border-outline-variant/40 hover:bg-white active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px] text-primary">contactless</span>
          <span>NFC Beacon Tap</span>
        </button>

        <button
          type="button"
          onClick={() => setShowQrScanner(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold shadow-sm hover:opacity-95 active:scale-95 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-[15px]">qr_code_scanner</span>
          <span>Scan Carrel QR</span>
        </button>
      </div>

      {/* Beacon Haptic & Calibration Toast Feedback */}
      {beaconFeedback && (
        <div className="mx-auto max-w-xs p-2.5 rounded-xl bg-secondary-container text-on-secondary-container text-xs font-semibold text-center shadow-md animate-fade-in border border-secondary/30">
          {beaconFeedback}
        </div>
      )}

      {/* Status Pill Strip */}
      <div className="flex justify-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-surface-container text-on-surface shadow-[0_4px_16px_rgba(52,38,32,0.06),inset_0_1.5px_0_rgba(255,255,255,0.7)] border border-surface-container-highest">
          <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          <span className="text-xs font-semibold text-on-surface">Desk checked in</span>
          <span className="text-outline-variant font-light">·</span>
          <span className="text-xs font-medium text-secondary">
            {sessionActive ? 'Focus session active' : 'Session paused'}
          </span>
        </div>
      </div>

      {/* Focus Timer & Live Acoustic Decibel Module */}
      <div className="w-full max-w-sm mx-auto bg-surface-container-low rounded-2xl p-5 text-center shadow-[0_8px_24px_-4px_rgba(52,38,32,0.06),0_2px_6px_-1px_rgba(52,38,32,0.03),inset_0_1.5px_0_rgba(255,255,255,0.65)] border border-outline-variant/30 space-y-2">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-widest text-outline font-semibold px-2">
          <span>Uninterrupted Reading Time</span>
          <button
            type="button"
            onClick={() => setSessionActive(!sessionActive)}
            className="text-primary hover:underline cursor-pointer"
          >
            {sessionActive ? 'Pause' : 'Resume'}
          </button>
        </div>

        {/* Time string in classic serif styling */}
        <div className="font-serif text-3xl font-light tracking-wider text-on-surface tabular-nums select-none">
          {formatTime(seconds)}
        </div>

        {/* Live Acoustic Decibel Oscillating Baseline & Switcher */}
        <div className="flex flex-col items-center gap-2 pt-1">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant/20 shadow-inner">
            <div className="flex items-center gap-0.5 h-3">
              <span className={`w-0.5 h-3 rounded-full animate-pulse ${acousticReading.isLiveMic ? 'bg-primary' : 'bg-secondary'}`} />
              <span className={`w-0.5 h-2 rounded-full ${acousticReading.isLiveMic ? 'bg-primary' : 'bg-secondary'}`} />
              <span className={`w-0.5 h-2.5 rounded-full animate-pulse ${acousticReading.isLiveMic ? 'bg-primary' : 'bg-secondary'}`} />
              <span className={`w-0.5 h-1.5 rounded-full ${acousticReading.isLiveMic ? 'bg-primary' : 'bg-secondary'}`} />
            </div>
            <span className="text-[11px]">
              {acousticReading.isLiveMic ? 'Live Mic: ' : 'Calibrated: '}
              <strong className="font-semibold text-on-surface">{acousticReading.db} dB</strong> ({acousticReading.statusText})
            </span>
          </div>

          <button
            type="button"
            onClick={toggleLiveMic}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${
              useLiveMic
                ? 'bg-primary text-white border-primary/30 shadow-sm'
                : 'bg-surface-container text-outline hover:text-on-surface border-outline-variant/40'
            }`}
          >
            <span className="material-symbols-outlined text-[13px]">
              {useLiveMic ? 'mic' : 'mic_off'}
            </span>
            <span>{useLiveMic ? 'Live Mic Meter Active' : 'Switch to Live Mic Meter'}</span>
          </button>
        </div>
      </div>

      {/* Ambient Acoustic Masking Player */}
      <div className="w-full max-w-sm mx-auto bg-surface-container rounded-2xl p-4 shadow-sm border border-outline-variant/30 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-on-surface">
            <span className="material-symbols-outlined text-primary text-[18px]">headphones</span>
            <span>Acoustic Sound Masking</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider text-outline font-medium">
            {soundMode === 'off' ? 'Muted' : 'Synthesized Active'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleSoundToggle('library')}
            className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              soundMode === 'library'
                ? 'bg-primary text-white shadow-sm'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-outline-variant/30'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">local_library</span>
            <span>Brown Noise</span>
          </button>

          <button
            type="button"
            onClick={() => handleSoundToggle('rain')}
            className={`py-2 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              soundMode === 'rain'
                ? 'bg-secondary text-white shadow-sm'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high border border-outline-variant/30'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">rainy</span>
            <span>Gentle Rain</span>
          </button>
        </div>

        {soundMode !== 'off' && (
          <div className="flex items-center gap-2 pt-1">
            <span className="material-symbols-outlined text-outline text-[14px]">volume_down</span>
            <input
              type="range"
              min="0.02"
              max="0.4"
              step="0.01"
              value={soundVolume}
              onChange={handleVolumeChange}
              className="w-full h-1 bg-outline-variant/40 rounded-lg appearance-none cursor-pointer accent-primary"
            />
            <span className="material-symbols-outlined text-outline text-[14px]">volume_up</span>
          </div>
        )}
      </div>

      {/* Control Actions */}
      <div className="w-full max-w-sm mx-auto flex flex-col gap-2 pt-1">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOrderPerk}
            className="w-full h-12 flex items-center justify-center gap-1.5 rounded-full bg-surface-container text-on-surface shadow-sm hover:bg-surface-container-high active:scale-95 transition-all border border-surface-container-highest text-xs font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px] text-tertiary">local_cafe</span>
            <span>Order drip tea</span>
          </button>

          <button
            type="button"
            onClick={handleEndClick}
            className="w-full h-12 flex items-center justify-center gap-1.5 rounded-full bg-primary text-on-primary shadow-md hover:opacity-95 active:scale-95 transition-all text-xs font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">stop_circle</span>
            <span>End session</span>
          </button>
        </div>

        <p className="text-center text-[10px] text-outline opacity-75 mt-1">
          Haptics dampened. Silence respected for fellow scholars.
        </p>
      </div>

      {/* End Session Confirmation Modal */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/50 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xs p-5 rounded-2xl bg-surface shadow-2xl border border-surface-container-highest space-y-3.5 text-center">
            <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
            <h3 className="font-serif text-xl font-semibold text-on-surface">
              Conclude Focus Session?
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              You have completed <strong>{Math.floor(seconds / 60)} minutes</strong> of quiet study. You will be awarded <strong>+10 Sequoia Points</strong>.
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="flex-1 py-2.5 rounded-full bg-surface-container text-xs font-semibold text-on-surface border border-outline-variant/40 hover:bg-surface-container-high active:scale-95 transition-all cursor-pointer"
              >
                Keep Reading
              </button>
              <button
                type="button"
                onClick={handleConfirmEnd}
                className="flex-1 py-2.5 rounded-full bg-primary text-xs font-semibold text-on-primary hover:opacity-95 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                End &amp; Claim
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera QR Scanner Modal */}
      <QrScannerModal
        isOpen={showQrScanner}
        onClose={() => setShowQrScanner(false)}
        onScan={handleQrScanned}
        title="Scan Carrel QR Sticker"
        subtitle={`Align the desk QR sticker on ${booking.carrelNumber || 'Carrel 14'} within frame`}
        presetCodes={[
          { label: 'Desk Sticker', code: `SEQ-${(booking.carrelNumber || 'Carrel 14').replace(/\s+/g, '-').toUpperCase()}` },
          { label: 'Cinnamon Gardens Gate', code: 'GATE-CINNAMON-GARDENS-01' },
          { label: 'Nugegoda Sanctum', code: 'GATE-NUGEGODA-02' },
        ]}
      />
    </div>
  );
};
