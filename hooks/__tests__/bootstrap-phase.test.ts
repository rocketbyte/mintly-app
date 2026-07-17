/**
 * Unit tests for the pure launch-phase reducer. No React renderer — the reducer
 * is a plain function over query settle-flags, matching the repo's service-test
 * convention.
 *
 * Run with: npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { resolveBootstrapPhase, type SettledFlags } from '../bootstrap-phase';
import { AuthStatus } from '@/types/auth.types';

const pending: SettledFlags = { isSuccess: false, isError: false };
const ok: SettledFlags = { isSuccess: true, isError: false };
const failed: SettledFlags = { isSuccess: false, isError: true };

function build(over: Partial<Parameters<typeof resolveBootstrapPhase>[0]>) {
  return resolveBootstrapPhase({
    fontsLoaded: true,
    prefsHydrated: true,
    authStatus: AuthStatus.Authenticated,
    me: ok,
    walletStage: [ok, ok],
    dataStage: [ok, ok, ok],
    ...over,
  });
}

test('preparing while fonts have not loaded', () => {
  const r = build({ fontsLoaded: false, authStatus: AuthStatus.Unknown });
  assert.deepEqual(r, { phase: 'preparing', ready: false });
});

test('preparing while persisted prefs have not hydrated (even with fonts + auth)', () => {
  const r = build({ prefsHydrated: false });
  assert.deepEqual(r, { phase: 'preparing', ready: false });
});

test('validating-session while auth is unknown', () => {
  const r = build({ authStatus: AuthStatus.Unknown });
  assert.deepEqual(r, { phase: 'validating-session', ready: false });
});

test('unauthenticated opens the gate immediately (no data needed)', () => {
  const r = build({ authStatus: AuthStatus.Unauthenticated, me: pending, walletStage: [pending, pending], dataStage: [pending] });
  assert.deepEqual(r, { phase: 'ready', ready: true });
});

test('loading-wallet while identity stage is pending', () => {
  const r = build({ me: pending, walletStage: [pending, pending] });
  assert.deepEqual(r, { phase: 'loading-wallet', ready: false });
});

test('loading-wallet while tenant is still pending even though /me succeeded', () => {
  const r = build({ me: ok, walletStage: [pending, ok] });
  assert.deepEqual(r, { phase: 'loading-wallet', ready: false });
});

test('loading-data while a dashboard query is still pending', () => {
  const r = build({ dataStage: [ok, pending, ok] });
  assert.deepEqual(r, { phase: 'loading-data', ready: false });
});

test('ready once every required query has settled', () => {
  const r = build({});
  assert.deepEqual(r, { phase: 'ready', ready: true });
});

test('a failed dashboard query still counts as settled and opens the gate', () => {
  const r = build({ dataStage: [ok, failed, ok] });
  assert.deepEqual(r, { phase: 'ready', ready: true });
});

test('a hard /me failure opens the gate instead of hanging on loading-wallet', () => {
  const r = build({ me: failed, walletStage: [pending, pending], dataStage: [pending, pending] });
  assert.deepEqual(r, { phase: 'ready', ready: true });
});

test('phase advances forward: wallet settles before data is considered', () => {
  // Identity ready, data still loading → loading-data (not loading-wallet).
  const r = build({ me: ok, walletStage: [ok, ok], dataStage: [pending, ok, ok] });
  assert.equal(r.phase, 'loading-data');
});
