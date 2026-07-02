import { authApi } from '../apiClient';
// -----------------------------------------------------------
// Enum : Statut du profil coach
// -----------------------------------------------------------
export enum CoachProfileStatus {
  PENDING = "PENDING",   // En attente de validation
  APPROVED = "APPROVED", // Approuvé
  REJECTED = "REJECTED", // Rejeté
}

// -----------------------------------------------------------
// Request DTO
// -----------------------------------------------------------
export interface CoachProfileRequestDTO {
  specialties: string[];
  experienceYears: number;
  bio: string;
}

// -----------------------------------------------------------
// Response DTO
// -----------------------------------------------------------
export interface CoachProfileResponseDTO {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  specialties: string[];
  experienceYears: number;
  bio: string;
  noteMoyenne: number | null;
  coachProfileStatus: CoachProfileStatus;
}

const PREFIX = '/api/v1/coach-requests';

/**
 * Service pour la gestion des demandes de coach
 */
export const coachOnboardingService = {
  /**
   * Soumettre le profil coach (Onboarding)
   * Appelle POST /api/v1/coach-requests/submit?userId={userId}
   */
  submitProfile: async (userId: string, request: CoachProfileRequestDTO): Promise<CoachProfileResponseDTO> => {
    const response = await authApi.post<CoachProfileResponseDTO>(`${PREFIX}/submit`, request, {
      params: { userId }
    });
    return response.data;
  },

  /**
   * (Optionnel) Obtenir le profil coach pour vérifier le statut
   * S'il y a un GET dans le futur, il pourra être mis ici (ex: /api/v1/coach-requests/{userId})
   */
  getProfile: async (userId: string): Promise<CoachProfileResponseDTO> => {
    const response = await authApi.get<CoachProfileResponseDTO>(`${PREFIX}/${userId}`);
    return response.data;
  }
};
