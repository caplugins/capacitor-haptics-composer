import { registerPlugin } from '@capacitor/core';
import type { HapticsComposerPlugin } from './definitions';

export const HapticsComposer = registerPlugin<HapticsComposerPlugin>(
  'HapticsComposer',
  {
    web: () => import('./web').then((m) => new m.HapticsComposerWeb()),
  },
);
