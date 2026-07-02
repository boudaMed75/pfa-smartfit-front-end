import Constants from 'expo-constants';
import { Platform } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const DEFAULT_API_PORT = process.env.EXPO_PUBLIC_API_PORT || '9000';

export let dynamicApiUrl: string | null = null;

export const loadCustomApiUrl = async () => {
  try {
    dynamicApiUrl = await AsyncStorage.getItem('CUSTOM_API_URL');
  } catch (e) {
    console.error('Failed to load CUSTOM_API_URL', e);
  }
};

export const setCustomApiUrl = async (url: string | null) => {
  dynamicApiUrl = url;
  if (url) {
    await AsyncStorage.setItem('CUSTOM_API_URL', url);
  } else {
    await AsyncStorage.removeItem('CUSTOM_API_URL');
  }
};

function getExpoDevHost(): string | null {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    (Constants.manifest as { debuggerHost?: string } | null)?.debuggerHost;

  if (!hostUri) return null;

  return hostUri.split(':')[0] || null;
}

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

export function resolveApiBaseUrl(): string {
  if (dynamicApiUrl) {
    return stripTrailingSlash(dynamicApiUrl);
  }
  
  if (process.env.EXPO_PUBLIC_API_URL) {
    return stripTrailingSlash(process.env.EXPO_PUBLIC_API_URL);
  }

  const expoHost = getExpoDevHost();

  if (expoHost) {
    return `http://${expoHost}:${DEFAULT_API_PORT}`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_API_PORT}`;
  }

  return `http://localhost:${DEFAULT_API_PORT}`;
}

export function resolveWebSocketUrl(path: string = '/ws-messaging'): string {
  if (dynamicApiUrl) {
    return `${stripTrailingSlash(dynamicApiUrl).replace(/^http/, 'ws')}${path}`;
  }

  if (process.env.EXPO_PUBLIC_WS_URL) {
    return process.env.EXPO_PUBLIC_WS_URL;
  }

  return `${resolveApiBaseUrl().replace(/^http/, 'ws')}${path}`;
}
