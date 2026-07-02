import { authApi } from '../apiClient';
import { ExerciceDto, ExerciceDetailDto, PageResponse } from '../../models/exercice';

const PREFIX = '/api/v1/exercices';

export interface GetExercicesParams {
  keyword?: string;
  bodyPart?: string;
  target?: string;
  equipment?: string;
  difficulty?: string;
  category?: string;
  isPremium?: boolean;
  isCustom?: boolean;
  page?: number;
  size?: number;
}

export const exerciceService = {
  getAllExercices: async (params?: GetExercicesParams): Promise<PageResponse<ExerciceDto>> => {
    const response = await authApi.get<PageResponse<ExerciceDto>>(PREFIX, { params });
    return response.data;
  },

  getExerciceById: async (id: string): Promise<ExerciceDetailDto> => {
    const response = await authApi.get<ExerciceDetailDto>(`${PREFIX}/${id}`);
    return response.data;
  },
};
