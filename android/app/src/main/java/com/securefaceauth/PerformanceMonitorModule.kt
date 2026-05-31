package com.securefaceauth

import android.app.ActivityManager
import android.content.Context
import android.os.BatteryManager
import android.content.Intent
import android.content.IntentFilter
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class PerformanceMonitorModule(private val reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "PerformanceMonitor"
    }

    @ReactMethod
    fun getMetrics(promise: Promise) {
        val activityManager = reactContext.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
        val memoryInfo = ActivityManager.MemoryInfo()
        activityManager.getMemoryInfo(memoryInfo)
        
        val availableMemMb = memoryInfo.availMem / 1048576L
        val totalMemMb = memoryInfo.totalMem / 1048576L

        val batteryStatus: Intent? = IntentFilter(Intent.ACTION_BATTERY_CHANGED).let { ifilter ->
            reactContext.registerReceiver(null, ifilter)
        }
        
        val temp = batteryStatus?.getIntExtra(BatteryManager.EXTRA_TEMPERATURE, -1) ?: -1
        val temperatureC = temp / 10.0

        promise.resolve(
            """
            {
                "availableMemoryMb": $availableMemMb,
                "totalMemoryMb": $totalMemMb,
                "batteryTempC": $temperatureC,
                "isLowMemory": ${memoryInfo.lowMemory}
            }
            """.trimIndent()
        )
    }
}
