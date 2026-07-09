import { authApi } from '../../apiClient';
import {
  TraitementInscriptionRequest,
  InscriptionCoachResponse,
  ValiderDatesRequestDto,
} from '../../../models/inscriptions';

const PREFIX = '/api/v1/coach/inscriptions';
const PROGRAMMES_PREFIX = '/api/v1/coach/programmes';

export const inscriptionsCoachService = {

  /**
   * Liste toutes les inscriptions reçues par le coach.
   * GET /api/v1/coach/inscriptions
   */
  getInscriptionsRecues: async (): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(PREFIX);
    return response.data;
  },

  /**
   * Liste les sportifs actifs inscrits à un programme.
   * GET /api/v1/coach/programmes/{programmeId}/inscrits
   */
  getInscritsParProgramme: async (programmeId: string): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(
      `${PROGRAMMES_PREFIX}/${programmeId}/inscrits`
    );
    return response.data;
  },

  /**
   * Liste les demandes d'inscription en attente pour un programme.
   * GET /api/v1/coach/programmes/{programmeId}/demandes
   */
  getDemandesParProgramme: async (programmeId: string): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(
      `${PROGRAMMES_PREFIX}/${programmeId}/demandes`
    );
    return response.data;
  },

  /**
   * Accepte ou refuse une inscription.
   * POST /api/v1/coach/inscriptions/{inscriptionId}/traiter
   */
  traiterInscription: async (
    inscriptionId: string,
    data: TraitementInscriptionRequest
  ): Promise<InscriptionCoachResponse> => {
    const response = await authApi.post<InscriptionCoachResponse>(
      `${PREFIX}/${inscriptionId}/traiter`,
      data
    );
    return response.data;
  },

  /**
   * Valide les dates proposées par le sportif.
   * POST /api/v1/coach/inscriptions/{inscriptionId}/valider-dates
   */
  validerDates: async (
    inscriptionId: string,
    data: ValiderDatesRequestDto
  ): Promise<InscriptionCoachResponse> => {
    const response = await authApi.post<InscriptionCoachResponse>(
      `${PREFIX}/${inscriptionId}/valider-dates`,
      data
    );
    return response.data;
  },

  /**
   * Fait une contre-proposition de dates au sportif.
   * PUT /api/v1/coach/inscriptions/{inscriptionId}/contre-proposer
   */
  contreProposer: async (
    inscriptionId: string,
    data: any
  ): Promise<InscriptionCoachResponse> => {
    const response = await authApi.put<InscriptionCoachResponse>(
      `${PREFIX}/${inscriptionId}/contre-proposer`,
      data
    );
    return response.data;
  },

  /**
   * Accepte directement le programme et les séances sans négociation.
   * POST /api/v1/coach/inscriptions/{inscriptionId}/accepter-sans-negociation
   */
  accepterSansNegociation: async (
    inscriptionId: string,
    reponseCoach?: string
  ): Promise<InscriptionCoachResponse> => {
    const url = reponseCoach
      ? `${PREFIX}/${inscriptionId}/accepter-sans-negociation?reponseCoach=${encodeURIComponent(reponseCoach)}`
      : `${PREFIX}/${inscriptionId}/accepter-sans-negociation`;
    const response = await authApi.post<InscriptionCoachResponse>(url);
    return response.data;
  },

  /**
   * Refuse définitivement une inscription.
   * POST /api/v1/coach/inscriptions/{inscriptionId}/refuser-definitivement
   */
  refuserDefinitivement: async (
    inscriptionId: string,
    motifRefus?: string
  ): Promise<InscriptionCoachResponse> => {
    const url = motifRefus
      ? `${PREFIX}/${inscriptionId}/refuser-definitivement?motifRefus=${encodeURIComponent(motifRefus)}`
      : `${PREFIX}/${inscriptionId}/refuser-definitivement`;
    const response = await authApi.post<InscriptionCoachResponse>(url);
    return response.data;
  },

  /**
   * Récupère l'historique des négociations d'une inscription.
   * GET /api/v1/coach/inscriptions/{inscriptionId}/historique
   */
  getHistorique: async (inscriptionId: string): Promise<any[]> => {
    const response = await authApi.get<any[]>(`${PREFIX}/${inscriptionId}/historique`);
    return response.data;
  },
};
