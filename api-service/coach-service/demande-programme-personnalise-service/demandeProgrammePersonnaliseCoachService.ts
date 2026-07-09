import { authApi } from '../../apiClient';
import { DemandeProgrammePersonnaliseResponseDto, StatutDemandeProgramme } from '../../../models/demandeProgrammePersonnalise';

const PREFIX = '/api/v1/coach/demandes-personnalisees';

export const demandeProgrammePersonnaliseCoachService = {
  getDemandesRecues: async (): Promise<DemandeProgrammePersonnaliseResponseDto[]> => {
    const response = await authApi.get<DemandeProgrammePersonnaliseResponseDto[]>(PREFIX);
    return response.data;
  },

  repondreDemande: async (demandeId: string, statut: StatutDemandeProgramme): Promise<DemandeProgrammePersonnaliseResponseDto> => {
    const response = await authApi.post<DemandeProgrammePersonnaliseResponseDto>(`${PREFIX}/${demandeId}/repondre`, null, {
      params: { statut }
    });
    return response.data;
  },

  accepterDemande: async (demandeId: string): Promise<DemandeProgrammePersonnaliseResponseDto> => {
    const response = await authApi.post<DemandeProgrammePersonnaliseResponseDto>(`${PREFIX}/${demandeId}/accepter`);
    return response.data;
  },

  lierProgrammeCree: async (demandeId: string, programmeId: string): Promise<DemandeProgrammePersonnaliseResponseDto> => {
    const response = await authApi.post<DemandeProgrammePersonnaliseResponseDto>(`${PREFIX}/${demandeId}/lier-programme/${programmeId}`);
    return response.data;
  }
};
