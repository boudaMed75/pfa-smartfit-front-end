import { authApi } from '../apiClient';
import { BodyPartDto, TargetDto, EquipmentDto } from '../../models/exercice';

const PREFIX = '/api/v1/reference-data';

export const referenceDataService = {
  getBodyParts: async (keyword?: string): Promise<BodyPartDto[]> => {
    const response = await authApi.get<BodyPartDto[]>(`${PREFIX}/body-parts`, {
      params: { keyword }
    });
    return response.data;
  },

  getTargets: async (keyword?: string, bodyPart?: string): Promise<TargetDto[]> => {
    const response = await authApi.get<TargetDto[]>(`${PREFIX}/targets`, {
      params: { keyword, bodyPart }
    });
    return response.data;
  },

  getEquipment: async (keyword?: string, category?: string): Promise<EquipmentDto[]> => {
    const response = await authApi.get<EquipmentDto[]>(`${PREFIX}/equipment`, {
      params: { keyword, category }
    });
    return response.data;
  },
};
