import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  AuthenticationResponseDTO, 
  RegisterRequestDTO, 
  LoginRequestDTO, 
  ChangePasswordRequestDTO, 
  UpdateProfileRequestDTO, 
  RefreshTokenRequestDTO,
  OnboardingRegisterRequestDTO,
} from '../../models/auth';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
const API_URL = `${BASE_URL}/api/v1/auth`;

// Configuration d'une instance Axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter automatiquement le token JWT si disponible
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Service pour l'authentification et la gestion des utilisateurs utilisant Axios
 */
export const authService = {
  /**
   * Créer un nouveau compte (Register)
   */
  register: async (request: RegisterRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await api.post<AuthenticationResponseDTO>('/register', request);
    return response.data;
  },

  /**
   * Créer un nouveau compte via le flow Onboarding
   */
  registerOnboarding: async (request: OnboardingRegisterRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await api.post<AuthenticationResponseDTO>('/register-onboarding', request);
    return response.data;
  },

  /**
   * Authentifier un utilisateur (Login)
   */
  login: async (request: LoginRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await api.post<AuthenticationResponseDTO>('/login', request);
    return response.data;
  },

  /**
   * Changer le mot de passe
   */
  changePassword: async (userId: string, request: ChangePasswordRequestDTO): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      '/change-password', 
      request, 
      {
        params: { userId }
      }
    );
    return response.data;
  },

  /**
   * Réinitialiser le mot de passe (Forgot password)
   */
  resetPassword: async (email: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>('/reset-password', { email });
    return response.data;
  },

  /**
   * Mettre à jour le profil
   */
  updateProfile: async (userId: string, request: UpdateProfileRequestDTO): Promise<any> => {
    const response = await api.put<any>(
      `/profile/${userId}`, 
      request
    );
    return response.data;
  },

  /**
   * Rafraîchir le token
   */
  refreshToken: async (request: RefreshTokenRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await api.post<AuthenticationResponseDTO>('/refresh-token', request);
    return response.data;
  },

  /**
   * Vérifier si un email existe
   */
  checkEmail: async (email: string): Promise<{ exists: boolean }> => {
    const response = await api.get<{ exists: boolean }>('/check-email', {
      params: { email }
    });
    return response.data;
  },

  /**
   * Obtenir le profil utilisateur
   */
  getUserProfile: async (userId: string): Promise<any> => {
    const response = await api.get<any>(`/profile/${userId}`);
    return response.data;
  },

  /**
   * Supprimer le compte
   */
  deleteAccount: async (userId: string, password: string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>('/delete-account', {
      params: { userId },
      data: { password }
    });
    return response.data;
  },

  /**
   * Vérifier le mot de passe actuel
   */
  verifyPassword: async (userId: string, password: string): Promise<{ valid: boolean }> => {
    const response = await api.post<{ valid: boolean }>(
      '/verify-password', 
      { password },
      {
        params: { userId }
      }
    );
    return response.data;
  },

  /**
   * Déconnecter l'utilisateur (Logout)
   */
  logout: async (userId: string): Promise<{ message: string }> => {
    const response = await api.post<{ message: string }>(
      '/logout', 
      null, 
      {
        params: { userId }
      }
    );
    return response.data;
  },
};
