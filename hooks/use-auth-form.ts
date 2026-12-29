import { useState } from 'react';
import { authErrorKey, isUserCancelledAuthError } from '@/lib/auth-errors';
import type { TranslationKey } from '@/lib/i18n';
import { useAppStore } from '@/store';

type AuthMode = 'signin' | 'signup';

/** Signing in and signing up. The root layout leaves this page once it worked. */
export function useAuthForm() {
  const signIn = useAppStore((s) => s.signIn);
  const signUp = useAppStore((s) => s.signUp);
  const signInWithGoogle = useAppStore((s) => s.signInWithGoogle);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState<'password' | 'google' | null>(null);
  const [error, setError] = useState<TranslationKey | null>(null);

  const attempt = async (kind: 'password' | 'google', run: () => Promise<void>) => {
    if (busy) return;
    setError(null);
    setBusy(kind);
    try {
      await run();
    } catch (reason) {
      if (!isUserCancelledAuthError(reason)) setError(authErrorKey(reason));
    } finally {
      setBusy(null);
    }
  };

  const submit = () => {
    if (!email.trim() || !password) {
      setError('auth.errors.required');
      return;
    }
    void attempt('password', () => (mode === 'signin' ? signIn(email, password) : signUp(email, password, fullName.trim() || undefined)));
  };

  return {
    isSignUp: mode === 'signup',
    toggleMode: () => {
      setMode(mode === 'signin' ? 'signup' : 'signin');
      setError(null);
    },
    email,
    setEmail,
    password,
    setPassword,
    fullName,
    setFullName,
    busy,
    error,
    submit,
    withGoogle: () => void attempt('google', signInWithGoogle),
  };
}
