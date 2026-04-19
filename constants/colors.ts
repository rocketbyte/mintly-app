export const Colors = {
  // Base palette
  background: '#F2EFE9',
  backgroundDark: '#0A0A0A',
  surface: '#FFFFFF',
  surfaceDark: '#1A1A1A',
  cardDark: '#242424',
  ink: '#1A1A1A',
  inkDark: '#F5F1E8',
  muted: '#8A8275',
  mutedDark: '#8C8577',
  border: 'rgba(26,26,26,0.08)',
  borderDark: 'rgba(245,241,232,0.08)',

  // Brand
  accent: '#8B6F47',
  accentLight: '#EDE4D5',

  // Category colors
  categories: {
    food:          { color: '#B8826B', tint: '#F4E4D6' },
    groceries:     { color: '#7B8F5A', tint: '#E8EEDB' },
    transport:     { color: '#5C7A9A', tint: '#DCE6F0' },
    services:      { color: '#8B6F47', tint: '#EDE4D5' },
    home:          { color: '#9A5C5C', tint: '#F0DCDC' },
    health:        { color: '#5C9A8A', tint: '#DCF0EB' },
    entertainment: { color: '#7A5C9A', tint: '#E6DCF0' },
    shopping:      { color: '#C49A6C', tint: '#F4E8D6' },
    income:        { color: '#4A7A5C', tint: '#D6EBDC' },
  },

  // Semantic
  success: '#4A7A5C',
  warning: '#C49A6C',
  danger: '#9A5C5C',
  info: '#5C7A9A',
};

export type CategoryKey = keyof typeof Colors.categories;
