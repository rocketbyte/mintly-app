import { useState, useCallback } from 'react';
import { useAppStore } from '@/store';
import { friendlyAuthError, isUserCancelledAuthError } from '@/lib/auth-errors';

export type AuthMode = 'signin' | 'signup';
export type AuthStep = 'verifying' | 'success' | null;

export interface UseAuthFormResult {
  mode: AuthMode;
  email: string;
  password: string;
  fullName: string;
  step: AuthStep;
  error: string | null;
  setMode: (mode: AuthMode) => void;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
  setFullName: (fullName: string) => void;
  toggleMode: () => void;
  submit: () => Promise<void>;
  signInWithProvider: (provider: 'google') => Promise<void>;
  resetStep: () => void;
}

const SUCCESS_DISMISS_MS = 800;

export function useAuthForm(): UseAuthFormResult {
  const signIn = useAppStore((s) => s.signIn);
  const signUp = useAppStore((s) => s.signUp);
  const signInWithGoogle = useAppStore((s) => s.signInWithGoogle);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [step, setStep] = useState<AuthStep>(null);
  const [error, setError] = useState<string | null>(null);

  const flashSuccess = useCallback(() => {
    setStep('success');
    setTimeout(() => setStep(null), SUCCESS_DISMISS_MS);
  }, []);

  const submit = useCallback(async () => {
    setError(null);
    if (!email.trim() || !password) {
      setError('Email and password are required.');
      return;
    }
    setStep('verifying');
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, fullName.trim() || undefined);
      }
      flashSuccess();
    } catch (err) {
      setStep(null);
      setError(friendlyAuthError(err));
    }
  }, [mode, email, password, fullName, signIn, signUp, flashSuccess]);

  const signInWithProvider = useCallback(
    async (provider: 'google') => {
      setError(null);
      setStep('verifying');
      try {
        if (provider === 'google') await signInWithGoogle();
        flashSuccess();
      } catch (err) {
        setStep(null);
        if (isUserCancelledAuthError(err)) return;
        setError(friendlyAuthError(err));
      }
    },
    [signInWithGoogle, flashSuccess],
  );

  const toggleMode = useCallback(() => {
    setMode((current) => (current === 'signin' ? 'signup' : 'signin'));
    setError(null);
  }, []);

  const resetStep = useCallback(() => setStep(null), []);

  return {
    mode,
    email,
    password,
    fullName,
    step,
    error,
    setMode,
    setEmail,
    setPassword,
    setFullName,
    toggleMode,
    submit,
    signInWithProvider,
    resetStep,
  };
}
