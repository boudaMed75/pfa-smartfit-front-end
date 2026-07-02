/**
 * DTOs pour le Dashboard Sportif Controller
 */

/**
 * Request DTO for updating profile information
 */
export interface UpdateProfileInfoDTO {
  poids?: number;
  taille?: number;
  dateNaissance?: string; // LocalDate en string ISO (YYYY-MM-DD)
  sexe?: string; // M, F, AUTRE
  objectif?: string; // PERDRE_POIDS, GAGNER_MUSCLE, etc.
  niveau?: string; // DEBUTANT, INTERMEDIAIRE, AVANCE
  antecedentsMedicaux?: string;
  contactUrgenceNom?: string;
  contactUrgenceTelephone?: string;
  frequenceEntrainementHebdomadaire?: number;
  momentPrefereEntrainement?: string; // MATIN, APRES_MIDI, SOIR
  regimeAlimentaire?: string; // NORMAL, VEGETARIEN, VEGAN, etc.
  firstName?: string;
  lastName?: string;
  bio?: string;
  instagram?: string;
  youtube?: string;
  tiktok?: string;
  website?: string;
}

/**
 * Response DTO for profile update
 */
export interface UpdateProfileResponse {
  message: string;
  sportif: Sportif;
  isProfileComplete: boolean;
}

/**
 * Response DTO for profile completion check
 */
export interface ProfileCompleteResponse {
  isComplete: boolean;
  missingFields: string[];
  missingFieldsCount: number;
}

/**
 * Response DTO for error responses
 */
export interface ErrorResponse {
  error: string;
}

/**
 * Sportif Entity
 */
export interface Sportif {
  id: string;
  nom?: string;
  prenom?: string;
  email?: string;
  poids?: number;
  taille?: number;
  objectif?: string;
  niveau?: string;
  bio?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  tiktokUrl?: string;
  websiteUrl?: string;
  // Autres champs selon les besoins
}

/**
 * DashboardSportifDTO - Placeholder for the full dashboard data
 */
export interface DashboardSportifDTO {
  // Ajoutez ici les champs retournés par dashboardSportifService.getDashboardInfo
  [key: string]: any;
}
