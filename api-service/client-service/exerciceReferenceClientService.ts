import { authApi } from '../apiClient';
import { ExerciceReferenceDto } from '../../models/seanceEntrainement';

const PREFIX = '/api/v1/sportif/exercices-reference';

export const exerciceReferenceClientService = {
  getExercicesBySeance: async (seanceId: string): Promise<ExerciceReferenceDto[]> => {
    const response = await authApi.get<ExerciceReferenceDto[]>(`${PREFIX}/seance/${seanceId}`);
    return response.data;
  },
};
