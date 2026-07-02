// TypeUtilisateur enum
export enum TypeUtilisateur {
  SPORTIF = 'SPORTIF',
  COACH = 'COACH',
  ADMINISTRATEUR = 'ADMINISTRATEUR'
}

// CoachProfileStatus enum
export enum CoachProfileStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

// RegisterRequestDTO
export interface RegisterRequestDTO {
  email: string;
  password: string;
  nom: string;
  prenom: string;
  type: TypeUtilisateur;
  inscriptionVia?: string;
  
  // Sportif specific fields
  poids?: number;
  taille?: number;
  age?: number;
  sexe?: string;
  objectif?: string;
  niveau?: string;
  blessures?: string;
}

// LoginRequestDTO
export interface LoginRequestDTO {
  email: string;
  password: string;
}

// AuthenticationResponseDTO
export interface AuthenticationResponseDTO {
  accessToken: string;
  refreshToken: string;
  userId: string;
  email: string;
  nom: string;
  type: string;
  isCoach: boolean;
  coachProfileStatus: CoachProfileStatus | null;
}

// ChangePasswordRequestDTO
export interface ChangePasswordRequestDTO {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// UpdateProfileRequestDTO
export interface UpdateProfileRequestDTO {
  nom?: string;
  prenom?: string;
  poids?: number;
  taille?: number;
  age?: number;
  sexe?: string;
  objectif?: string;
  niveau?: string;
  blessures?: string;
}

// RefreshTokenRequestDTO
export interface RefreshTokenRequestDTO {
  refreshToken: string;
}

// OnboardingRegisterRequestDTO
export interface OnboardingRegisterRequestDTO {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  email: string;
  password: string;

  gender: 'male' | 'female' | null;
  weight: {
    value: number;
    unit: 'kg' | 'lbs';
  } | null;
  experienceLevel: string | null;
  goals: string[];
  reasons: string[];
  frequencyDaysPerWeek: number | null;
  commitmentDuration: string | null;
  equipment: string[];
  focusAreas: string[];
}
