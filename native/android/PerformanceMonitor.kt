package com.securefaceauth.native;

import android.os.Build;
import android.content.Context;
import android.os.BatteryManager;
import android.content.Intent;
import android.content.IntentFilter;

public class PerformanceMonitor {
    private Context context;

    public PerformanceMonitor(Context context) {
        this.context = context;
    }

    public float getBatteryLevel() {
        IntentFilter ifilter = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
        Intent batteryStatus = context.registerReceiver(null, ifilter);
        if (batteryStatus != null) {
            int level = batteryStatus.getIntExtra(BatteryManager.EXTRA_LEVEL, -1);
            int scale = batteryStatus.getIntExtra(BatteryManager.EXTRA_SCALE, -1);
            return level / (float) scale;
        }
        return -1.0f;
    }
    
    public boolean isBatteryCharging() {
        IntentFilter ifilter = new IntentFilter(Intent.ACTION_BATTERY_CHANGED);
        Intent batteryStatus = context.registerReceiver(null, ifilter);
        if (batteryStatus != null) {
            int status = batteryStatus.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
            return status == BatteryManager.BATTERY_STATUS_CHARGING ||
                   status == BatteryManager.BATTERY_STATUS_FULL;
        }
        return false;
    }

    public String getThermalState() {
        // In Android 10+ PowerManager.getCurrentThermalStatus() can be used
        // Dummy implementation for now
        return "nominal";
    }
}
