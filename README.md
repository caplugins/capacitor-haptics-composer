# @caplugins/capacitor-haptics-composer

An advanced haptics composer plugin for Capacitor, enabling intricate and custom haptic waveform playback utilizing modern native haptic APIs (Core Haptics on iOS, VibrationEffect on Android).

## Features

- Translate mathematically defined continuous and transient haptic waveforms to the native device layer.
- Granular control over continuous events, specifically vibration intensity (`amplitude`) and frequency/crispness (`sharpness`).
- Support for complex pattern composition natively mapped directly on iOS and Android.
- Graceful fallbacks for older devices that lack advanced Haptic Engine support.

## Installation

> **Not on npm yet.** This plugin is still in development, so the install command below won't work until the first release.

```bash
npm install @caplugins/capacitor-haptics-composer
npx cap sync
```

## Setup & Fallback Configuration

By default, the plugin will attempt to play a standard duration-based vibration (`fallback`) if a complex pattern is requested on a device that doesn't natively support advanced engine configurations (e.g. Android < API 30, or iOS devices without Core Haptics). You can suppress this by setting the config strategy:

```typescript
import { HapticsComposer } from '@caplugins/capacitor-haptics-composer';

// Optionally fail silently rather than falling back to generic vibrations
await HapticsComposer.setConfig({ fallbackStrategy: 'ignore' });
```

## Usage

### 1. Compositing a Custom Pattern

Use `playPattern()` to define exact, complex tactical sensations like ramps, throbs, or pulses.

```typescript
import {
  HapticsComposer,
  HapticEventType,
} from '@caplugins/capacitor-haptics-composer';

const myCustomRamp = {
  events: [
    // A quick preliminary "click"
    {
      type: HapticEventType.TRANSIENT,
      amplitude: 1.0,
      sharpness: 1.0,
      relativeTimeMs: 0,
    },
    // A slowly rising hum starting 50ms later
    {
      type: HapticEventType.CONTINUOUS,
      amplitude: 0.8,
      sharpness: 0.5,
      durationMs: 400,
      relativeTimeMs: 50,
    },
  ],
};

await HapticsComposer.playPattern({ pattern: myCustomRamp });
```

### 2. Playing Basic Primitives

For quicker access to standard building blocks, use `playComposition()`.

```typescript
import {
  HapticsComposer,
  HapticPrimitive,
} from '@caplugins/capacitor-haptics-composer';

// Chain primitives together
await HapticsComposer.playComposition({
  primitives: [
    HapticPrimitive.CLICK,
    HapticPrimitive.SLOW_RISE,
    HapticPrimitive.THUD,
  ],
});
```

### 3. Builder Pattern (Recommended DX)

For a cleaner, fluent developer experience avoiding manual math and arrays, use `HapticsBuilder`:

```typescript
import { HapticsBuilder } from '@caplugins/capacitor-haptics-composer';

const customVibration = new HapticsBuilder()
  .addTransient({ amplitude: 1.0, sharpness: 1.0 }) // Initial click
  .addDelay(50) // Wait 50 milliseconds
  .addContinuous({ amplitude: 0.8, sharpness: 0.5, durationMs: 400 }); // Slow ramp

// Execute natively
await customVibration.play();
```

You can even run overlapping asynchronous patterns exactly simultaneously:

```typescript
const bassDrive = new HapticsBuilder().addContinuous({
  durationMs: 300,
  amplitude: 1.0,
});
const rapidMelody = new HapticsBuilder()
  .addTransient()
  .addDelay(50)
  .addTransient();

HapticsBuilder.startTogether([bassDrive, rapidMelody]).play();
```

### 4. Immediate Halt

Cancel any currently playing continuous events. Critical for when a user interrupts a UI action mid-vibration.

```typescript
import { HapticsComposer } from '@caplugins/capacitor-haptics-composer';

await HapticsComposer.stop();
```

## API

- [`playPattern(...)`](#playpattern)
- [`playComposition(...)`](#playcomposition)
- [`stop()`](#stop)
- [`isSupported()`](#issupported)
- [`setConfig(...)`](#setconfig)

---

## Releasing and Publishing

This project includes an automated GitHub Action for publishing to NPM.

Once your changes are merged to the `main` branch, simply create and publish a new **GitHub Release** (e.g., `v1.0.1`).

The associated GitHub Action (`.github/workflows/npm-publish.yml`) will automatically catch the release event, build the project, and publish the new version to the NPM registry.

**Note**: Ensure that the `NPM_TOKEN` secret is correctly set in your GitHub Repository settings (Settings > Secrets and variables > Actions), and that the `package.json` version has been explicitly bumped before creating the release.
