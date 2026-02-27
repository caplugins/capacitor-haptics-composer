import { registerPlugin } from '@capacitor/core';

import type { HapticsComposerPlugin } from './definitions';

const HapticsComposer = registerPlugin<HapticsComposerPlugin>(
  'HapticsComposer',
  {
    web: () => import('./web').then((m) => new m.HapticsComposerWeb()),
  },
);

export * from './definitions';
export { HapticsComposer };
