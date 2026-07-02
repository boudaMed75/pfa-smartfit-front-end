import { authApi } from '../apiClient';
import { 
  ProgrammeSportifClientDto, 
  ProgrammeSportifClientDetailDto, 
  ModePlanification,
  Page 
} from '../../models/programmeSportifClient';

const PREFIX = '/api/v1/sportif/programmes';

export const programmeSportifClientService = {
  getProgrammes: async (params?: {
    recherche?: string;
    level?: string;
    goal?: string;
    category?: string;
    modePlanification?: ModePlanification;
    page?: number;
    size?: number;
  }): Promise<Page<ProgrammeSportifClientDto>> => {
    const response = await authApi.get<Page<ProgrammeSportifClientDto>>(PREFIX, { params });
    return response.data;
  },

  getRandomProgrammes: async (limit: number = 10): Promise<ProgrammeSportifClientDto[]> => {
    const response = await authApi.get<ProgrammeSportifClientDto[]>(`${PREFIX}/random`, {
      params: { limit }
    });
    return response.data;
  },

  getProgrammeById: async (id: string): Promise<ProgrammeSportifClientDetailDto> => {
    const response = await authApi.get<ProgrammeSportifClientDetailDto>(`${PREFIX}/${id}`);
    return response.data;
  },
};
