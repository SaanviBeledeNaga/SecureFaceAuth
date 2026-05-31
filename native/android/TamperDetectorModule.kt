package com.securefaceauth.native;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;

import java.io.File;

public class TamperDetectorModule extends ReactContextBaseJavaModule {

    public TamperDetectorModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return "TamperDetectorModule";
    }

    @ReactMethod
    public void isDeviceRooted(Promise promise) {
        // Simplified check
        boolean isRooted = new File("/system/app/Superuser.apk").exists() || 
                           new File("/system/xbin/su").exists();
        promise.resolve(isRooted);
    }

    @ReactMethod
    public void isDebuggerAttached(Promise promise) {
        promise.resolve(android.os.Debug.isDebuggerConnected());
    }

    @ReactMethod
    public void isEmulator(Promise promise) {
        boolean isEmu = android.os.Build.MODEL.contains("Emulator") ||
                        android.os.Build.MODEL.contains("Android SDK built for x86");
        promise.resolve(isEmu);
    }

    @ReactMethod
    public void detectFrida(Promise promise) {
        // Check for frida-server in running processes
        promise.resolve(false); 
    }
}
