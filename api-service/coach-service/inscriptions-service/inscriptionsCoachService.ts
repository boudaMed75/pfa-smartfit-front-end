import { authApi } from '../../apiClient';
import { TraitementInscriptionRequest, InscriptionCoachResponse, ValiderDatesRequestDto } from '../../../models/inscriptions';

const PREFIX = '/api/coach/inscriptions';

export const inscriptionsCoachService = {
  getInscriptionsRecues: async (): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(PREFIX);
    return response.data;
  },

  getInscritsParProgramme: async (programmeId: string): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(`/api/coach/programmes/${programmeId}/inscrits`);
    return response.data;
  },

  getDemandesParProgramme: async (programmeId: string): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(`/api/coach/programmes/${programmeId}/demandes`);
    return response.data;
  },

  traiterInscription: async (inscriptionId: string, data: TraitementInscriptionRequest): Promise<InscriptionCoachResponse> => {
    const response = await authApi.post<InscriptionCoachResponse>(`${PREFIX}/${inscriptionId}/traiter`, data);
    return response.data;
  },

  validerDates: async (inscriptionId: string, data: ValiderDatesRequestDto): Promise<InscriptionCoachResponse> => {
    const response = await authApi.post<InscriptionCoachResponse>(`${PREFIX}/${inscriptionId}/valider-dates`, data);
    return response.data;
  },

  contreProposer: async (inscriptionId: string, data: any): Promise<InscriptionCoachResponse> => {
    const response = await authApi.put<InscriptionCoachResponse>(`${PREFIX}/${inscriptionId}/contre-proposer`, data);
    return response.data;
  },

  refuserDefinitivement: async (inscriptionId: string, motifRefus?: string): Promise<InscriptionCoachResponse> => {
    const url = motifRefus ? `${PREFIX}/${inscriptionId}/refuser-definitivement?motifRefus=${encodeURIComponent(motifRefus)}` : `${PREFIX}/${inscriptionId}/refuser-definitivement`;
    const response = await authApi.post<InscriptionCoachResponse>(url);
    return response.data;
  },

  getHistorique: async (inscriptionId: string): Promise<any[]> => {
    const response = await authApi.get<any[]>(`${PREFIX}/${inscriptionId}/historique`);
    return response.data;
  },
};
