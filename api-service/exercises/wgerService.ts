import axios from 'axios';
import { 
  WgerResponse, 
  WgerExerciseInfo, 
  WgerMuscle, 
  WgerCategory, 
  WgerEquipment,
  WgerExerciseImage
} from '../../models/exercise';

const wgerApi = axios.create({
  baseURL: 'https://wger.de/api/v2',
});

export const wgerService = {
  /**
   * Récupérer tous les muscles
   */
  getMuscles: async (): Promise<WgerMuscle[]> => {
    try {
      const response = await wgerApi.get<WgerResponse<WgerMuscle>>('/muscle/');
      return response.data.results;
    } catch (error) {
      console.error('Error fetching muscles:', error);
      return [];
    }
  },

  /**
   * Récupérer les catégories d'exercices
   */
  getCategories: async (): Promise<WgerCategory[]> => {
    try {
      const response = await wgerApi.get<WgerResponse<WgerCategory>>('/exercisecategory/');
      return response.data.results;
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  },

  /**
   * Récupérer les équipements
   */
  getEquipment: async (): Promise<WgerEquipment[]> => {
    try {
      const response = await wgerApi.get<WgerResponse<WgerEquipment>>('/equipment/');
      return response.data.results;
    } catch (error) {
      console.error('Error fetching equipment:', error);
      return [];
    }
  },

  /**
   * Récupérer les exercices détaillés en français (language: 3)
   */
  getExercises: async (page = 1, categoryId?: number): Promise<WgerResponse<WgerExerciseInfo>> => {
    try {
      let url = `/exerciseinfo/?language=3&limit=20&offset=${(page - 1) * 20}`;
      if (categoryId) {
        url += `&category=${categoryId}`;
      }
      const response = await wgerApi.get<WgerResponse<WgerExerciseInfo>>(url);
      return response.data;
    } catch (error) {
      console.error('Error fetching exercises:', error);
      return { count: 0, next: null, previous: null, results: [] };
    }
  },

  /**
   * Récupérer les images pour un exercice spécifique
   */
  getExerciseImages: async (exerciseId: number): Promise<WgerExerciseImage[]> => {
    try {
      const response = await wgerApi.get<WgerResponse<WgerExerciseImage>>(`/exerciseimage/?exercise=${exerciseId}`);
      return response.data.results;
    } catch (error) {
      console.error('Error fetching exercise images:', error);
      return [];
    }
  },

  /**
   * Rechercher des exercices par nom
   */
  searchExercises: async (term: string): Promise<WgerExerciseInfo[]> => {
    try {
      // Wger API search endpoint doesn't return detailed info, so we might need to filter manually
      // or use the exerciseinfo endpoint with term if supported (it's not always well documented)
      const response = await wgerApi.get<WgerResponse<WgerExerciseInfo>>(`/exerciseinfo/?language=3&name=${term}`);
      return response.data.results;
    } catch (error) {
      console.error('Error searching exercises:', error);
      return [];
    }
  }
};
