import { authApi } from '../apiClient';
import { SeanceEntrainementDto } from '../../models/seanceEntrainement';

const PREFIX = '/api/v1/sportif/seances';

export const seanceEntrainementClientService = {
  getSeancesByProgramme: async (programmeId: string): Promise<SeanceEntrainementDto[]> => {
    const response = await authApi.get<SeanceEntrainementDto[]>(`${PREFIX}/programme/${programmeId}`);
    return response.data;
  },
};
