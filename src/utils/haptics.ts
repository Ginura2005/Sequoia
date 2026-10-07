/**
 * Haptic Vibration, Audio Calibration Chime, and Web NFC Beacon Utilities.
 */

class HapticsEngine {
  private audioCtx: AudioContext | null = null;

  /**
   * Triggers device vibration pattern if supported and enabled.
   */
  public vibrate(pattern: number | number[] = 40): boolean {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        return navigator.vibrate(pattern);
      } catch (e) {
        return false;
      }
    }
    return false;
  }

  /**
   * Plays a synthesized 528 Hz focus calibration tone (Solfeggio harmonic frequency)
   * using the Web Audio API with a gentle smooth exponential decay envelope.
   */
  public playCalibrationChime(freq: number = 528, durationSec: number = 0.8): void {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

      // Smooth attack & exponential decay
      const now = this.audioCtx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + durationSec);
    } catch (e) {
      console.warn('Web Audio calibration chime warning:', e);
    }
  }

  /**
   * Reads or simulates NFC Beacon scan.
   * If Web NFC (NDEFReader) is supported on Android Chrome, attempts real scan.
   */
  public async scanNfcBeacon(
    expectedPrefix: string = 'SEQ'
  ): Promise<{ success: boolean; serial: string; isRealNfc: boolean }> {
    this.vibrate([30, 40, 60]);
    this.playCalibrationChime(528, 0.7);

    if (typeof window !== 'undefined' && 'NDEFReader' in window) {
      try {
        const ndef = new (window as any).NDEFReader();
        await ndef.scan();
        return new Promise((resolve) => {
          ndef.onreading = (event: any) => {
            const serial = event.serialNumber || `${expectedPrefix}-NFC-${Date.now().toString().slice(-4)}`;
            resolve({ success: true, serial, isRealNfc: true });
          };
          // Timeout to avoid blocking indefinitely
          setTimeout(() => {
            resolve({
              success: true,
              serial: `${expectedPrefix}-BEACON-${Math.floor(1000 + Math.random() * 9000)}`,
              isRealNfc: false,
            });
          }, 3000);
        });
      } catch (e) {
        console.warn('Web NFC scan error / fallback to simulated beacon:', e);
      }
    }

    // Calibrated simulation fallback with instant verification
    return {
      success: true,
      serial: `${expectedPrefix}-BEACON-CALIBRATED-${Math.floor(1000 + Math.random() * 9000)}`,
      isRealNfc: false,
    };
  }
}

export const haptics = new HapticsEngine();
