/** Exports the app into `dist-e2e` with invented settings, so that it can only talk to the fake API. */
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Metro keeps the settings in its cache, which must not mix with the real ones.
const cache = path.join(tmpdir(), 'mintly-e2e');
mkdirSync(cache, { recursive: true });

const { status } = spawnSync('npx', ['expo', 'export', '-p', 'web', '--output-dir', 'dist-e2e'], {
  cwd: path.resolve(import.meta.dirname, '..'),
  stdio: 'inherit',
  env: {
    ...process.env,
    TMPDIR: cache,
    EXPO_NO_DOTENV: '1',
    EXPO_PUBLIC_API_URL: 'https://api.example.test',
    EXPO_PUBLIC_FIREBASE_API_KEY: 'fake-api-key',
    EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN: 'auth.example.test',
    EXPO_PUBLIC_FIREBASE_PROJECT_ID: 'fake',
    EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET: 'fake',
    EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID: '1',
    EXPO_PUBLIC_FIREBASE_APP_ID: 'fake',
    EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID: 'G-FAKE',
    EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID: 'fake',
  },
});
process.exit(status ?? 1);
