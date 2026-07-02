import { authApi } from '../apiClient';
import { 
  DashboardSportifDTO, 
  Sportif, 
  ProfileCompleteResponse, 
  UpdateProfileInfoDTO, 
  UpdateProfileResponse 
} from '../../models/dashboard';

const PREFIX = '/api/sportif/dashboard';

/**
 * Service pour le dashboard du sportif
 */
export const dashboardService = {
  /**
   * Récupérer toutes les informations du dashboard
   */
  getDashboard: async (): Promise<DashboardSportifDTO> => {
    const response = await authApi.get<DashboardSportifDTO>(PREFIX);
    return response.data;
  },

  /**
   * Récupérer le profil complet du sportif
   */
  getProfile: async (): Promise<Sportif> => {
    const response = await authApi.get<Sportif>(`${PREFIX}/profile`);
    return response.data;
  },

  /**
   * Vérifier si le profil est complet
   */
  checkProfileComplete: async (): Promise<ProfileCompleteResponse> => {
    const response = await authApi.get<ProfileCompleteResponse>(`${PREFIX}/profile/complete`);
    return response.data;
  },

  /**
   * Obtenir les champs manquants du profil
   */
  getMissingFields: async (): Promise<string[]> => {
    const response = await authApi.get<string[]>(`${PREFIX}/profile/missing-fields`);
    return response.data;
  },

  /**
   * Mettre à jour les informations du profil
   */
  updateProfile: async (request: UpdateProfileInfoDTO): Promise<UpdateProfileResponse> => {
    const response = await authApi.put<UpdateProfileResponse>(`${PREFIX}/profile`, request);
    return response.data;
  },
};
