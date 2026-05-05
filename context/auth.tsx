import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRootNavigationState, useRouter, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  accessToken?: string;
} | null;

type AuthContextType = {
  user: User;
  isLoading: boolean;
  signIn: (userData: NonNullable<User>) => void;
  signOut: () => void;
  getToken: () => Promise<string | null>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

function useProtectedRoute(user: User, isLoading: boolean) {
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    if (isLoading || !rootNavigationState?.key) return;

    const checkAndRedirect = async () => {
      const publicGroups = ['intro', 'welcome', 'profile-selection', 'login', 'login1', 'signup', 'role-selection', 'onboarding'];
      const currentSegment = segments[0] || '';
      const inAuthGroup = publicGroups.includes(currentSegment);

      if (!user && !inAuthGroup) {
        router.replace('/welcome');
      } else if (user && inAuthGroup) {
        const storedRole = await AsyncStorage.getItem('selectedRole');

        if (user.role === 'admin' || storedRole === 'coach') {
          router.replace('/(coach-tabs)');
        } else {
          router.replace('/(tabs)');
        }
      }
    };

    const timeoutId = setTimeout(checkAndRedirect, 1);
    return () => clearTimeout(timeoutId);
  }, [user, segments, isLoading, rootNavigationState?.key]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(false);

  useProtectedRoute(user, isLoading);

  const signIn = async (userData: NonNullable<User>) => {
    setUser(userData);
    // Sauvegarder le token JWT dans AsyncStorage pour persister entre les sessions
    if (userData.accessToken) {
      await AsyncStorage.setItem('accessToken', userData.accessToken);
    }
  };

  const signOut = async () => {
    setUser(null);
    await AsyncStorage.removeItem('accessToken');
  };

  // Méthode pour récupérer le token (depuis l'état ou AsyncStorage)
  const getToken = async (): Promise<string | null> => {
    if (user?.accessToken) return user.accessToken;
    return await AsyncStorage.getItem('accessToken');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signOut,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
