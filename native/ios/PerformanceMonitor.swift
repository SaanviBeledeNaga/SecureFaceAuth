import Foundation
import UIKit

@objc(PerformanceMonitor)
class PerformanceMonitor: NSObject {
    
    @objc
    func getBatteryLevel(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        UIDevice.current.isBatteryMonitoringEnabled = true
        let level = UIDevice.current.batteryLevel
        resolve(level)
    }
    
    @objc
    func isBatteryCharging(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        UIDevice.current.isBatteryMonitoringEnabled = true
        let state = UIDevice.current.batteryState
        resolve(state == .charging || state == .full)
    }
    
    @objc
    func getThermalState(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        let state = ProcessInfo.processInfo.thermalState
        switch state {
        case .nominal:
            resolve("nominal")
        case .fair:
            resolve("fair")
        case .serious:
            resolve("serious")
        case .critical:
            resolve("critical")
        @unknown default:
            resolve("nominal")
        }
    }
}
