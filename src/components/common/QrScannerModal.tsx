import React, { useState, useEffect, useRef } from 'react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
  title?: string;
  subtitle?: string;
  presetCodes?: { label: string; code: string }[];
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  title = 'Scan QR Code',
  subtitle = 'Align the QR code within the frame to scan',
  presetCodes = [],
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);

  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [manualCode, setManualCode] = useState('');
  const [torchOn, setTorchOn] = useState(false);
  const [torchSupported, setTorchSupported] = useState(false);

  // Sound feedback upon scan
  const playSuccessChime = () => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(528, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(792, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.15, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      }
    } catch {
      // AudioContext unavailable or restricted
    }
  };

  const handleSuccessfulScan = (code: string) => {
    if (navigator.vibrate) {
      try {
        navigator.vibrate([40, 50, 40]);
      } catch {
        // Haptics ignore
      }
    }
    playSuccessChime();
    stopCamera();
    onScan(code.trim());
    onClose();
  };

  // Start video stream
  const startCamera = async (mode: 'environment' | 'user') => {
    stopCamera();
    setCameraError(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setHasCamera(false);
      setCameraError('Camera access is not supported on this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setHasCamera(true);

      // Check for torch capability
      const track = stream.getVideoTracks()[0];
      if (track && 'getCapabilities' in track) {
        const capabilities = (track as unknown as { getCapabilities: () => Record<string, unknown> }).getCapabilities?.();
        if (capabilities && Boolean(capabilities['torch'])) {
          setTorchSupported(true);
        }
      }

      // Start BarcodeDetector loop if supported
      initBarcodeDetection(stream);
    } catch (err: unknown) {
      console.warn('Camera stream error:', err);
      setHasCamera(false);
      setCameraError('Camera permission was declined or device camera is occupied.');
    }
  };

  // BarcodeDetector scanning loop
  const initBarcodeDetection = (stream: MediaStream) => {
    const BarcodeDetectorClass = (window as unknown as { BarcodeDetector?: new (opts?: { formats: string[] }) => { detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;

    if (BarcodeDetectorClass) {
      try {
        const detector = new BarcodeDetectorClass({ formats: ['qr_code', 'code_128', 'ean_13'] });
        const scanFrame = async () => {
          if (!streamRef.current || !videoRef.current || videoRef.current.readyState < 2) {
            animFrameRef.current = requestAnimationFrame(scanFrame);
            return;
          }

          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0 && barcodes[0].rawValue) {
              handleSuccessfulScan(barcodes[0].rawValue);
              return;
            }
          } catch {
            // Frame detection skipped
          }

          animFrameRef.current = requestAnimationFrame(scanFrame);
        };
        animFrameRef.current = requestAnimationFrame(scanFrame);
      } catch {
        // Fallback if instantiation fails
      }
    }
  };

  const stopCamera = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setTorchOn(false);
  };

  // Toggle torch/flash
  const toggleTorch = async () => {
    if (!streamRef.current) return;
    const track = streamRef.current.getVideoTracks()[0];
    if (track && 'applyConstraints' in track) {
      const nextTorch = !torchOn;
      try {
        await (track as MediaStreamTrack & { applyConstraints: (c: unknown) => Promise<void> }).applyConstraints({
          advanced: [{ torch: nextTorch }],
        });
        setTorchOn(nextTorch);
      } catch {
        // Torch constraint failed
      }
    }
  };

  // Switch between back/front camera
  const toggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  // Image file picker QR reader fallback
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const img = new Image();
    img.onload = async () => {
      const BarcodeDetectorClass = (window as unknown as { BarcodeDetector?: new (opts?: { formats: string[] }) => { detect: (src: ImageBitmapSource) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
      if (BarcodeDetectorClass) {
        try {
          const detector = new BarcodeDetectorClass({ formats: ['qr_code', 'code_128', 'ean_13'] });
          const barcodes = await detector.detect(img);
          if (barcodes.length > 0 && barcodes[0].rawValue) {
            handleSuccessfulScan(barcodes[0].rawValue);
            return;
          }
        } catch {
          // Detection error
        }
      }
      // If cannot decode automatically, prompt user
      alert('Could not detect a clear QR in the selected image. Please enter code manually.');
    };
    img.src = URL.createObjectURL(file);
  };

  useEffect(() => {
    if (isOpen) {
      startCamera(facingMode);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl bg-surface-container p-5 shadow-[0px_24px_48px_rgba(52,38,32,0.18),inset_0px_1.5px_0px_rgba(255,255,255,0.7)] border border-outline-variant/30 flex flex-col items-center overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container-highest/80 flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors active:scale-95 cursor-pointer z-20"
          aria-label="Close scanner"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>

        {/* Header */}
        <div className="text-center mb-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider mb-1">
            <span className="material-symbols-outlined text-[14px]">qr_code_scanner</span>
            <span>Digital QR Scanner</span>
          </div>
          <h3 className="font-serif text-xl font-semibold text-on-surface tracking-tight">
            {title}
          </h3>
          <p className="text-[11px] text-on-surface-variant max-w-[240px] mx-auto mt-0.5">
            {subtitle}
          </p>
        </div>

        {/* Viewfinder Window */}
        <div className="relative w-full aspect-square max-w-[260px] rounded-2xl overflow-hidden bg-black/90 shadow-inner flex items-center justify-center border border-outline-variant/40">
          {hasCamera && !cameraError ? (
            <>
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted
                className="w-full h-full object-cover"
              />

              {/* Viewfinder Reticle Frame */}
              <div className="absolute inset-5 pointer-events-none flex flex-col justify-between">
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-t-2 border-l-2 border-primary rounded-tl-md" />
                  <div className="w-6 h-6 border-t-2 border-r-2 border-primary rounded-tr-md" />
                </div>

                {/* Animated Laser Scanning Line */}
                <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_rgba(139,70,55,0.8)] animate-pulse" />

                <div className="flex justify-between">
                  <div className="w-6 h-6 border-b-2 border-l-2 border-primary rounded-bl-md" />
                  <div className="w-6 h-6 border-b-2 border-r-2 border-primary rounded-br-md" />
                </div>
              </div>

              {/* In-viewfinder Controls (Torch & Flip) */}
              <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-3 z-10">
                {torchSupported && (
                  <button
                    type="button"
                    onClick={toggleTorch}
                    className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md text-white transition-all cursor-pointer ${
                      torchOn ? 'bg-primary shadow-md' : 'bg-black/50 hover:bg-black/70'
                    }`}
                    title="Toggle Flashlight"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {torchOn ? 'flash_on' : 'flash_off'}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={toggleFacingMode}
                  className="w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md flex items-center justify-center text-white transition-all cursor-pointer"
                  title="Switch Camera"
                >
                  <span className="material-symbols-outlined text-[18px]">flip_camera_ios</span>
                </button>
              </div>
            </>
          ) : (
            <div className="p-4 text-center text-white/90 space-y-2">
              <span className="material-symbols-outlined text-tertiary text-[36px]">videocam_off</span>
              <p className="text-xs text-white/80 font-medium">Camera unavailable</p>
              <p className="text-[10px] text-white/60 leading-tight">
                {cameraError || 'Use simulated sticker scan or type code below.'}
              </p>
            </div>
          )}
        </div>

        {/* Alternative Actions: Upload Image or Quick Preset Codes */}
        <div className="w-full mt-3 space-y-2.5">
          {presetCodes.length > 0 && (
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-outline tracking-wider block text-center">
                Quick Test Simulators (Sri Lanka Sandbox)
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {presetCodes.map((preset) => (
                  <button
                    key={preset.code}
                    type="button"
                    onClick={() => handleSuccessfulScan(preset.code)}
                    className="px-2.5 py-1 rounded-full bg-surface-container-highest text-[10px] font-semibold text-primary hover:bg-primary hover:text-white transition-all border border-outline-variant/40 active:scale-95 cursor-pointer"
                  >
                    {preset.label}: {preset.code}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Manual Input / Paste fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (manualCode.trim()) {
                handleSuccessfulScan(manualCode);
              }
            }}
            className="flex items-center gap-1.5 pt-1"
          >
            <input
              type="text"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="Or type/paste code (e.g. SEQ-14-NUGEGODA)"
              className="flex-1 px-3 py-1.5 text-xs rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-on-surface focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={!manualCode.trim()}
              className="px-3 py-1.5 rounded-xl bg-primary text-on-primary text-xs font-semibold disabled:opacity-40 cursor-pointer active:scale-95 transition-all"
            >
              Verify
            </button>
          </form>

          {/* Upload photo fallback */}
          <div className="flex items-center justify-center">
            <label className="text-[11px] text-primary hover:underline cursor-pointer flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">photo_camera</span>
              <span>Upload QR image from gallery</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
