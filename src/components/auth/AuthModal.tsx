import React, { useState } from 'react';
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '../../services/authService';
import { StudentProfile } from '../../models/types';
import { checkRateLimit } from '../../utils/rateLimiter';
import { sanitizeInput, isValidEmail } from '../../utils/security';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (profile: StudentProfile) => void;
  initialMode?: 'signin' | 'signup';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialMode = 'signin',
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('University of Colombo');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorMessage(null);
    const rateCheck = checkRateLimit('auth_google', 5, 60000);
    if (!rateCheck.allowed) {
      setErrorMessage(`Too many authentication attempts. Please retry in ${rateCheck.retryAfterSec}s.`);
      return;
    }

    setLoading(true);
    try {
      const { profile } = await signInWithGoogle();
      onAuthSuccess(profile);
      onClose();
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setErrorMessage('Google sign-in popup was closed. Please try again.');
      } else if (err.code === 'auth/unauthorized-domain') {
        setErrorMessage('This domain is currently waiting for Firebase authorization. You can sign in using Email/Password or continue in Guest Scholar mode.');
      } else {
        setErrorMessage(err.message || 'Unable to sign in with Google. Please check your network.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = sanitizeInput(email);
    const cleanPassword = password.trim();

    if (!isValidEmail(cleanEmail)) {
      setErrorMessage('Please provide a valid university or personal email address.');
      return;
    }

    if (cleanPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    const rateCheck = checkRateLimit('auth_email', 5, 60000);
    if (!rateCheck.allowed) {
      setErrorMessage(`Too many attempts. Please wait ${rateCheck.retryAfterSec}s.`);
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { profile } = await signInWithEmail(cleanEmail, cleanPassword);
        onAuthSuccess(profile);
        onClose();
      } else {
        const cleanName = sanitizeInput(fullName) || 'Collegiate Scholar';
        const { profile } = await signUpWithEmail(cleanEmail, cleanPassword, cleanName, university);
        onAuthSuccess(profile);
        onClose();
      }
    } catch (err: any) {
      console.error('Email Auth Error:', err);
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setErrorMessage('Invalid email or password. Please verify credentials.');
      } else if (err.code === 'auth/email-already-in-use') {
        setErrorMessage('This email is already registered. Please sign in instead.');
      } else {
        setErrorMessage(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-sm rounded-3xl bg-surface-container p-6 shadow-[0px_20px_40px_rgba(52,38,32,0.18),inset_0px_1.5px_0px_rgba(255,255,255,0.8)] border border-outline-variant/30 flex flex-col">
        {/* Close button */}
        <button
          onClick={onClose}
          type="button"
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-surface-container-low hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition-colors"
        >
          ✕
        </button>

        {/* Botanical Emblem */}
        <div className="flex flex-col items-center text-center pt-1 mb-4">
          <div className="w-12 h-12 mb-2 p-1.5 rounded-2xl bg-surface-container-lowest shadow-inner border border-surface-container-highest/60 flex items-center justify-center">
            <img
              src="/assets/brand/sequoia-leaf.png"
              alt="Sequoia Leaf"
              className="w-full h-full object-contain drop-shadow-sm"
            />
          </div>
          <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
            Collegiate Fellowship
          </span>
          <h2 className="font-serif text-2xl font-semibold text-on-surface tracking-tight mt-0.5">
            {mode === 'signin' ? 'Welcome Back' : 'Join Sequoia'}
          </h2>
          <p className="text-xs text-on-surface-variant max-w-[240px] mt-1">
            {mode === 'signin'
              ? 'Access certified carrels, digital keys, and roastery concessions.'
              : 'Register your verified student credentials for subsidized access.'}
          </p>
        </div>

        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-error-container/80 text-on-error-container text-xs flex items-start gap-2 border border-error/20">
            <span className="material-symbols-outlined text-[16px] text-error flex-shrink-0 mt-0.5">
              error
            </span>
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Primary Google Login Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-surface-container-lowest hover:bg-surface-container-low text-on-surface text-xs font-semibold flex items-center justify-center gap-2.5 shadow-[0_2px_8px_rgba(52,38,32,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] border border-outline-variant/40 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
        >
          {/* Google 4-color G SVG Icon */}
          <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        {/* Tactile Divider */}
        <div className="flex items-center my-4 gap-2">
          <div className="flex-1 h-[1px] bg-outline-variant/30" />
          <span className="text-[10px] uppercase tracking-wider text-outline font-medium">or email</span>
          <div className="flex-1 h-[1px] bg-outline-variant/30" />
        </div>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailAuth} className="space-y-3">
          {mode === 'signup' && (
            <>
              <div>
                <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maya Senanayake"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1">
                  Collegiate Institution
                </label>
                <select
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="University of Colombo">University of Colombo</option>
                  <option value="University of Sri Jayewardenepura">University of Sri Jayewardenepura</option>
                  <option value="University of Kelaniya">University of Kelaniya</option>
                  <option value="Sri Lanka Law College">Sri Lanka Law College</option>
                  <option value="SLIIT Malabe Campus">SLIIT Malabe</option>
                  <option value="Other Higher Ed Fellow">Other Collegiate Institution</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="scholar@cmb.ac.lk or personal email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-widest text-on-surface-variant font-semibold block mb-1">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-lowest text-xs text-on-surface border border-outline-variant/40 shadow-inner focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-xs font-semibold tracking-wide shadow-[0_4px_12px_rgba(139,70,55,0.25)] active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer mt-1"
          >
            {loading ? 'Authenticating...' : mode === 'signin' ? 'Sign In' : 'Create Student Pass'}
          </button>
        </form>

        {/* Mode toggle */}
        <div className="mt-4 text-center">
          {mode === 'signin' ? (
            <p className="text-xs text-on-surface-variant">
              New scholar?{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setMode('signup');
                }}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Register here
              </button>
            </p>
          ) : (
            <p className="text-xs text-on-surface-variant">
              Already registered?{' '}
              <button
                type="button"
                onClick={() => {
                  setErrorMessage(null);
                  setMode('signin');
                }}
                className="text-primary font-semibold hover:underline cursor-pointer"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
