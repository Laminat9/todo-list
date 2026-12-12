import { defineTheme } from '@astryxdesign/core/theme';

const accent = '#f6f6f6';

export const theme = defineTheme({
  name: 'poriadok',
  color: { accent, neutralStyle: 'neutral' },
  typography: {
    body: { family: 'Manrope Variable', fallbacks: 'system-ui, sans-serif' },
    heading: { family: 'Manrope Variable', fallbacks: 'system-ui, sans-serif' },
  },
  radius: { base: 6, multiplier: 1 },
  tokens: {
    '--color-accent': accent,
    '--color-on-accent': '#121212',
    '--color-background-body': '#101010',
    '--color-text-primary': '#f4f4f4',
    '--color-text-secondary': '#ababab',
    '--color-border': '#383838',
    '--radius-page': '1.75rem',
  },
  localTokens: {
    '--canvas-glow': '#202020',
    '--sheet': '#1c1c1c',
    '--field': '#141414',
    '--progress-surface': '#282828',
    '--progress-track': '#454545',
    '--line-strong': '#898989',
    '--action-hover': '#ffffff',
    '--delete-hover': '#393939',
    '--delete-text': '#ffffff',
    '--frame-width': '70rem',
    '--hero-size': 'clamp(3rem, 5.7vw, 5.25rem)',
    '--quiet-shadow': '0 18px 56px rgb(0 0 0 / 24%)',
  },
});
