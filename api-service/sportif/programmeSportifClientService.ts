import { authApi } from '../apiClient';
import { Page, ProgrammeSportifClientDto, ProgrammeSportifClientDetailDto, Level, Goal } from '../../models/programmeSportifClient';

const BASE_URL = '/api/v1/sportif/programmes';

export const programmeSportifClientService = {
  /**
   * Récupère la liste paginée des programmes sportifs pour les clients
   * @param page Numéro de la page (0 par défaut)
   * @param size Taille de la page (10 par défaut)
   * @param recherche Terme de recherche
   * @param level Niveau
   * @param goal Objectif
   * @param category Catégorie
   */
  getProgrammes: async (
    page: number = 0,
    size: number = 10,
    recherche?: string,
    level?: Level,
    goal?: Goal,
    category?: string
  ): Promise<Page<ProgrammeSportifClientDto>> => {
    const response = await authApi.get<Page<ProgrammeSportifClientDto>>(BASE_URL, {
      params: { 
        page, 
        size,
        ...(recherche ? { recherche } : {}),
        ...(level ? { level } : {}),
        ...(goal ? { goal } : {}),
        ...(category ? { category } : {})
      },
    });
    return response.data;
  },

  /**
   * Récupère une liste de programmes sportifs aléatoires
   * @param limit Nombre de programmes à récupérer (10 par défaut)
   */
  getRandomProgrammes: async (limit: number = 10): Promise<ProgrammeSportifClientDto[]> => {
    const response = await authApi.get<ProgrammeSportifClientDto[]>(`${BASE_URL}/random`, {
      params: { limit },
    });
    return response.data;
  },

  /**
   * Récupère les détails d'un programme sportif par son ID
   * @param id L'identifiant du programme
   */
  getProgrammeById: async (id: string | number): Promise<ProgrammeSportifClientDetailDto> => {
    const response = await authApi.get<ProgrammeSportifClientDetailDto>(`${BASE_URL}/${id}`);
    return response.data;
  },
};
