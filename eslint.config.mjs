import expo from 'eslint-config-expo/flat.js';
import a11y from 'eslint-plugin-jsx-a11y';
import { defineConfig, globalIgnores } from 'eslint/config';
import { configs } from 'typescript-eslint';

const COLOR = '/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$|^(rgb|hsl)a?[(]/i';

const restricted = [
  {
    selector:
      ":not(JSXElement[openingElement.name.name='Link'] > JSXElement) > JSXOpeningElement[name.name='Pressable']:not(:has(JSXAttribute[name.name=/^(role|aria-hidden)$/]))",
    message: 'Say what it is with `role`, or put it straight inside a `<Link asChild>`.',
  },
  { selector: 'TSAsExpression > TSAnyKeyword', message: 'Give it its real type.' },
];

const colors = [
  { selector: `Literal[value=${COLOR}]`, message: 'Use a colour of constants/theme.ts.' },
  { selector: `TemplateElement[value.raw=${COLOR}]`, message: 'Use a colour of constants/theme.ts.' },
];

export default defineConfig([
  globalIgnores(['.*/', 'dist/', 'dist-e2e/', 'ios/', 'android/', 'expo-env.d.ts']),
  expo,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [configs.recommended],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    settings: {
      // These take the same roles and `aria-` props as the elements they become on the web.
      'jsx-a11y': { components: { View: 'div', Text: 'div', Pressable: 'div', ScrollView: 'div' } },
    },
    plugins: { 'jsx-a11y': a11y },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      // Read only where the platform has them; `import` would load them everywhere.
      '@typescript-eslint/no-require-imports': ['error', { allow: ['^firebase/auth$', '^expo-constants$', '^@react-native-google-signin/'] }],
      // A constant and the type of its values share a name; TypeScript finds real repeats.
      '@typescript-eslint/no-redeclare': 'off',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/aria-proptypes': 'error',
      'jsx-a11y/aria-role': 'error',
      'jsx-a11y/no-redundant-roles': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'no-restricted-syntax': ['error', ...restricted, ...colors],
    },
  },
  { files: ['**/*.mjs'], languageOptions: { globals: { Buffer: 'readonly' } } },
  // The only places where colours are written down.
  {
    files: ['constants/*.ts', 'components/icons/index.tsx', '**/__tests__/**'],
    rules: { 'no-restricted-syntax': ['error', ...restricted] },
  },
  { files: ['**/__tests__/**'], rules: { '@typescript-eslint/no-floating-promises': 'off' } },
]);
