import { defineTheme } from '@astryxdesign/core/theme';

const accent = '#435e48';

export const theme = defineTheme({
  name: 'poriadok',
  color: { accent, neutralStyle: 'warm' },
  typography: {
    body: { family: 'Manrope Variable', fallbacks: 'system-ui, sans-serif' },
    heading: { family: 'Manrope Variable', fallbacks: 'system-ui, sans-serif' },
  },
  radius: { base: 6, multiplier: 1 },
  tokens: {
    '--color-accent': accent,
    '--color-on-accent': '#fffdf7',
    '--color-background-body': '#f6f5ef',
    '--color-text-primary': '#242b25',
    '--color-text-secondary': '#576156',
    '--color-border': '#dedfd4',
    '--radius-page': '1.75rem',
  },
  localTokens: {
    '--sheet': '#fffef9',
    '--field': '#f8f8f2',
    '--progress-surface': '#e8ede1',
    '--progress-track': '#cdd8c9',
    '--line-strong': '#888f81',
    '--action-hover': '#304b36',
    '--delete-hover': '#f4e8e4',
    '--delete-text': '#873f37',
    '--frame-width': '70rem',
    '--hero-size': 'clamp(3rem, 5.7vw, 5.25rem)',
    '--quiet-shadow': '0 12px 36px rgb(46 57 42 / 5%)',
  },
});
