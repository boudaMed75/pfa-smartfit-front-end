import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SESSION_KEY = 'userSession';
const TOKEN_KEY = 'accessToken';
const ROLE_KEY = 'selectedRole';

export const sessionService = {
  // Save user session
  async saveUserSession(userData: any): Promise<void> {
    if (Platform.OS === 'web') {
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify(userData));
      } catch (e) {
        console.error('Error saving session on web', e);
      }
    } else {
      await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(userData));
    }
  },

  // Get user session
  async getUserSession(): Promise<any | null> {
    try {
      let result = null;
      if (Platform.OS === 'web') {
        result = localStorage.getItem(SESSION_KEY);
      } else {
        result = await SecureStore.getItemAsync(SESSION_KEY);
      }
      return result ? JSON.parse(result) : null;
    } catch (e) {
      console.error('Error getting session', e);
      return null;
    }
  },

  // Delete user session
  async deleteUserSession(): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(SESSION_KEY);
    } else {
      await SecureStore.deleteItemAsync(SESSION_KEY);
    }
  },

  // Save access token
  async saveToken(token: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      await SecureStore.setItemAsync(TOKEN_KEY, token);
    }
  },

  // Get access token
  async getToken(): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(TOKEN_KEY);
    } else {
      return await SecureStore.getItemAsync(TOKEN_KEY);
    }
  },

  // Delete access token
  async deleteToken(): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(TOKEN_KEY);
    } else {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
    }
  },

  // Save selected role
  async saveSelectedRole(role: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(ROLE_KEY, role);
    } else {
      await SecureStore.setItemAsync(ROLE_KEY, role);
    }
  },

  // Get selected role
  async getSelectedRole(): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(ROLE_KEY);
    } else {
      return await SecureStore.getItemAsync(ROLE_KEY);
    }
  }
};
