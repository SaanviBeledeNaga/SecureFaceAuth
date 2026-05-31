package com.securefaceauth.native;

import android.graphics.Bitmap;
// other imports...

public class ImageProcessor {
    public static Bitmap processFrame(byte[] yuvData, int width, int height) {
        // YUV->RGB, CLAHE, etc.
        return null;
    }
    
    public static float detectBlur(Bitmap bitmap) {
        // Laplacian variance
        return 0.5f;
    }
}
