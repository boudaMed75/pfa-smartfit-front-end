import { authApi } from '../../apiClient';
import { DemandeInscriptionRequest, InscriptionClientResponse, ProposerDatesRequestDto } from '../../../models/inscriptions';

const PREFIX = '/api/sportif';

export const inscriptionsClientService = {
  demanderInscription: async (programmeId: string, data: DemandeInscriptionRequest): Promise<InscriptionClientResponse> => {
    const response = await authApi.post<InscriptionClientResponse>(`${PREFIX}/programmes/${programmeId}/inscrire`, data);
    return response.data;
  },

  getMesInscriptions: async (): Promise<InscriptionClientResponse[]> => {
    const response = await authApi.get<InscriptionClientResponse[]>(`${PREFIX}/inscriptions`);
    return response.data;
  },

  proposerDates: async (inscriptionId: string, data: ProposerDatesRequestDto): Promise<InscriptionClientResponse> => {
    const response = await authApi.post<InscriptionClientResponse>(`${PREFIX}/${inscriptionId}/proposer-dates`, data);
    return response.data;
  },

  reproposerDates: async (inscriptionId: string, data: ProposerDatesRequestDto): Promise<InscriptionClientResponse> => {
    const response = await authApi.put<InscriptionClientResponse>(`${PREFIX}/inscriptions/${inscriptionId}/reproposer-dates`, data);
    return response.data;
  },

  accepterContreProposition: async (inscriptionId: string): Promise<InscriptionClientResponse> => {
    const response = await authApi.post<InscriptionClientResponse>(`${PREFIX}/inscriptions/${inscriptionId}/accepter-contre-proposition`);
    return response.data;
  },

  annulerInscription: async (inscriptionId: string, motif?: string): Promise<InscriptionClientResponse> => {
    const url = motif ? `${PREFIX}/inscriptions/${inscriptionId}/annuler?motif=${encodeURIComponent(motif)}` : `${PREFIX}/inscriptions/${inscriptionId}/annuler`;
    const response = await authApi.post<InscriptionClientResponse>(url);
    return response.data;
  },

  getHistorique: async (inscriptionId: string): Promise<any[]> => {
    const response = await authApi.get<any[]>(`${PREFIX}/inscriptions/${inscriptionId}/historique`);
    return response.data;
  },
};
