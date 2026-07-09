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
  exerciseDbId: number;
  name: string;
  gifUrl?: string;
  target?: string;
  bodyPart?: string;
  equipment?: string;
  secondaryMuscles?: string[];
  sets?: WorkoutSetRequestDTO[];
}

export interface PerformedExerciseResponseDTO {
  id: number;
  exerciseDbId: number;
  name: string;
  gifUrl?: string;
  target?: string;
  bodyPart?: string;
  equipment?: string;
  secondaryMuscles?: string[];
  sets: WorkoutSetResponseDTO[];
}

// ─── Activity Requests ───

export interface WeightliftingActivityRequestDTO {
  programmeId?: number;
  title: string;
  description?: string;
  startTime: string; // ISO DateTime string
  endTime?: string;  // ISO DateTime string
  status: ActivityStatus | string;
  caloriesBurned?: number;
  totalVolumeKg?: number;
  exercises?: PerformedExerciseRequestDTO[];
}

export interface CardioActivityRequestDTO {
  programmeId?: number;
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
  programmeId?: number;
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

// ─── Pagination ───

export interface Page<T> {
  content: T[];
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface WorkoutActivitySummaryDTO extends WorkoutActivityResponseDTO {
}
