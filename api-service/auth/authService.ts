import { publicApi, authApi } from '../apiClient';
import { 
  AuthenticationResponseDTO, 
  RegisterRequestDTO, 
  LoginRequestDTO, 
  ChangePasswordRequestDTO, 
  UpdateProfileRequestDTO, 
  RefreshTokenRequestDTO,
  OnboardingRegisterRequestDTO,
} from '../../models/auth';

const PREFIX = '/api/v1/auth';

/**
 * Service pour l'authentification et la gestion des utilisateurs utilisant Axios
 */
export const authService = {
  /**
   * Créer un nouveau compte (Register)
   */
  register: async (request: RegisterRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await publicApi.post<AuthenticationResponseDTO>(`${PREFIX}/register`, request);
    return response.data;
  },

  /**
   * Créer un nouveau compte via le flow Onboarding
   */
  registerOnboarding: async (request: OnboardingRegisterRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await publicApi.post<AuthenticationResponseDTO>(`${PREFIX}/register-onboarding`, request);
    return response.data;
  },

  /**
   * Authentifier un utilisateur (Login)
   */
  login: async (request: LoginRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await publicApi.post<AuthenticationResponseDTO>(`${PREFIX}/login`, request);
    return response.data;
  },

  /**
   * Changer le mot de passe
   */
  changePassword: async (userId: string, request: ChangePasswordRequestDTO): Promise<{ message: string }> => {
    const response = await authApi.post<{ message: string }>(
      `${PREFIX}/change-password`, 
      request, 
      { params: { userId } }
    );
    return response.data;
  },

  /**
   * Réinitialiser le mot de passe (Forgot password)
   */
  resetPassword: async (email: string): Promise<{ message: string }> => {
    const response = await publicApi.post<{ message: string }>(`${PREFIX}/reset-password`, { email });
    return response.data;
  },

  /**
   * Mettre à jour le profil
   */
  updateProfile: async (userId: string, request: UpdateProfileRequestDTO): Promise<any> => {
    const response = await authApi.put<any>(`${PREFIX}/profile/${userId}`, request);
    return response.data;
  },

  /**
   * Rafraîchir le token
   */
  refreshToken: async (request: RefreshTokenRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await authApi.post<AuthenticationResponseDTO>(`${PREFIX}/refresh-token`, request);
    return response.data;
  },

  /**
   * Vérifier si un email existe
   */
  checkEmail: async (email: string): Promise<{ exists: boolean }> => {
    const response = await publicApi.get<{ exists: boolean }>(`${PREFIX}/check-email`, {
      params: { email }
    });
    return response.data;
  },

  /**
   * Obtenir le profil utilisateur
   */
  getUserProfile: async (userId: string): Promise<any> => {
    const response = await authApi.get<any>(`${PREFIX}/profile/${userId}`);
    return response.data;
  },

  /**
   * Supprimer le compte
   */
  deleteAccount: async (userId: string, password: string): Promise<{ message: string }> => {
    const response = await authApi.delete<{ message: string }>(`${PREFIX}/delete-account`, {
      params: { userId },
      data: { password }
    });
    return response.data;
  },

  /**
   * Vérifier le mot de passe actuel
   */
  verifyPassword: async (userId: string, password: string): Promise<{ valid: boolean }> => {
    const response = await authApi.post<{ valid: boolean }>(
      `${PREFIX}/verify-password`, 
      { password },
      { params: { userId } }
    );
    return response.data;
  },

  /**
   * Déconnecter l'utilisateur (Logout)
   */
  logout: async (userId: string): Promise<{ message: string }> => {
    const response = await authApi.post<{ message: string }>(
      `${PREFIX}/logout`, 
      null, 
      { params: { userId } }
    );
    return response.data;
  },
};
