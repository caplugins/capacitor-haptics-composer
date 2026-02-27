package com.caplugins.hapticscomposer;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@CapacitorPlugin(name = "HapticsComposer")
public class HapticsComposerPlugin extends Plugin {

    private String fallbackStrategy = "fallback"; // "fallback" or "ignore"

    private Vibrator getVibrator() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vibratorManager = (VibratorManager) getContext().getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            return vibratorManager != null ? vibratorManager.getDefaultVibrator() : null;
        } else {
            return (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
        }
    }

    @PluginMethod
    public void setConfig(PluginCall call) {
        String strategy = call.getString("fallbackStrategy");
        if (strategy != null && (strategy.equals("fallback") || strategy.equals("ignore"))) {
            fallbackStrategy = strategy;
        }
        call.resolve();
    }

    @PluginMethod
    public void isSupported(PluginCall call) {
        JSObject ret = new JSObject();
        boolean supported = false;
        
        Vibrator vibrator = getVibrator();
        if (vibrator != null && vibrator.hasVibrator()) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                if (vibrator.hasAmplitudeControl()) {
                    supported = true;
                }
            }
        }
        ret.put("supported", supported);
        call.resolve(ret);
    }

    @PluginMethod
    public void playPattern(PluginCall call) {
        Vibrator vibrator = getVibrator();
        if (vibrator == null || !vibrator.hasVibrator()) {
            call.resolve();
            return;
        }

        JSObject pattern = call.getObject("pattern");
        if (pattern == null) {
            call.reject("Must provide pattern object");
            return;
        }

        JSArray events = pattern.getJSArray("events");
        if (events == null || events.length() == 0) {
            call.resolve();
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vibrator.hasAmplitudeControl()) {
            try {
                // Calculate max time
                long maxTime = 0;
                for (int i = 0; i < events.length(); i++) {
                    JSONObject event = events.getJSONObject(i);
                    long relTime = event.optLong("relativeTimeMs", 0);
                    long duration = event.optLong("durationMs", 50);
                    String type = event.optString("type", "transient");

                    long endTime = relTime + (type.equals("transient") ? 50 : duration);
                    if (endTime > maxTime) {
                        maxTime = endTime;
                    }
                }

                if (maxTime == 0) {
                    call.resolve();
                    return;
                }

                // Sample timeline array: one point every 10ms
                int intervalMs = 10;
                int numSteps = (int) Math.ceil((double) maxTime / intervalMs) + 1;
                long[] timings = new long[numSteps];
                int[] amplitudes = new int[numSteps];

                // Initialize timings
                Arrays.fill(timings, intervalMs);

                // Initialize amplitudes array with max values computed from events
                for (int i = 0; i < events.length(); i++) {
                    JSONObject event = events.getJSONObject(i);
                    long relTime = event.optLong("relativeTimeMs", 0);
                    long duration = event.optLong("durationMs", 50);
                    double amp = event.optDouble("amplitude", 1.0);
                    String type = event.optString("type", "transient");

                    if (type.equals("transient")) {
                        duration = 10; // short snap
                    }

                    int startStep = (int) (relTime / intervalMs);
                    int endStep = (int) ((relTime + duration) / intervalMs);

                    int intAmp = Math.max(1, Math.min(255, (int) (amp * 255)));

                    for(int step = startStep; step <= endStep && step < numSteps; step++) {
                        if (intAmp > amplitudes[step]) {
                            amplitudes[step] = intAmp;
                        }
                    }
                }

                VibrationEffect effect = VibrationEffect.createWaveform(timings, amplitudes, -1);
                vibrator.vibrate(effect);
                
            } catch (JSONException e) {
                call.reject("Error parsing pattern data", e);
                return;
            }
        } else {
            // Fallback
            if (fallbackStrategy.equals("fallback")) {
                try {
                     long maxTime = 0;
                     for (int i = 0; i < events.length(); i++) {
                         JSONObject event = events.getJSONObject(i);
                         long relTime = event.optLong("relativeTimeMs", 0);
                         long endTime = relTime + event.optLong("durationMs", 50);
                         if (endTime > maxTime) maxTime = endTime;
                     }
                     if (maxTime > 0) {
                         vibrator.vibrate(maxTime);
                     }
                } catch (Exception e) {}
            }
        }
        call.resolve();
    }

    @PluginMethod
    public void playComposition(PluginCall call) {
        Vibrator vibrator = getVibrator();
        if (vibrator == null || !vibrator.hasVibrator()) {
            call.resolve();
            return;
        }

        JSArray primitivesArr = call.getArray("primitives");
        if (primitivesArr == null || primitivesArr.length() == 0) {
            call.resolve();
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            try {
                 VibrationEffect.Composition composition = VibrationEffect.startComposition();
                 for (int i = 0; i < primitivesArr.length(); i++) {
                     String primitiveKey = primitivesArr.getString(i);
                     int effectId = VibrationEffect.EFFECT_CLICK;
                     switch (primitiveKey) {
                         case "click": effectId = VibrationEffect.EFFECT_CLICK; break;
                         case "thud": effectId = VibrationEffect.EFFECT_HEAVY_CLICK; break;
                         case "spin": effectId = VibrationEffect.EFFECT_TICK; break;
                         case "quick_rise": effectId = VibrationEffect.EFFECT_DOUBLE_CLICK; break;
                     }
                     composition.addPrimitive(effectId, 1.0f, 0);
                 }
                 vibrator.vibrate(composition.compose());
            } catch (Exception e) {
                 call.reject("Error playing composition", e);
                 return;
            }
        } else {
             if (fallbackStrategy.equals("fallback")) {
                 vibrator.vibrate(primitivesArr.length() * 50L);
             }
        }
        call.resolve();
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Vibrator vibrator = getVibrator();
        if (vibrator != null) {
            vibrator.cancel();
        }
        call.resolve();
    }
}
