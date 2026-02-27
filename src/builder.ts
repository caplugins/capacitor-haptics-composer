import {
  HapticEventDefinition,
  HapticEventType,
  HapticPattern,
} from './definitions';
import { HapticsComposer } from './plugin';

export interface TransientEventOptions {
  /**
   * Amplitude (0.0 to 1.0): The intensity of the vibration. Default 1.0.
   */
  amplitude?: number;
  /**
   * Sharpness (0.0 to 1.0): The crispness/frequency. Default 0.5.
   */
  sharpness?: number;
}

export interface ContinuousEventOptions {
  /**
   * Amplitude (0.0 to 1.0): The intensity of the vibration. Default 1.0.
   */
  amplitude?: number;
  /**
   * Sharpness (0.0 to 1.0): The crispness/frequency. Default 0.5.
   */
  sharpness?: number;
  /**
   * Duration of the continuous vibration in milliseconds.
   */
  durationMs: number;
}

export class HapticsBuilder {
  private events: HapticEventDefinition[] = [];
  private currentTimeMs: number = 0;

  /**
   * Adds a very short, distinct impact (click, thud) to the timeline.
   */
  public addTransient(options?: TransientEventOptions): this {
    this.events.push({
      type: HapticEventType.TRANSIENT,
      amplitude: options?.amplitude ?? 1.0,
      sharpness: options?.sharpness ?? 0.5,
      relativeTimeMs: this.currentTimeMs,
    });
    // Add a nominal short gap forward to distinguish overlapping sequential clicks
    this.currentTimeMs += 10;
    return this;
  }

  /**
   * Adds a sustained volume of vibration to the timeline.
   */
  public addContinuous(options: ContinuousEventOptions): this {
    this.events.push({
      type: HapticEventType.CONTINUOUS,
      amplitude: options.amplitude ?? 1.0,
      sharpness: options.sharpness ?? 0.5,
      durationMs: options.durationMs,
      relativeTimeMs: this.currentTimeMs,
    });
    this.currentTimeMs += options.durationMs;
    return this;
  }

  /**
   * Advanced: Manually offsets the internal sequential timeline by the given milliseconds.
   * Useful to insert a pause of complete silence between events.
   */
  public addDelay(milliseconds: number): this {
    this.currentTimeMs += milliseconds;
    return this;
  }

  /**
   * Returns the composed pattern payload required by the native plugin methods.
   */
  public build(): HapticPattern {
    return { events: this.events };
  }

  /**
   * Instantly executes the built pattern natively via the plugin.
   */
  public async play(): Promise<void> {
    await HapticsComposer.playPattern({ pattern: this.build() });
  }

  /**
   * Helper that takes multiple isolated builders and merges them to play their
   * events completely simultaneously starting from `relativeTime: 0`.
   */
  public static startTogether(builders: HapticsBuilder[]): HapticsBuilder {
    const parentBuilder = new HapticsBuilder();
    let maxChildTimeline = 0;

    for (const b of builders) {
      const bPayload = b.build();
      for (const event of bPayload.events) {
        parentBuilder.events.push(event);

        let localEndTime = event.relativeTimeMs;
        if (event.type === HapticEventType.CONTINUOUS && event.durationMs) {
          localEndTime += event.durationMs;
        } else {
          localEndTime += 10;
        }

        if (localEndTime > maxChildTimeline) {
          maxChildTimeline = localEndTime;
        }
      }
    }

    // The parent's current time jumps to the end of the longest child
    parentBuilder.currentTimeMs = maxChildTimeline;

    return parentBuilder;
  }
}
