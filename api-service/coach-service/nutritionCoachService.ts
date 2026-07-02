import { authApi as apiClient } from '../apiClient';
import { PagedResponse } from '../../models/program';
import {
  NutritionPlanSummaryDto,
  NutritionPlanDetailDto,
  NutritionPlanCreateDto,
  NutritionPlanUpdateDto
} from '../../models/nutrition';

const PREFIX = '/api/v1/coach/nutrition-plans';

export const nutritionCoachService = {
  getNutritionPlans: async (recherche?: string, page: number = 0, size: number = 10): Promise<PagedResponse<NutritionPlanSummaryDto>> => {
    const response = await apiClient.get<PagedResponse<NutritionPlanSummaryDto>>(PREFIX, {
      params: {
        ...(recherche && recherche.trim() ? { recherche } : {}),
        page,
        size
      },
    });
    return response.data;
  },

  getNutritionPlanById: async (id: string | number): Promise<NutritionPlanDetailDto> => {
    const response = await apiClient.get<NutritionPlanDetailDto>(`${PREFIX}/${id}`);
    return response.data;
  },

  createNutritionPlan: async (request: NutritionPlanCreateDto): Promise<NutritionPlanDetailDto> => {
    const response = await apiClient.post<NutritionPlanDetailDto>(PREFIX, request);
    return response.data;
  },

  updateNutritionPlan: async (
    id: string | number,
    request: NutritionPlanUpdateDto
  ): Promise<NutritionPlanDetailDto> => {
    const response = await apiClient.patch<NutritionPlanDetailDto>(`${PREFIX}/${id}`, request);
    return response.data;
  },

  duplicateNutritionPlan: async (id: string | number): Promise<NutritionPlanDetailDto> => {
    const response = await apiClient.post<NutritionPlanDetailDto>(`${PREFIX}/${id}/duplicate`);
    return response.data;
  },

  deleteNutritionPlan: async (id: string | number): Promise<void> => {
    await apiClient.delete(`${PREFIX}/${id}`);
  },
};
