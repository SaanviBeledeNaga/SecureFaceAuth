import { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { useCameraDevice, useCameraPermission } from 'react-native-vision-camera';

export const useCamera = () => {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('front');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    // Request permission if not granted
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  useEffect(() => {
    // Clear sensitive data / stop camera when app goes to background
    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        setIsActive(true);
      } else {
        setIsActive(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return {
    device,
    hasPermission,
    isActive,
  };
};
