import { authApi } from '../../apiClient';
import { DemandeProgrammePersonnaliseRequestDto, DemandeProgrammePersonnaliseResponseDto } from '../../../models/demandeProgrammePersonnalise';

const PREFIX = '/api/v1/sportif/demandes-personnalisees';

export const demandeProgrammePersonnaliseClientService = {
  envoyerDemande: async (data: DemandeProgrammePersonnaliseRequestDto): Promise<DemandeProgrammePersonnaliseResponseDto> => {
    const response = await authApi.post<DemandeProgrammePersonnaliseResponseDto>(PREFIX, data);
    return response.data;
  },

  getMesDemandes: async (): Promise<DemandeProgrammePersonnaliseResponseDto[]> => {
    const response = await authApi.get<DemandeProgrammePersonnaliseResponseDto[]>(PREFIX);
    return response.data;
  },

  annulerDemande: async (demandeId: string): Promise<void> => {
    await authApi.post(`${PREFIX}/${demandeId}/annuler`);
  }
};
