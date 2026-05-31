# STRIDE Threat Model - SecureFaceAuth v4

## Overview
This document analyzes the threat model for the SecureFaceAuth system using the STRIDE methodology.

## S - Spoofing
- **Threat**: Attacker presents a printed photo or replay video.
- **Mitigation**: Active liveness challenges (blink/smile), TextureAnalyzer (paper detection), TemporalMotionAnalyzer.
- **Residual Risk**: High-fidelity 3D masks. Mitigated by `QualityGate` depth checks and `SystemMode` escalation.

## T - Tampering
- **Threat**: Attacker roots device to bypass ML pipeline or inject frames.
- **Mitigation**: `TamperDetector` (Root/Jailbreak/Frida), `CameraIntegrityValidator` (frame replays).
- **Residual Risk**: Advanced kernel-level rootkits.

## R - Repudiation
- **Threat**: User denies authenticating.
- **Mitigation**: `EventChainService` cryptographically links attendance logs. `SyncAuditLogger`.
- **Residual Risk**: Local database destruction before sync. Mitigated by idempotency keys on server.

## I - Information Disclosure
- **Threat**: Extraction of user embeddings from disk.
- **Mitigation**: AES-256-GCM encryption (`EncryptionService`) with keys bound to hardware Keystore/Secure Enclave.
- **Residual Risk**: Hardware exploitation (e.g. cold boot attack).

## D - Denial of Service
- **Threat**: Attacker spams the camera with fast faces to exhaust RAM/Battery.
- **Mitigation**: `InferenceScheduler` (back-pressure), `PowerModeManager` (thermal throttling), `RateLimiter` (lockout).
- **Residual Risk**: Battery depletion. Mitigated by auto `BatterySaver` mode.

## E - Elevation of Privilege
- **Threat**: Modifying the local database to change a user's role to Admin.
- **Mitigation**: SQLCipher database encryption. Payload HMAC signing (`PayloadSigner`) ensures server rejects tampered offline edits.
- **Residual Risk**: Compromised Admin credentials.
