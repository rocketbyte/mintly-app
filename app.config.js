// Dynamic Expo config. Expo loads the static config from app.json and passes it
// in as `config`; we spread it through and only append native build-time settings
// that must be resolved from env at prebuild time.
//
// NOTE ON GOOGLE SIGN-IN (iOS):
// We deliberately DO NOT register the reversed-client-id as a CFBundleURLTypes
// scheme (i.e. we don't pass `iosUrlScheme` to the @react-native-google-signin
// config plugin). GoogleSignin 9.x uses an in-app ASWebAuthenticationSession that
// claims its own callback scheme and returns the result internally. If the same
// scheme is also registered in Info.plist, iOS double-delivers the OAuth callback
// to application:openURL:, GoogleSignin calls GIDSignIn.handleURL a second time on
// an already-finished flow, and AppAuth throws an uncaught NSException
// (-[OIDAuthorizationSession resumeExternalUserAgentFlowWithURL:]) → abort/crash
// on return from the Google screen. Leaving the scheme out lets the in-app session
// be the single handler. The SDK still knows the iOS client via GIDClientID below
// and the JS GoogleSignin.configure({ iosClientId }) call.
//
// IMPORTANT: a non-clean `expo prebuild` will not remove a scheme that was written
// previously, so after pulling this config run `npx expo prebuild --clean` to be
// sure ios/Kualtico/Info.plist has no com.googleusercontent.apps.* scheme.
module.exports = ({ config }) => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

  // Bake the iOS client id into Info.plist as GIDClientID so the GoogleSignin SDK
  // has it natively (not only through the JS configure() call).
  const ios = iosClientId
    ? {
        ...config.ios,
        infoPlist: { ...(config.ios?.infoPlist ?? {}), GIDClientID: iosClientId },
      }
    : config.ios;

  return { ...config, ios };
};
