import { ModelManager } from './ModelManager';

export class MobileFaceNet {
  static readonly MODEL_VERSION = 'v1.0.0';
  static readonly EMBEDDING_DIMENSION = 128;

  static async extractEmbedding(alignedFaceBuffer: ArrayBuffer): Promise<Float32Array> {
    const model = ModelManager.getMobileFaceNet();
    if (!model) {
      throw new Error('MobileFaceNet model is not loaded. Make sure loadModels has completed successfully.');
    }

    if (!(alignedFaceBuffer instanceof ArrayBuffer)) {
      throw new Error('MobileFaceNet: alignedFaceBuffer must be an ArrayBuffer of float32 RGB pixels (112×112×3).');
    }

    // Run real-time native TFLite inference on the pre-processed float32 tensor
    const outputs = await model.run([alignedFaceBuffer]);
    const embedding = new Float32Array(outputs[0]);

    return this.l2Normalize(embedding);
  }

  private static l2Normalize(vec: Float32Array): Float32Array {
    let sum = 0;
    for (let i = 0; i < vec.length; i++) {
      sum += vec[i] * vec[i];
    }
    const norm = Math.sqrt(sum);
    for (let i = 0; i < vec.length; i++) {
      vec[i] /= norm;
    }
    return vec;
  }
}
