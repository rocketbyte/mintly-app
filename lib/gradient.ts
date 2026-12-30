import { Platform, type ViewStyle } from 'react-native';

/** A gradient behind a view, written as in CSS: `135deg, #000000, #FFFFFF`. React Native still calls it experimental. */
export const gradient = (stops: string): ViewStyle => {
  const value = `linear-gradient(${stops})`;
  return (Platform.OS === 'web' ? { backgroundImage: value } : { experimental_backgroundImage: value }) as ViewStyle;
};
