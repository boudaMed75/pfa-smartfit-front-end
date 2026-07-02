export type DifficultyLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type ExerciseCategory = 'STRENGTH' | 'CARDIO' | 'STRETCHING' | 'PLYOMETRICS' | 'POWERLIFTING' | 'STRONGMAN' | 'OLYMPIC_WEIGHTLIFTING';
export type EquipmentCategory = 'POIDS_LIBRE' | 'MACHINE' | 'POIDS_DU_CORPS' | 'ACCESSOIRE';

export interface ExerciceDto {
  id: string;
  name: string;
  bodyPart: string | null;
  target: string | null;
  equipment: string | null;
  gifUrl: string;
  difficulty: DifficultyLevel | null;
  category: ExerciseCategory | null;
  isPremium: boolean;
}

export interface ExerciceDetailDto {
  id: string;
  name: string;
  bodyPart: string | null;
  target: string | null;
  equipment: string | null;
  gifUrl: string;
  secondaryMuscles: string[];
  instructions: string[];
  videoUrl: string | null;
  difficulty: DifficultyLevel | null;
  category: ExerciseCategory | null;
  isPremium: boolean;
  metValue: number | null;
  isCustom: boolean;
  authorId: string | null;
  tips: string | null;
}

export interface TargetDto {
  id: string;
  name: string;
  scientificName: string | null;
  imageUrl: string | null;
}

export interface BodyPartDto {
  id: string;
  name: string;
  imageUrl: string | null;
  description: string | null;
  targets: TargetDto[];
}

export interface EquipmentDto {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  category: EquipmentCategory | string | null;
}

export interface PageResponse<T> {
  content: T[];
  pageable: any;
  totalElements: number;
  totalPages: number;
  last: boolean;
  size: number;
  number: number;
  sort: any;
  numberOfElements: number;
  first: boolean;
  empty: boolean;
}
