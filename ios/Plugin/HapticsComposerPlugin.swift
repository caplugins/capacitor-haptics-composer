import Foundation
import Capacitor
import CoreHaptics

@objc(HapticsComposerPlugin)
public class HapticsComposerPlugin: CAPPlugin {
    
    private var engine: CHHapticEngine?
    private var player: CHHapticPatternPlayer?
    private var fallbackStrategy: String = "fallback"

    override public func load() {
        super.load()
        self.createEngine()
    }

    private func createEngine() {
        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics else { return }
        do {
            engine = try CHHapticEngine()
            try engine?.start()
            
            engine?.stoppedHandler = { reason in
                print("Haptic engine stopped: \\(reason)")
                // Try to restart if needed later
            }
            engine?.resetHandler = { [weak self] in
                print("Haptic engine reset")
                do {
                    try self?.engine?.start()
                } catch {
                    print("Failed to restart the engine: \\(error)")
                }
            }
        } catch {
            print("CHHapticEngine error: \\(error)")
        }
    }

    @objc func setConfig(_ call: CAPPluginCall) {
        if let strategy = call.getString("fallbackStrategy") {
             if strategy == "fallback" || strategy == "ignore" {
                 self.fallbackStrategy = strategy
             }
        }
        call.resolve()
    }

    @objc func isSupported(_ call: CAPPluginCall) {
        let supported = CHHapticEngine.capabilitiesForHardware().supportsHaptics
        call.resolve([
            "supported": supported
        ])
    }

    @objc func stop(_ call: CAPPluginCall) {
        do {
             try player?.stop(atTime: CHHapticTimeImmediate)
             engine?.stop()
        } catch {
             // Ignored
        }
        call.resolve()
    }

    @objc func playPattern(_ call: CAPPluginCall) {
        let patternObj = call.getObject("pattern")
        guard let eventsArr = patternObj?["events"] as? [[String: Any]] else {
            call.resolve()
            return
        }

        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics, let engine = engine else {
            // Handle Fallback
            if self.fallbackStrategy == "fallback" {
                let generator = UINotificationFeedbackGenerator()
                generator.notificationOccurred(.success) // Generic fallback
            }
            call.resolve()
            return
        }

        var hapticEvents: [CHHapticEvent] = []

        for event in eventsArr {
            let typeStr = event["type"] as? String ?? "transient"
            let relativeTime = (event["relativeTimeMs"] as? Double ?? 0.0) / 1000.0
            let duration = (event["durationMs"] as? Double ?? 50.0) / 1000.0
            
            let amplitude = Float(event["amplitude"] as? Double ?? 1.0)
            let sharpness = Float(event["sharpness"] as? Double ?? 0.5)

            let intensityParam = CHHapticEventParameter(parameterID: .hapticIntensity, value: amplitude)
            let sharpnessParam = CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness)

            let eventType: CHHapticEvent.EventType = (typeStr == "continuous") ? .hapticContinuous : .hapticTransient

            let hapticEvent = CHHapticEvent(
                eventType: eventType,
                parameters: [intensityParam, sharpnessParam],
                relativeTime: relativeTime,
                duration: (typeStr == "continuous") ? duration : 0
            )
            hapticEvents.append(hapticEvent)
        }

        do {
            if engine.isRunning == false {
                 try engine.start()
            }
            let pattern = try CHHapticPattern(events: hapticEvents, parameters: [])
            self.player = try engine.makePlayer(with: pattern)
            try self.player?.start(atTime: CHHapticTimeImmediate)
            call.resolve()
        } catch {
            call.reject("Failed to play haptic pattern", error.localizedDescription, error)
        }
    }

    @objc func playComposition(_ call: CAPPluginCall) {
        guard let primitivesArr = call.getArray("primitives", String.self) else {
            call.resolve()
            return
        }

        guard CHHapticEngine.capabilitiesForHardware().supportsHaptics, let engine = engine else {
            if self.fallbackStrategy == "fallback" {
                 let generator = UINotificationFeedbackGenerator()
                 generator.notificationOccurred(.success)
            }
            call.resolve()
            return
        }

        var hapticEvents: [CHHapticEvent] = []
        var currentTime: TimeInterval = 0.0

        for primitive in primitivesArr {
            var intensity: Float = 1.0
            var sharpness: Float = 0.5
            var duration: TimeInterval = 0.1

            switch primitive {
            case "click":
                intensity = 1.0; sharpness = 1.0; duration = 0.05
            case "thud":
                intensity = 1.0; sharpness = 0.1; duration = 0.05
            case "spin":
                intensity = 0.5; sharpness = 0.8; duration = 0.02
            case "quick_rise":
                 intensity = 0.8; sharpness = 0.8; duration = 0.15
            case "slow_rise":
                 intensity = 0.5; sharpness = 0.2; duration = 0.4
            case "quick_fall":
                 intensity = 0.8; sharpness = 0.8; duration = 0.15
            default:
                 break
            }

            let intensityParam = CHHapticEventParameter(parameterID: .hapticIntensity, value: intensity)
            let sharpnessParam = CHHapticEventParameter(parameterID: .hapticSharpness, value: sharpness)

             // For rise/fall we could ideally use continuous but mapping simply to short transient clicks for composition primitive array
            let eventType: CHHapticEvent.EventType = (primitive == "slow_rise" || primitive == "quick_rise" || primitive == "quick_fall") ? .hapticContinuous : .hapticTransient

            let hapticEvent = CHHapticEvent(
                eventType: eventType,
                parameters: [intensityParam, sharpnessParam],
                relativeTime: currentTime,
                duration: (eventType == .hapticContinuous) ? duration : 0
            )
            hapticEvents.append(hapticEvent)
            currentTime += ((eventType == .hapticContinuous) ? duration : 0.05) + 0.05 // short gap
        }

        do {
            if engine.isRunning == false {
                 try engine.start()
            }
            let pattern = try CHHapticPattern(events: hapticEvents, parameters: [])
            self.player = try engine.makePlayer(with: pattern)
            try self.player?.start(atTime: CHHapticTimeImmediate)
            call.resolve()
        } catch {
            call.reject("Failed to play haptic composition", error.localizedDescription, error)
        }
    }
}
