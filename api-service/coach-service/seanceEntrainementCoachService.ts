import { authApi } from '../apiClient';
import {
  SeanceEntrainementDto,
  SeanceEntrainementRequestDto,
  SeanceSportifDto,
  SeanceSportifRequest,
  PlanningInscriptionDto,
} from '../../models/seanceEntrainement';

/** Base des séances template (modèles du programme) */
const PREFIX = '/api/v1/coach/seances';

export const seanceEntrainementCoachService = {

  // ═══════════════════════════════════════════════════════════════
  // PARTIE 1 — Séances template (modèles du programme)
  // ═══════════════════════════════════════════════════════════════

  /**
   * Crée une nouvelle séance template dans un programme.
   * POST /api/v1/coach/seances
   */
  creerSeance: async (data: SeanceEntrainementRequestDto): Promise<SeanceEntrainementDto> => {
    const response = await authApi.post<SeanceEntrainementDto>(PREFIX, data);
    return response.data;
  },

  /**
   * Modifie une séance template existante.
   * PUT /api/v1/coach/seances/{id}
   */
  modifierSeance: async (id: string, data: SeanceEntrainementRequestDto): Promise<SeanceEntrainementDto> => {
    const response = await authApi.put<SeanceEntrainementDto>(`${PREFIX}/${id}`, data);
    return response.data;
  },

  /**
   * Supprime une séance template.
   * DELETE /api/v1/coach/seances/{id}
   */
  supprimerSeance: async (id: string): Promise<void> => {
    await authApi.delete(`${PREFIX}/${id}`);
  },

  /**
   * Récupère les détails d'une séance template.
   * GET /api/v1/coach/seances/{id}
   */
  getSeance: async (id: string): Promise<SeanceEntrainementDto> => {
    const response = await authApi.get<SeanceEntrainementDto>(`${PREFIX}/${id}`);
    return response.data;
  },

  /**
   * Liste toutes les séances templates d'un programme.
   * GET /api/v1/coach/seances/programme/{programmeId}
   */
  getSeancesByProgramme: async (programmeId: string): Promise<SeanceEntrainementDto[]> => {
    const response = await authApi.get<SeanceEntrainementDto[]>(`${PREFIX}/programme/${programmeId}`);
    return response.data;
  },

  // ═══════════════════════════════════════════════════════════════
  // PARTIE 2 — Séances planifiées PAR SPORTIF
  // ═══════════════════════════════════════════════════════════════

  /**
   * Récupère le planning complet (séances + exercices) d'un sportif inscrit.
   * GET /api/v1/coach/seances/sportif/{inscriptionId}/planning
   */
  getPlanningDuSportif: async (inscriptionId: string): Promise<PlanningInscriptionDto> => {
    const response = await authApi.get<PlanningInscriptionDto>(
      `${PREFIX}/sportif/${inscriptionId}/planning`
    );
    return response.data;
  },

  /**
   * Récupère les plannings de TOUS les sportifs d'un programme.
   * GET /api/v1/coach/seances/programme/{programmeId}/plannings
   */
  getPlanningsDuProgramme: async (programmeId: string): Promise<PlanningInscriptionDto[]> => {
    const response = await authApi.get<PlanningInscriptionDto[]>(
      `${PREFIX}/programme/${programmeId}/plannings`
    );
    return response.data;
  },

  /**
   * Planifie une séance template pour un sportif inscrit.
   * POST /api/v1/coach/seances/sportif/{inscriptionId}
   */
  planifierSeancePourSportif: async (
    inscriptionId: string,
    data: SeanceSportifRequest
  ): Promise<SeanceSportifDto> => {
    const response = await authApi.post<SeanceSportifDto>(
      `${PREFIX}/sportif/${inscriptionId}`,
      data
    );
    return response.data;
  },

  /**
   * Récupère une séance planifiée d'un sportif par son ID.
   * GET /api/v1/coach/seances/sportif/planifiee/{seancePlanifieeId}
   */
  getSeancePlanifieeById: async (seancePlanifieeId: string): Promise<SeanceSportifDto> => {
    const response = await authApi.get<SeanceSportifDto>(
      `${PREFIX}/sportif/planifiee/${seancePlanifieeId}`
    );
    return response.data;
  },

  /**
   * Modifie une séance planifiée d'un sportif (horaire, remarque, exercices).
   * PUT /api/v1/coach/seances/sportif/planifiee/{seancePlanifieeId}
   */
  modifierSeancePlanifiee: async (
    seancePlanifieeId: string,
    data: SeanceSportifRequest
  ): Promise<SeanceSportifDto> => {
    const response = await authApi.put<SeanceSportifDto>(
      `${PREFIX}/sportif/planifiee/${seancePlanifieeId}`,
      data
    );
    return response.data;
  },

  /**
   * Supprime une séance planifiée d'un sportif.
   * DELETE /api/v1/coach/seances/sportif/planifiee/{seancePlanifieeId}
   */
  supprimerSeancePlanifiee: async (seancePlanifieeId: string): Promise<void> => {
    await authApi.delete(`${PREFIX}/sportif/planifiee/${seancePlanifieeId}`);
  },

  /**
   * Valide (confirme) une séance planifiée pour un sportif.
   * PATCH /api/v1/coach/seances/sportif/planifiee/{seancePlanifieeId}/valider
   */
  validerSeancePlanifiee: async (seancePlanifieeId: string): Promise<SeanceSportifDto> => {
    const response = await authApi.patch<SeanceSportifDto>(
      `${PREFIX}/sportif/planifiee/${seancePlanifieeId}/valider`
    );
    return response.data;
  },

  /**
   * Génère automatiquement le planning complet d'un sportif
   * à partir des séances template du programme.
   * POST /api/v1/coach/seances/sportif/{inscriptionId}/generer-planning
   */
  genererPlanningComplet: async (inscriptionId: string): Promise<SeanceSportifDto[]> => {
    const response = await authApi.post<SeanceSportifDto[]>(
      `${PREFIX}/sportif/${inscriptionId}/generer-planning`
    );
    return response.data;
  },
};
