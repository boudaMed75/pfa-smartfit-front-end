import { useEffect } from 'react';
import { Colors } from '@/constants/theme';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { Poppins_700Bold } from '@expo-google-fonts/poppins/700Bold';
import 'react-native-reanimated';

import { AuthProvider } from '@/context/auth';
import { ThemeProvider as AppThemeProvider, useTheme } from '@/context/theme';

// Empêche l'écran de démarrage de se cacher automatiquement
SplashScreen.preventAutoHideAsync();

const FitSphereTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: Colors.dark.primary,
    background: Colors.dark.background,
    card: Colors.dark.backgroundSecondary,
    text: Colors.dark.text,
    border: Colors.dark.glassBorder,
    notification: Colors.dark.primary,
  },
};

export const unstable_settings = {
  anchor: '(tabs)',
};

function AppInner() {
  const { resolvedTheme } = useTheme();
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="intro" />
        <Stack.Screen name="profile-selection" />
        <Stack.Screen name="login" />
        <Stack.Screen name="login1" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="(coach-tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="role-selection" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal', headerShown: true }} />
        <Stack.Screen name="history" />
        <Stack.Screen name="goals" />
        <Stack.Screen name="progression" />
        <Stack.Screen name="nutrition-advice" />
        <Stack.Screen name="settings" />
        <Stack.Screen name="theme" />
        <Stack.Screen name="measure-detail" />
        <Stack.Screen name="workout-detail" />
        <Stack.Screen name="workout-player"  options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="workout-session" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="muscle-exercises" />
      </Stack>
      <StatusBar style={resolvedTheme === 'light' ? 'dark' : 'light'} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <ThemeProvider value={FitSphereTheme}>
      <AppThemeProvider>
        <AuthProvider>
          <AppInner />
        </AuthProvider>
      </AppThemeProvider>
    </ThemeProvider>
  );
}
