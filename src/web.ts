import { WebPlugin } from '@capacitor/core';
import type {
  HapticPattern,
  HapticPrimitive,
  HapticsComposerConfig,
  HapticsComposerPlugin,
} from './definitions';

export class HapticsComposerWeb
  extends WebPlugin
  implements HapticsComposerPlugin
{
  private fallbackStrategy: 'fallback' | 'ignore' = 'fallback';

  async playPattern(options: { pattern: HapticPattern }): Promise<void> {
    if (
      typeof navigator !== 'undefined' &&
      navigator.vibrate &&
      this.fallbackStrategy !== 'ignore'
    ) {
      // Rough fallback for web: calculate total relative time + duration to do a generic vibration.
      let maxTime = 0;
      options.pattern.events.forEach((event) => {
        const endTime = event.relativeTimeMs + (event.durationMs || 50);
        if (endTime > maxTime) {
          maxTime = endTime;
        }
      });
      navigator.vibrate(maxTime);
    }
  }

  async playComposition(options: {
    primitives: HapticPrimitive[];
  }): Promise<void> {
    if (
      typeof navigator !== 'undefined' &&
      navigator.vibrate &&
      this.fallbackStrategy !== 'ignore'
    ) {
      navigator.vibrate(options.primitives.length * 50);
    }
  }

  async stop(): Promise<void> {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(0);
    }
  }

  async isSupported(): Promise<{ supported: boolean }> {
    return { supported: false }; // Web doesn't support the *advanced* continuous parameter tuning
  }

  async setConfig(options: HapticsComposerConfig): Promise<void> {
    if (options.fallbackStrategy) {
      this.fallbackStrategy = options.fallbackStrategy;
    }
  }
}
