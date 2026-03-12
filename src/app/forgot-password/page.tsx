'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { emailExists, resetPassword, PRESET_USERS } from '@/lib/users';
import { Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';

type Step = 'email' | 'reset' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // ── Step 1: verify email ─────────────────────────────────────────────────
  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const normalised = email.trim().toLowerCase();

    // Admin preset users cannot self-reset


    if (!emailExists(normalised)) {
      setError('No account found with this email address.');
      return;
    }

    setEmail(normalised);
    setStep('reset');
  };

  // ── Step 2: set new password ─────────────────────────────────────────────
  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const ok = resetPassword(email, newPassword);
      if (!ok) throw new Error('Could not reset password. Please try again.');
      setStep('done');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Reset failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/">
            <span className="text-2xl font-bold bg-linear-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Bharat-Insight
            </span>
          </Link>
          <p className="text-zinc-500 mt-2">
            {step === 'email' && 'Reset your password'}
            {step === 'reset' && 'Choose a new password'}
            {step === 'done' && 'Password updated!'}
          </p>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8">
          {/* ── Step indicator ────────────────────────────────────────────── */}
          {step !== 'done' && (
            <div className="flex items-center gap-3 mb-6">
              {[1, 2].map((n) => (
                <div key={n} className="flex items-center gap-2 flex-1">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                      (step === 'email' && n === 1) || (step === 'reset' && n <= 2)
                        ? 'bg-purple-600 text-white'
                        : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {n}
                  </div>
                  <span className="text-xs text-zinc-500 hidden sm:inline">
                    {n === 1 ? 'Verify email' : 'New password'}
                  </span>
                  {n < 2 && <div className="flex-1 h-px bg-zinc-800" />}
                </div>
              ))}
            </div>
          )}

          {/* ── STEP 1: Email ─────────────────────────────────────────────── */}
          {step === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">
                  Email address
                </label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  icon={<Mail size={16} />}
                  required
                />
              </div>
              <p className="text-xs text-zinc-600">
                Enter the email linked to your account. Admin accounts cannot be reset here.
              </p>
              <Button type="submit" variant="gradient" className="w-full">
                Continue
              </Button>
              <p className="text-sm text-zinc-500 text-center">
                Remember it?{' '}
                <Link href="/login" className="text-purple-400 hover:text-purple-300">
                  Sign in
                </Link>
              </p>
            </form>
          )}

          {/* ── STEP 2: New password ──────────────────────────────────────── */}
          {step === 'reset' && (
            <form onSubmit={handleResetSubmit} className="space-y-4">
              <div className="p-3 bg-zinc-800 rounded-lg text-sm text-zinc-400 break-all">
                Resetting for: <span className="text-purple-300">{email}</span>
              </div>
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">New password</label>
                <div className="relative">
                  <Input
                    type={showNew ? 'text' : 'password'}
                    placeholder="At least 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    icon={<Lock size={16} />}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm text-zinc-400 mb-1.5">Confirm password</label>
                <div className="relative">
                  <Input
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Repeat new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    icon={<Lock size={16} />}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
              <Button type="submit" variant="gradient" className="w-full" disabled={loading}>
                {loading ? 'Saving...' : 'Reset Password'}
              </Button>
              <button
                type="button"
                onClick={() => { setStep('email'); setError(''); }}
                className="w-full text-sm text-zinc-600 hover:text-zinc-400 transition-colors cursor-pointer"
              >
                ← Back
              </button>
            </form>
          )}

          {/* ── STEP 3: Done ─────────────────────────────────────────────── */}
          {step === 'done' && (
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle size={32} className="text-green-400" />
                </div>
              </div>
              <div>
                <p className="text-white font-medium">Password reset successfully</p>
                <p className="text-sm text-zinc-500 mt-1">
                  You can now sign in with your new password.
                </p>
              </div>
              <Button
                variant="gradient"
                className="w-full"
                onClick={() => router.push('/login')}
              >
                Go to Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
