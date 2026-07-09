import { authApi } from '../apiClient';
import {
  ProgramCreateDto,
  ProgramDetailDto,
  ProgramSummaryDto,
  ProgramUpdateDto,
  PagedResponse,
} from '../../models/program';
import { InscriptionCoachResponse } from '../../models/inscriptions';
import {
  PlanningInscriptionDto,
  SeanceSportifDto,
  SeanceSportifRequest,
} from '../../models/seanceEntrainement';

const PREFIX = '/api/v1/coach/programmes';

export const programmeSportifCoachService = {

  // ═══════════════════════════════════════════════════════════════
  // PROGRAMMES — CRUD
  // ═══════════════════════════════════════════════════════════════

  /**
   * Liste les programmes du coach avec pagination et recherche optionnelle.
   * GET /api/v1/coach/programmes
   */
  getMesProgrammes: async (
    recherche?: string,
    page: number = 0,
    size: number = 10
  ): Promise<PagedResponse<ProgramSummaryDto>> => {
    const response = await authApi.get<PagedResponse<ProgramSummaryDto>>(PREFIX, {
      params: {
        ...(recherche && recherche.trim() ? { recherche } : {}),
        page,
        size,
      },
    });
    return response.data;
  },

  /**
   * Récupère les détails complets d'un programme (avec ses séances template).
   * GET /api/v1/coach/programmes/{programmeId}
   */
  getMonProgramme: async (programmeId: string | number): Promise<ProgramDetailDto> => {
    const response = await authApi.get<ProgramDetailDto>(`${PREFIX}/${programmeId}`);
    return response.data;
  },

  /**
   * Crée un nouveau programme.
   * POST /api/v1/coach/programmes
   */
  creerProgramme: async (request: ProgramCreateDto): Promise<ProgramDetailDto> => {
    const response = await authApi.post<ProgramDetailDto>(PREFIX, request);
    return response.data;
  },

  /**
   * Modifie un programme existant.
   * PATCH /api/v1/coach/programmes/{programmeId}
   */
  modifierProgramme: async (
    programmeId: string | number,
    request: ProgramUpdateDto
  ): Promise<ProgramDetailDto> => {
    const response = await authApi.patch<ProgramDetailDto>(`${PREFIX}/${programmeId}`, request);
    return response.data;
  },

  /**
   * Duplique un programme existant.
   * POST /api/v1/coach/programmes/{programmeId}/duplicate
   */
  dupliquerProgramme: async (programmeId: string | number): Promise<ProgramDetailDto> => {
    const response = await authApi.post<ProgramDetailDto>(`${PREFIX}/${programmeId}/duplicate`);
    return response.data;
  },

  /**
   * Supprime un programme.
   * DELETE /api/v1/coach/programmes/{programmeId}
   */
  supprimerProgramme: async (programmeId: string | number): Promise<void> => {
    await authApi.delete(`${PREFIX}/${programmeId}`);
  },

  // ═══════════════════════════════════════════════════════════════
  // INSCRIPTIONS & DEMANDES
  // ═══════════════════════════════════════════════════════════════

  /**
   * Liste les sportifs actifs (inscrits) à un programme.
   * GET /api/v1/coach/programmes/{programmeId}/inscrits
   */
  getSportifsInscrits: async (programmeId: string | number): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(
      `${PREFIX}/${programmeId}/inscrits`
    );
    return response.data;
  },

  /**
   * Liste les demandes d'inscription en attente pour un programme.
   * GET /api/v1/coach/programmes/{programmeId}/demandes
   */
  getDemandesInscription: async (programmeId: string | number): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(
      `${PREFIX}/${programmeId}/demandes`
    );
    return response.data;
  },

  // ═══════════════════════════════════════════════════════════════
  // PLANNINGS PAR SPORTIF — Vue centrée sur le programme
  // ═══════════════════════════════════════════════════════════════

  /**
   * Récupère les plannings de TOUS les sportifs inscrits à un programme.
   * Donne une vue d'ensemble au coach : qui fait quoi, quand.
   * GET /api/v1/coach/programmes/{programmeId}/plannings
   */
  getPlanningsDuProgramme: async (programmeId: string | number): Promise<PlanningInscriptionDto[]> => {
    const response = await authApi.get<PlanningInscriptionDto[]>(
      `${PREFIX}/${programmeId}/plannings`
    );
    return response.data;
  },

  /**
   * Récupère le planning complet (séances + exercices) d'un sportif précis.
   * GET /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/planning
   */
  getPlanningDuSportif: async (
    programmeId: string | number,
    inscriptionId: string
  ): Promise<PlanningInscriptionDto> => {
    const response = await authApi.get<PlanningInscriptionDto>(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/planning`
    );
    return response.data;
  },

  /**
   * Planifie une séance template pour un sportif inscrit.
   * Crée une SeancePlanifiee avec créneau + exercices (personnalisés ou par défaut).
   * POST /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/seances
   */
  planifierSeancePourSportif: async (
    programmeId: string | number,
    inscriptionId: string,
    data: SeanceSportifRequest
  ): Promise<SeanceSportifDto> => {
    const response = await authApi.post<SeanceSportifDto>(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/seances`,
      data
    );
    return response.data;
  },

  /**
   * Modifie une séance planifiée d'un sportif (horaire, remarque, exercices).
   * PATCH /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/seances/{seancePlanifieeId}
   */
  modifierSeancePlanifiee: async (
    programmeId: string | number,
    inscriptionId: string,
    seancePlanifieeId: string,
    data: SeanceSportifRequest
  ): Promise<SeanceSportifDto> => {
    const response = await authApi.patch<SeanceSportifDto>(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/seances/${seancePlanifieeId}`,
      data
    );
    return response.data;
  },

  /**
   * Supprime une séance planifiée d'un sportif.
   * DELETE /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/seances/{seancePlanifieeId}
   */
  supprimerSeancePlanifiee: async (
    programmeId: string | number,
    inscriptionId: string,
    seancePlanifieeId: string
  ): Promise<void> => {
    await authApi.delete(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/seances/${seancePlanifieeId}`
    );
  },

  /**
   * Valide (confirme) une séance planifiée pour un sportif.
   * PATCH /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/seances/{seancePlanifieeId}/valider
   */
  validerSeancePlanifiee: async (
    programmeId: string | number,
    inscriptionId: string,
    seancePlanifieeId: string
  ): Promise<SeanceSportifDto> => {
    const response = await authApi.patch<SeanceSportifDto>(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/seances/${seancePlanifieeId}/valider`
    );
    return response.data;
  },

  /**
   * Génère automatiquement le planning complet d'un sportif
   * à partir des séances template du programme.
   * POST /api/v1/coach/programmes/{programmeId}/inscrits/{inscriptionId}/generer-planning
   */
  genererPlanningComplet: async (
    programmeId: string | number,
    inscriptionId: string
  ): Promise<SeanceSportifDto[]> => {
    const response = await authApi.post<SeanceSportifDto[]>(
      `${PREFIX}/${programmeId}/inscrits/${inscriptionId}/generer-planning`
    );
    return response.data;
  },
};
