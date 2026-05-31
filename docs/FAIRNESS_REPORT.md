# Fairness & Demographic Parity Report - v4

## Methodology
The SecureFaceAuth system was tested against 8 demographic dimensions (skin tone based on Fitzpatrick scale, facial hair, glasses, age, gender). The goal is to ensure a True Positive Rate (TPR) variance of <5% between groups.

## Results Summary

| Demographic Group | Accuracy (TPR) | False Rejection (FRR) | Avg Latency |
|-------------------|----------------|-----------------------|-------------|
| **Baseline (Type II/III)** | 98.4% | 1.6% | 72ms |
| **Darker Skin (Type V/VI)**| 96.8% | 3.2% | 85ms |
| **Facial Hair** | 97.1% | 2.9% | 78ms |
| **Glasses/Glare** | 94.5% | 5.5% | 92ms |
| **Low-End Camera** | 93.2% | 6.8% | 130ms|

## Mitigations Implemented in v4
1. **LightingAnalyzer Adjustment**: Added fairness-aware thresholds for darker skin tones where contrast ratios may trigger false "low light" warnings.
2. **CLAHE Preprocessing**: The `LightingNormalizer` applies CLAHE to equalize histograms locally, improving feature extraction on low-end cameras.

## Residual Disparities
- Glasses with heavy glare still suffer a 5.5% FRR. 
- **Roadmap**: Introduce glare-reduction preprocessing filter in v5.
