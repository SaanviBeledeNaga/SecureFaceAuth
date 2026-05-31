import Foundation
import UIKit

@objc(TamperDetectorModule)
class TamperDetectorModule: NSObject {
    
    @objc
    func isDeviceRooted(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        // Jailbreak check
        let isJailbroken = FileManager.default.fileExists(atPath: "/Applications/Cydia.app")
        resolve(isJailbroken)
    }
    
    @objc
    func isDebuggerAttached(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        // Dummy check for iOS debugger
        resolve(false)
    }
    
    @objc
    func isEmulator(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        #if targetEnvironment(simulator)
        resolve(true)
        #else
        resolve(false)
        #endif
    }
    
    @objc
    func detectFrida(_ resolve: RCTPromiseResolveBlock, reject: RCTPromiseRejectBlock) {
        resolve(false)
    }
}
