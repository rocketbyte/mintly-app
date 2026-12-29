/**
 * Lets the tests load app code in Node: `react-native` is its web version, as in
 * the released web app, and the few modules that need a device are stand-ins.
 */
import { registerHooks } from 'node:module';
import * as React from 'react';

// The JSX of the tests is compiled the old way, which looks for it here.
globalThis.React = React;

const react = JSON.stringify(import.meta.resolve('react'));

const STAND_INS = {
  'react-native-svg': `
    import { createElement } from ${react};
    const as = (tag) => (props) => createElement(tag, props);
    export const Svg = as('svg'), Path = as('path'), Rect = as('rect'), Circle = as('circle'), G = as('g');
    export default Svg;`,
  'react-native-reanimated': `
    import { createElement } from ${react};
    const still = (value) => value;
    export const useSharedValue = (value) => ({ value });
    export const useAnimatedStyle = (style) => style();
    export const useReducedMotion = () => true;
    export const withTiming = still, withRepeat = still, runOnJS = still, cancelAnimation = still;
    export default { View: ({ style, ...props }) => createElement('div', props) };`,
  'react-native-gesture-handler': `
    export const Gesture = {}, GestureDetector = ({ children }) => children;`,
  'react-native-safe-area-context': `
    export const useSafeAreaInsets = () => ({ top: 0, bottom: 0, left: 0, right: 0 });`,
  'expo-localization': `
    export const getLocales = () => [{ languageCode: 'en', decimalSeparator: '.' }];
    export const useLocales = getLocales;`,
  'expo-haptics': `
    export const impactAsync = async () => {};
    export const ImpactFeedbackStyle = { Light: 'light' };`,
  'expo-router': `
    export const router = { push() {}, replace() {}, back() {}, canGoBack: () => false };
    export const Link = ({ children }) => children;
    export const usePathname = () => '/';`,
};

registerHooks({
  resolve(specifier, context, next) {
    if (specifier in STAND_INS) return { url: `stand-in:${specifier}`, format: 'module', shortCircuit: true };
    return next(specifier === 'react-native' ? 'react-native-web' : specifier, context);
  },
  load(url, context, next) {
    const name = url.startsWith('stand-in:') && url.slice('stand-in:'.length);
    return name ? { format: 'module', source: STAND_INS[name], shortCircuit: true } : next(url, context);
  },
});
