import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRootNavigationState, useRouter, useSegments } from 'expo-router';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = {
  id: string;
  name: string;
  email: string;
  role: string | null;
} | null;

type AuthContextType = {
  user: User;
  isLoading: boolean;
  signIn: (userData: NonNullable<User>) => void;
  signOut: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Ce hook sera utilisé pour récupérer le contexte n'importe où
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Hook pour protéger les routes
function useProtectedRoute(user: User, isLoading: boolean) {
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!rootNavigationState?.key) return;
    setIsReady(true);
  }, [rootNavigationState?.key]);

  useEffect(() => {
    if (isLoading || !isReady) return;

    const checkAndRedirect = async () => {
      const publicGroups = ['intro', 'profile-selection', 'login', 'signup', 'role-selection'];
      const currentSegment = segments[0] || '';
      
      const inAuthGroup = publicGroups.includes(currentSegment);

      if (!user && !inAuthGroup) {
        // Redirige vers la page intro (première page)
        router.replace('/intro');
      } else if (user && inAuthGroup) {
        // On récupère le rôle au moment de la redirection pour avoir la valeur la plus récente
        const storedRole = await AsyncStorage.getItem('selectedRole');
        
        if (storedRole === 'coach') {
          router.replace('/(coach-tabs)');
        } else {
          router.replace('/(tabs)');
        }
      }
    };

    checkAndRedirect();
  }, [user, segments, isLoading, isReady]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(false); // Tu pourras le mettre à true au démarrage si tu check Firebase

  // Activation immédiate de la route protégée
  useProtectedRoute(user, isLoading);

  const signIn = (userData: NonNullable<User>) => {
    setUser(userData);
  };

  const signOut = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
