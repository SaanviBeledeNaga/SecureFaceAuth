import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '../../screens/SplashScreen';
import { AuthenticationScreen } from '../../screens/AuthenticationScreen';
import { RegistrationScreen } from '../../screens/RegistrationScreen';
import { SystemModeScreen } from '../../screens/SystemModeScreen';
import { PrivacyDashboard } from '../../screens/PrivacyDashboard';
import { ValidationResultsScreen } from '../../screens/ValidationResultsScreen';
import { ThreatDemoScreen } from '../../screens/ThreatDemoScreen';
import { DiagnosticsConsole } from '../../screens/DiagnosticsConsole';
import { BenchmarkDashboard } from '../../screens/BenchmarkDashboard';
import { AdminDiagnosticsScreen } from '../../screens/AdminDiagnosticsScreen';
import { HomeScreen } from '../../screens/HomeScreen';
import { EnrollmentScreen } from '../../screens/EnrollmentScreen';
import { PendingSyncScreen } from '../../screens/PendingSyncScreen';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Auth" component={AuthenticationScreen} />
        <Stack.Screen name="Registration" component={RegistrationScreen} />
        <Stack.Screen name="Enrollment" component={EnrollmentScreen} />
        <Stack.Screen name="PendingSync" component={PendingSyncScreen} />
        <Stack.Screen name="SystemMode" component={SystemModeScreen} />
        <Stack.Screen name="Privacy" component={PrivacyDashboard} />
        <Stack.Screen name="Validation" component={ValidationResultsScreen} />
        <Stack.Screen name="ThreatDemo" component={ThreatDemoScreen} />
        <Stack.Screen name="Diagnostics" component={DiagnosticsConsole} />
        <Stack.Screen name="BenchmarkDashboard" component={BenchmarkDashboard} />
        <Stack.Screen name="AdminDiagnostics" component={AdminDiagnosticsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
