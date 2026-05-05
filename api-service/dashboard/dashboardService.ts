import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  DashboardSportifDTO, 
  Sportif, 
  ProfileCompleteResponse, 
  UpdateProfileInfoDTO, 
  UpdateProfileResponse 
} from '../../models/dashboard';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
const API_URL = `${BASE_URL}/api/sportif/dashboard`;

// Configuration d'une instance Axios
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour injecter automatiquement le token JWT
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
 * Service pour le dashboard du sportif
 */
export const dashboardService = {
  /**
   * Récupérer toutes les informations du dashboard
   */
  getDashboard: async (): Promise<DashboardSportifDTO> => {
    const response = await api.get<DashboardSportifDTO>('');
    return response.data;
  },

  /**
   * Récupérer le profil complet du sportif
   */
  getProfile: async (): Promise<Sportif> => {
    const response = await api.get<Sportif>('/profile');
    return response.data;
  },

  /**
   * Vérifier si le profil est complet
   */
  checkProfileComplete: async (): Promise<ProfileCompleteResponse> => {
    const response = await api.get<ProfileCompleteResponse>('/profile/complete');
    return response.data;
  },

  /**
   * Obtenir les champs manquants du profil
   */
  getMissingFields: async (): Promise<string[]> => {
    const response = await api.get<string[]>('/profile/missing-fields');
    return response.data;
  },

  /**
   * Mettre à jour les informations du profil
   */
  updateProfile: async (request: UpdateProfileInfoDTO): Promise<UpdateProfileResponse> => {
    const response = await api.put<UpdateProfileResponse>('/profile', request);
    return response.data;
  },
};
