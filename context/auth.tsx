import { useRootNavigationState, useRouter, useSegments } from 'expo-router';
import { sessionService } from '@/services/sessionService';
import React, { createContext, useContext, useEffect, useState } from 'react';

type User = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  accessToken?: string;
  isCoach?: boolean;
  coachProfileStatus?: string | null;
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
      const publicGroups = ['auth', 'misc', 'onboarding'];
      const currentSegment = segments[0] || '';
      const inAuthGroup = publicGroups.includes(currentSegment);

      if (!user && !inAuthGroup) {
        router.replace('/auth/welcome');
      } else if (user && inAuthGroup) {
        router.replace('/(tabs)');
      }
    };

    const timeoutId = setTimeout(checkAndRedirect, 1);
    return () => clearTimeout(timeoutId);
  }, [user, segments, isLoading, rootNavigationState?.key]);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Vérifier si une session existe au lancement de l'application
    const loadSession = async () => {
      try {
        const storedUser = await sessionService.getUserSession();
        if (storedUser) {
          setUser(storedUser);
        }
      } catch (e) {
        console.error('Failed to load session', e);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadSession();
  }, []);

  useProtectedRoute(user, isLoading);

  const signIn = async (userData: NonNullable<User>) => {
    setUser(userData);
    // Sauvegarder le token JWT et les infos utilisateur de manière sécurisée pour persister entre les sessions
    if (userData.accessToken) {
      await sessionService.saveToken(userData.accessToken);
    }
    await sessionService.saveUserSession(userData);
  };

  const signOut = async () => {
    setUser(null);
    await sessionService.deleteToken();
    await sessionService.deleteUserSession();
  };

  // Méthode pour récupérer le token de manière sécurisée
  const getToken = async (): Promise<string | null> => {
    if (user?.accessToken) return user.accessToken;
    return await sessionService.getToken();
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
