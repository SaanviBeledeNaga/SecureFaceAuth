import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './navigation/AppNavigator';
import { powerModeManager } from '../modes/PowerModeManager';

const App = () => {
  useEffect(() => {
    // Start power mode monitoring
    powerModeManager.startMonitoring();
    
    return () => {
      powerModeManager.stopMonitoring();
    };
  }, []);

  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
};

export default App;
