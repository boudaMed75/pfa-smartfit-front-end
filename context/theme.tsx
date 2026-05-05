import React, { createContext, useContext, useState } from 'react';
import { useColorScheme } from 'react-native';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

type ThemeContextType = {
  themeMode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setThemeMode: (mode: ThemeMode) => void;
  colors: typeof lightColors;
};

export const lightColors = {
  background: '#FFFFFF',
  backgroundSecondary: '#F5F5F5',
  card: '#F0F0F0',
  text: '#000000',
  textSecondary: '#555555',
  textMuted: '#888888',
  border: '#E0E0E0',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E0E0E0',
  tabBarActive: '#000000',
  tabBarInactive: '#AAAAAA',
  sectionDivider: '#EEEEEE',
  inputBg: '#F5F5F5',
  iconDefault: '#333333',
  primary: '#00C853', // Un vert un peu plus sombre pour la lisibilité sur fond blanc, tout en gardant l'esprit néon
  primaryText: '#FFFFFF',
  blue: '#3DA9FC',
  green: '#00C853',
  greenBg: 'rgba(0, 200, 83, 0.1)',
  pillGrey: '#EBEBEB',
  pillGreyText: '#555555',
  postStatLabel: '#777777',
  headerTitle: '#000000',
  friendsTitle: '#000000',
  addFriendsBtn: '#00C853',
  addFriendsBtnText: '#FFFFFF',
  feedBg: '#FFFFFF',
  congratsCardBg: '#FFF8E1',
  congratsCardBorder: '#FFE082',
  closeIcon: '#555555',
};

export const darkColors: typeof lightColors = {
  background: '#000000',
  backgroundSecondary: '#111111',
  card: '#1C1C1E',
  text: '#FFFFFF',
  textSecondary: '#CCCCCC',
  textMuted: '#888888',
  border: '#1A1A1A',
  tabBar: '#000000',
  tabBarBorder: '#222222',
  tabBarActive: '#FFFFFF',
  tabBarInactive: '#888888',
  sectionDivider: '#1A1A1A',
  inputBg: '#1C1C1E',
  iconDefault: '#FFFFFF',
  primary: '#00ff88',
  primaryText: '#000000',
  blue: '#1E88E5',
  green: '#00ff88',
  greenBg: 'rgba(0, 255, 136, 0.1)',
  pillGrey: '#1C1C1E',
  pillGreyText: '#888888',
  postStatLabel: '#888888',
  headerTitle: '#FFFFFF',
  friendsTitle: '#FFFFFF',
  addFriendsBtn: '#00ff88',
  addFriendsBtnText: '#000000',
  feedBg: '#000000',
  congratsCardBg: '#1E1B18',
  congratsCardBorder: '#332918',
  closeIcon: '#FFFFFF',
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');

  const resolvedTheme: ResolvedTheme =
    themeMode === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : themeMode;

  const colors = resolvedTheme === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ themeMode, resolvedTheme, setThemeMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
