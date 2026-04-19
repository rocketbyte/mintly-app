export const Colors = {
  // Base palette — exact from design
  background: '#FAF7F2',
  backgroundDark: '#0E0E0E',
  card: '#FFFFFF',
  cardDark: '#1A1A1A',
  ink: '#1A1A1A',
  inkDark: '#F5F1E8',
  muted: '#8A8275',
  mutedDark: '#8C8577',
  hair: 'rgba(26,26,26,0.06)',
  hairDark: 'rgba(245,241,232,0.08)',

  // Brand
  accent: '#8B6F47',
  accentLight: '#B8966B',

  // Semantic
  pos: '#4A7A5C',
  neg: '#9A5C5C',
  warning: '#C49A6C',
  success: '#4A7A5C',
  danger: '#9A5C5C',
  info: '#5C7A9A',

  // AI card
  aiBg: '#F3EDE2',
  aiBgDark: 'rgba(139,111,71,0.14)',
  aiBorder: 'rgba(139,111,71,0.18)',
  aiBorderDark: 'rgba(139,111,71,0.3)',

  // Category colors — exact from design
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
    other:         { color: '#8A8275', tint: '#EDEAE4' },
  },
};

export type CategoryKey = keyof typeof Colors.categories;
