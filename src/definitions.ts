export enum HapticEventType {
  TRANSIENT = 'transient', // A short, distinct impact (click, thud)
  CONTINUOUS = 'continuous', // A sustained vibration (ramp, pulse)
}

export enum HapticPrimitive {
  CLICK = 'click',
  THUD = 'thud',
  SPIN = 'spin',
  QUICK_RISE = 'quick_rise',
  SLOW_RISE = 'slow_rise',
  QUICK_FALL = 'quick_fall',
}

export interface HapticEventDefinition {
  type: HapticEventType;
  /**
   * Amplitude (0.0 to 1.0): The intensity of the vibration
   */
  amplitude: number;
  /**
   * Sharpness (0.0 to 1.0): The crispness/frequency. Fully supported on iOS.
   * On Android, this may be ignored or simulated depending on OS version and config.
   */
  sharpness: number;
  /**
   * Duration in milliseconds (Required for CONTINUOUS, ignored for TRANSIENT)
   */
  durationMs?: number;
  /**
   * Relative time in milliseconds to start the event from the beginning of the pattern
   */
  relativeTimeMs: number;
}

export interface HapticPattern {
  events: HapticEventDefinition[];
}

export interface HapticsComposerConfig {
  /**
   * Strategy for handling patterns on unsupported devices (e.g. Android < 30).
   * 'fallback': Use a generic vibration (Vibrator.vibrate).
   * 'ignore': Fail silently without any feedback.
   * Default: 'fallback'
   */
  fallbackStrategy?: 'fallback' | 'ignore';
}

export interface HapticsComposerPlugin {
  /**
   * Executes a custom haptic pattern composed of transient and/or continuous events.
   */
  playPattern(options: { pattern: HapticPattern }): Promise<void>;

  /**
   * A convenience method for chaining basic haptic primitives.
   */
  playComposition(options: { primitives: HapticPrimitive[] }): Promise<void>;

  /**
   * Immediately halts any currently playing continuous haptics.
   */
  stop(): Promise<void>;

  /**
   * Checks if the device hardware capabilities and OS fully support
   * advanced waveform haptics (like iOS Core Haptics or Android VibrationEffect.Composition/Waveform).
   */
  isSupported(): Promise<{ supported: boolean }>;

  /**
   * Configure the plugin behaviors such as fallback strategies on unsupported OS levels.
   */
  setConfig(options: HapticsComposerConfig): Promise<void>;
}
