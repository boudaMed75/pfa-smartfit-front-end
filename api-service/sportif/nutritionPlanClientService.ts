import { authApi as apiClient } from '../apiClient';
import { PagedResponse } from '../../models/program';
import {
  NutritionPlanClientDto,
  NutritionPlanClientDetailDto
} from '../../models/nutrition';

const PREFIX = '/api/v1/sportif/nutrition-plans';

export const nutritionPlanClientService = {
  getNutritionPlans: async (page: number = 0, size: number = 10): Promise<PagedResponse<NutritionPlanClientDto>> => {
    const response = await apiClient.get<PagedResponse<NutritionPlanClientDto>>(PREFIX, {
      params: { page, size },
    });
    return response.data;
  },

  getRandomNutritionPlans: async (limit: number = 10): Promise<NutritionPlanClientDto[]> => {
    const response = await apiClient.get<NutritionPlanClientDto[]>(`${PREFIX}/random`, {
      params: { limit },
    });
    return response.data;
  },

  getNutritionPlanById: async (id: string | number): Promise<NutritionPlanClientDetailDto> => {
    const response = await apiClient.get<NutritionPlanClientDetailDto>(`${PREFIX}/${id}`);
    return response.data;
  },
};
