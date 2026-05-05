import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  ActivityStatus, 
  WorkoutActivityResponseDTO, 
  WeightliftingActivityRequestDTO, 
  CardioActivityRequestDTO,
  PerformedExerciseRequestDTO,
  PerformedExerciseResponseDTO,
  WorkoutSetRequestDTO
} from '../../../models/activity';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
const API_URL = `${BASE_URL}/api/v1/activities`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for JWT injection
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Service pour la gestion des activités sportives (Musculation et Cardio)
 */
export const activityService = {
  /**
   * Créer une séance de musculation
   */
  createWeightlifting: async (request: WeightliftingActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.post<WorkoutActivityResponseDTO>('/weightlifting', request);
    return response.data;
  },

  /**
   * Créer une séance de cardio
   */
  createCardio: async (request: CardioActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.post<WorkoutActivityResponseDTO>('/cardio', request);
    return response.data;
  },

  /**
   * Récupérer toutes les activités du sportif
   */
  getMyActivities: async (): Promise<WorkoutActivityResponseDTO[]> => {
    const response = await api.get<WorkoutActivityResponseDTO[]>('');
    return response.data;
  },

  /**
   * Récupérer une activité par son ID
   */
  getActivityById: async (id: number): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.get<WorkoutActivityResponseDTO>(`/${id}`);
    return response.data;
  },

  /**
   * Filtrer par statut
   */
  getByStatus: async (status: ActivityStatus): Promise<WorkoutActivityResponseDTO[]> => {
    const response = await api.get<WorkoutActivityResponseDTO[]>(`/status/${status}`);
    return response.data;
  },

  /**
   * Filtrer par plage de dates
   */
  getActivitiesBetween: async (from: string, to: string): Promise<WorkoutActivityResponseDTO[]> => {
    const response = await api.get<WorkoutActivityResponseDTO[]>('/between', {
      params: { from, to }
    });
    return response.data;
  },

  /**
   * Récupérer la dernière activité
   */
  getLatestActivity: async (): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.get<WorkoutActivityResponseDTO>('/latest');
    return response.data;
  },

  /**
   * Compter le nombre d'activités
   */
  countActivities: async (): Promise<number> => {
    const response = await api.get<number>('/count');
    return response.data;
  },

  /**
   * Mettre à jour le statut
   */
  updateStatus: async (id: number, status: ActivityStatus): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.patch<WorkoutActivityResponseDTO>(`/${id}/status`, null, {
      params: { status }
    });
    return response.data;
  },

  /**
   * Mettre à jour une séance de musculation
   */
  updateWeightlifting: async (id: number, request: WeightliftingActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.put<WorkoutActivityResponseDTO>(`/${id}/weightlifting`, request);
    return response.data;
  },

  /**
   * Mettre à jour une séance de cardio
   */
  updateCardio: async (id: number, request: CardioActivityRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.put<WorkoutActivityResponseDTO>(`/${id}/cardio`, request);
    return response.data;
  },

  /**
   * Ajouter un exercice à une séance
   */
  addExercise: async (id: number, request: PerformedExerciseRequestDTO): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.post<WorkoutActivityResponseDTO>(`/${id}/exercises`, request);
    return response.data;
  },

  /**
   * Supprimer un exercice
   */
  removeExercise: async (id: number, exerciseId: number): Promise<WorkoutActivityResponseDTO> => {
    const response = await api.delete<WorkoutActivityResponseDTO>(`/${id}/exercises/${exerciseId}`);
    return response.data;
  },

  /**
   * Ajouter une série à un exercice
   */
  addSet: async (id: number, exerciseId: number, request: WorkoutSetRequestDTO): Promise<PerformedExerciseResponseDTO> => {
    const response = await api.post<PerformedExerciseResponseDTO>(`/${id}/exercises/${exerciseId}/sets`, request);
    return response.data;
  },

  /**
   * Supprimer une série
   */
  removeSet: async (id: number, exerciseId: number, setId: number): Promise<PerformedExerciseResponseDTO> => {
    const response = await api.delete<PerformedExerciseResponseDTO>(`/${id}/exercises/${exerciseId}/sets/${setId}`);
    return response.data;
  },

  /**
   * Supprimer une activité
   */
  deleteActivity: async (id: number): Promise<void> => {
    await api.delete(`/${id}`);
  }
};
