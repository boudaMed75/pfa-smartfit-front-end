import { authApi } from '../../apiClient';
import { 
  ActivityStatus, 
  WorkoutActivityResponseDTO, 
  WeightliftingActivityRequestDTO, 
  CardioActivityRequestDTO,
  PerformedExerciseRequestDTO,
  PerformedExerciseResponseDTO,
  WorkoutSetRequestDTO,
  WorkoutActivitySummaryDTO,
  Page
} from '../../../models/activity';

const PREFIX = '/api/v1/activities';

/**
 * Service pour la gestion des activités sportives (Musculation et Cardio)
 */
export const activityService = {
  /**
   * Créer une séance de musculation
   */
  createWeightlifting: async (request: WeightliftingActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.post<WorkoutActivityResponseDTO>(`${PREFIX}/weightlifting`, request);
    return response.data;
  },

  /**
   * Créer une séance de cardio
   */
  createCardio: async (request: CardioActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.post<WorkoutActivityResponseDTO>(`${PREFIX}/cardio`, request);
    return response.data;
  },

  /**
   * Récupérer toutes les activités du sportif
   */
  getMyActivities: async (page: number = 0, size: number = 10): Promise<Page<WorkoutActivitySummaryDTO>> => {
    const response = await authApi.get<Page<WorkoutActivitySummaryDTO>>(PREFIX, {
      params: { page, size }
    });
    return response.data;
  },

  /**
   * Récupérer une activité par son ID
   */
  getActivityById: async (id: number): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.get<WorkoutActivityResponseDTO>(`${PREFIX}/${id}`);
    return response.data;
  },

  /**
   * Filtrer par statut
   */
  getByStatus: async (status: ActivityStatus, page: number = 0, size: number = 10): Promise<Page<WorkoutActivitySummaryDTO>> => {
    const response = await authApi.get<Page<WorkoutActivitySummaryDTO>>(`${PREFIX}/status/${status}`, {
      params: { page, size }
    });
    return response.data;
  },

  /**
   * Filtrer par plage de dates
   */
  getActivitiesBetween: async (from: string, to: string, page: number = 0, size: number = 10): Promise<Page<WorkoutActivitySummaryDTO>> => {
    const response = await authApi.get<Page<WorkoutActivitySummaryDTO>>(`${PREFIX}/between`, {
      params: { from, to, page, size }
    });
    return response.data;
  },

  /**
   * Récupérer la dernière activité
   */
  getLatestActivity: async (): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.get<WorkoutActivityResponseDTO>(`${PREFIX}/latest`);
    return response.data;
  },

  /**
   * Compter le nombre d'activités
   */
  countActivities: async (): Promise<number> => {
    const response = await authApi.get<number>(`${PREFIX}/count`);
    return response.data;
  },

  /**
   * Mettre à jour le statut
   */
  updateStatus: async (id: number, status: ActivityStatus): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.patch<WorkoutActivityResponseDTO>(`${PREFIX}/${id}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  /**
   * Mettre à jour une séance de musculation
   */
  updateWeightlifting: async (id: number, request: WeightliftingActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.put<WorkoutActivityResponseDTO>(`${PREFIX}/${id}/weightlifting`, request);
    return response.data;
  },

  /**
   * Mettre à jour une séance de cardio
   */
  updateCardio: async (id: number, request: CardioActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.put<WorkoutActivityResponseDTO>(`${PREFIX}/${id}/cardio`, request);
    return response.data;
  },

  /**
   * Ajouter un exercice à une séance
   */
  addExercise: async (id: number, request: PerformedExerciseRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.post<WorkoutActivityResponseDTO>(`${PREFIX}/${id}/exercises`, request);
    return response.data;
  },

  /**
   * Supprimer un exercice
   */
  removeExercise: async (id: number, exerciseId: number): Promise<WorkoutActivityResponseDTO> => {
    const response = await authApi.delete<WorkoutActivityResponseDTO>(`${PREFIX}/${id}/exercises/${exerciseId}`);
    return response.data;
  },

  /**
   * Ajouter une série à un exercice
   */
  addSet: async (id: number, exerciseId: number, request: WorkoutSetRequestDTO): Promise<PerformedExerciseResponseDTO> => {
    const response = await authApi.post<PerformedExerciseResponseDTO>(`${PREFIX}/${id}/exercises/${exerciseId}/sets`, request);
    return response.data;
  },

  /**
   * Supprimer une série
   */
  removeSet: async (id: number, exerciseId: number, setId: number): Promise<PerformedExerciseResponseDTO> => {
    const response = await authApi.delete<PerformedExerciseResponseDTO>(`${PREFIX}/${id}/exercises/${exerciseId}/sets/${setId}`);
    return response.data;
  },

  /**
   * Supprimer une activité
   */
  deleteActivity: async (id: number): Promise<void> => {
    await authApi.delete(`${PREFIX}/${id}`);
  }
};
