import { Redirect } from 'expo-router';

/** An unknown address leads home; the root layout then picks dashboard or sign-in. */
export default function NotFoundScreen() {
  return <Redirect href="/" />;
}
