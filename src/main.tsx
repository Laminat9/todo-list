import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import '@fontsource-variable/manrope';
import './styles.css';

import { Theme } from '@astryxdesign/core/theme';
import { MotionConfig } from 'motion/react';
import { createRoot } from 'react-dom/client';
import Page from './page';
import { theme } from './theme';

createRoot(document.getElementById('root')!).render(
  <Theme theme={theme} mode="dark">
    <MotionConfig reducedMotion="user">
      <Page />
    </MotionConfig>
  </Theme>,
);
