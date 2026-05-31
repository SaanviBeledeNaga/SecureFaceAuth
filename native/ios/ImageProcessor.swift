import Foundation
import UIKit
import CoreImage

@objc(ImageProcessor)
class ImageProcessor: NSObject {
    @objc
    static func processFrame(pixelBuffer: CVPixelBuffer) -> UIImage? {
        // CoreImage processing, YUV->RGB, CLAHE
        return nil
    }
    
    @objc
    static func detectBlur(image: UIImage) -> Float {
        // Laplacian variance calculation via MPS or CoreImage
        return 0.5
    }
}
