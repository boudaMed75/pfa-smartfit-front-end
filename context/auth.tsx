import { useRouter, useSegments, useRootNavigationState } from 'expo-router';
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

  useEffect(() => {
    if (isLoading) return;
    if (!rootNavigationState?.key) return; // Attend que le Root Layout soit monté

    const inAuthGroup = segments[0] === 'login' || segments[0] === 'signup' || segments[0] === 'onboarding' || segments[0] === 'role-selection';

    const navigate = () => {
      if (
        // Si l'utilisateur n'est pas connecté et n'est pas déjà sur une page d'auth
        !user &&
        !inAuthGroup
      ) {
        // Redirige vers la page d'accueil (login/onboarding)
        router.replace('/login');
      } else if (user && inAuthGroup) {
        if (user.role) {
          // Utilisateur complet -> Go Home
          router.replace('/(tabs)');
        } else if (segments[0] === 'login' || segments[0] === 'signup') {
          // Utilisateur connecté mais sans rôle, redirigé depuis login/signup
          router.replace('/onboarding');
        }
        // Sinon, on le laisse sur /onboarding ou /role-selection
      }
    };

    // Use a short timeout to ensure the navigation container is fully ready
    // to avoid "assertIsReady" Expo Router errors on initial load.
    const timeoutId = setTimeout(navigate, 0);
    return () => clearTimeout(timeoutId);
  }, [user, segments, isLoading, rootNavigationState?.key]);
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
