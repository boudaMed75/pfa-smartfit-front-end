/**
 * Statut d'une activité sportive
 */
export enum ActivityStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED'
}

/**
 * Type d'activité (utilisé dans la réponse unifiée)
 */
export type ActivityType = 'WEIGHTLIFTING' | 'CARDIO';

// ─── Workout Sets ───

export interface WorkoutSetRequestDTO {
  setOrder?: number;
  weight?: number;
  reps?: number;
  isPersonalRecord?: boolean;
}

export interface WorkoutSetResponseDTO {
  id: number;
  setOrder: number;
  weight: number;
  reps: number;
  isPersonalRecord: boolean;
}

// ─── Performed Exercises ───

export interface PerformedExerciseRequestDTO {
  exerciseDbId: string;
  name: string;
  gifUrl?: string;
  sets?: WorkoutSetRequestDTO[];
}

export interface PerformedExerciseResponseDTO {
  id: number;
  exerciseDbId: string;
  name: string;
  gifUrl?: string;
  sets: WorkoutSetResponseDTO[];
}

// ─── Activity Requests ───

export interface WeightliftingActivityRequestDTO {
  title: string;
  description?: string;
  startTime: string; // ISO DateTime string
  endTime?: string;  // ISO DateTime string
  status: ActivityStatus | string;
  caloriesBurned?: number;
  exercises?: PerformedExerciseRequestDTO[];
}

export interface CardioActivityRequestDTO {
  title: string;
  description?: string;
  startTime: string; // ISO DateTime string
  endTime?: string;  // ISO DateTime string
  status: ActivityStatus | string;
  caloriesBurned?: number;
  distanceMeters?: number;
  elevationGainMeters?: number;
  averagePace?: number;
}

// ─── Activity Response ───

/**
 * Réponse unifiée pour toutes les activités (Musculation ou Cardio)
 */
export interface WorkoutActivityResponseDTO {
  id: number;
  activityType: ActivityType;
  title: string;
  description?: string;
  startTime: string; // ISO DateTime string
  endTime?: string;  // ISO DateTime string
  status: ActivityStatus | string;
  caloriesBurned?: number;
  recordsCount?: number;
  createdAt: string; // ISO DateTime string
  updatedAt: string; // ISO DateTime string

  // Champs spécifiques Musculation
  totalVolumeKg?: number;
  exercises?: PerformedExerciseResponseDTO[];

  // Champs spécifiques Cardio
  distanceMeters?: number;
  elevationGainMeters?: number;
  averagePace?: number;
}
