import { StyleSheet, Platform } from 'react-native';
import { Colors, Fonts } from './theme';

export const globalStyles = StyleSheet.create({
  // Layouts
  root: {
    flex: 1,
    backgroundColor: '#000000', // Ou Colors.dark.background si vous unifiez
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Boutons
  primaryButton: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#000000',
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  secondaryButtonText: {
    color: '#888888',
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  
  // Typographie standard
  titleLarge: {
    color: '#FFFFFF',
    fontSize: 42,
    fontFamily: Fonts.bold,
    lineHeight: 52,
  },
  titleMedium: {
    color: '#FFFFFF',
    fontSize: 28,
    fontFamily: Fonts.bold,
    marginBottom: 10,
  },
  subtitle: {
    color: '#CCCCCC',
    fontSize: 16,
    fontFamily: Fonts.regular,
  },
  bodyText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: Fonts.regular,
  },
  
  // Espacements et conteneurs
  actionContainer: {
    gap: 20,
    marginBottom: 20,
    width: '100%',
  },
  safeAreaBottom: {
    paddingBottom: Platform.OS === 'ios' ? 10 : 30,
    paddingHorizontal: 30,
  }
});
