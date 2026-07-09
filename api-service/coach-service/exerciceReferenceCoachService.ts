import { authApi } from '../apiClient';
import { ExerciceReferenceDto, ExerciceReferenceRequestDto } from '../../models/seanceEntrainement';

const PREFIX = '/api/v1/coach/exercices-reference';

export const exerciceReferenceCoachService = {
  getAll: async (): Promise<ExerciceReferenceDto[]> => {
    const response = await authApi.get<ExerciceReferenceDto[]>(PREFIX);
    return response.data;
  },

  getById: async (id: string): Promise<ExerciceReferenceDto> => {
    const response = await authApi.get<ExerciceReferenceDto>(`${PREFIX}/${id}`);
    return response.data;
  },

  create: async (data: ExerciceReferenceRequestDto): Promise<ExerciceReferenceDto> => {
    const response = await authApi.post<ExerciceReferenceDto>(PREFIX, data);
    return response.data;
  },

  update: async (id: string, data: ExerciceReferenceRequestDto): Promise<ExerciceReferenceDto> => {
    const response = await authApi.put<ExerciceReferenceDto>(`${PREFIX}/${id}`, data);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await authApi.delete(`${PREFIX}/${id}`);
  },
};
