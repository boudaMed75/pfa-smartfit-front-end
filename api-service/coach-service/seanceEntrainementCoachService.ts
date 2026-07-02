import { authApi } from '../apiClient';
import { SeanceEntrainementDto, SeanceEntrainementRequestDto } from '../../models/seanceEntrainement';

const PREFIX = '/api/coach/seances';

export const seanceEntrainementCoachService = {
  creerSeance: async (data: SeanceEntrainementRequestDto): Promise<SeanceEntrainementDto> => {
    const response = await authApi.post<SeanceEntrainementDto>(PREFIX, data);
    return response.data;
  },

  modifierSeance: async (id: string, data: SeanceEntrainementRequestDto): Promise<SeanceEntrainementDto> => {
    const response = await authApi.put<SeanceEntrainementDto>(`${PREFIX}/${id}`, data);
    return response.data;
  },

  supprimerSeance: async (id: string): Promise<void> => {
    await authApi.delete(`${PREFIX}/${id}`);
  },

  getSeance: async (id: string): Promise<SeanceEntrainementDto> => {
    const response = await authApi.get<SeanceEntrainementDto>(`${PREFIX}/${id}`);
    return response.data;
  },

  getSeancesByProgramme: async (programmeId: string): Promise<SeanceEntrainementDto[]> => {
    const response = await authApi.get<SeanceEntrainementDto[]>(`${PREFIX}/programme/${programmeId}`);
    return response.data;
  }
};
