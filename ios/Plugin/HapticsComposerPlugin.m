#import <Foundation/Foundation.h>
#import <Capacitor/Capacitor.h>

// Define the plugin using the CAP_PLUGIN Macro, and
// each method the plugin supports using the CAP_PLUGIN_METHOD macro.
CAP_PLUGIN(HapticsComposerPlugin, "HapticsComposer",
           CAP_PLUGIN_METHOD(playPattern, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(playComposition, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(stop, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(isSupported, CAPPluginReturnPromise);
           CAP_PLUGIN_METHOD(setConfig, CAPPluginReturnPromise);
)
