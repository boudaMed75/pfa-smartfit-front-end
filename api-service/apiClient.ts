import axios, { AxiosInstance } from 'axios';
import { Platform } from 'react-native';
import { sessionService } from '@/services/sessionService';
import { globalEventBus } from '@/utils/EventEmitter';
import NetInfo from '@react-native-community/netinfo';
import { resolveApiBaseUrl } from './networkConfig';

// -----------------------------------------------------------
// Custom Error Classes
// -----------------------------------------------------------
export class NetworkError extends Error {
  constructor(message: string = "Aucune connexion trouvée. Veuillez vérifier votre réseau.") {
    super(message);
    this.name = "NetworkError";
  }
}

export class AuthError extends Error {
  constructor(message: string = "Session expirée. Veuillez vous reconnecter.") {
    super(message);
    this.name = "AuthError";
  }
}

export class ApiError extends Error {
  public status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const BASE_URL = resolveApiBaseUrl();

// Unified error handler for axios responses
const errorHandler = (error: any) => {
  let serverMessage = "Une erreur inattendue s'est produite.";
  let customError: Error = error;
  
  if (error.message === 'Network Error' || error.code === 'ECONNABORTED' || (error.request && !error.response)) {
    // Puisque le request interceptor a déjà vérifié la connexion internet, 
    // si on arrive ici, c'est le serveur qui ne répond pas.
    serverMessage = "Le serveur est occupé, réessayez dans quelques minutes.";
    customError = new NetworkError(serverMessage);
    globalEventBus.emit('SHOW_NETWORK_MODAL', { type: 'SERVER_BUSY', message: serverMessage });
  } else if (error.response) {
    const status = error.response.status;
    serverMessage = error.response.data?.message || error.response.data?.error || `Erreur serveur (${status})`;

    if (status === 401) {
      customError = new AuthError(serverMessage);
      globalEventBus.emit('FORCE_LOGOUT', serverMessage);
      globalEventBus.emit('SHOW_ERROR_TOAST', "Votre session a expiré.");
    } else {
      customError = new ApiError(serverMessage, status);
      globalEventBus.emit('SHOW_ERROR_TOAST', serverMessage);
    }
  } else {
    // Erreur de configuration de la requête
    serverMessage = error.message;
    globalEventBus.emit('SHOW_ERROR_TOAST', serverMessage);
  }
  
  // Attach unified message to original error for backward compatibility
  error.serverMessage = serverMessage;
  
  // Reject with the custom error to allow calling code to handle it specifically if needed
  return Promise.reject(customError);
};

// -----------------------------------------------------------
// Network Check Interceptor
// -----------------------------------------------------------
const checkNetworkConnection = async (config: any) => {
  const state = await NetInfo.fetch();
  if (!state.isConnected) {
    const message = "Aucune connexion internet trouvée.";
    globalEventBus.emit('SHOW_NETWORK_MODAL', { type: 'OFFLINE', message });
    return Promise.reject(new NetworkError(message));
  }
  return config;
};

// -----------------------------------------------------------
// 1. Public API Client (No authentication token required)
// -----------------------------------------------------------
export const publicApi: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

publicApi.interceptors.request.use(async (config) => {
  config.baseURL = resolveApiBaseUrl();
  return checkNetworkConnection(config);
}, (error) => Promise.reject(error));
publicApi.interceptors.response.use((response) => response, errorHandler);

// -----------------------------------------------------------
// 2. Authenticated API Client (Injects JWT token)
// -----------------------------------------------------------
export const authApi: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

authApi.interceptors.request.use(
  async (config) => {
    config.baseURL = resolveApiBaseUrl();
    // Check network first
    await checkNetworkConnection(config);
    
    try {
      const token = await sessionService.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Error fetching token for authApi request', e);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

authApi.interceptors.response.use((response) => response, errorHandler);
