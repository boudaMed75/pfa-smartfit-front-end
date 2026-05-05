/**
 * Types pour l'API Wger (Exercices)
 */

export interface WgerMuscle {
  id: number;
  name: string;
  name_en?: string;
  is_front: boolean;
  image_url_main: string;
  image_url_secondary: string;
}

export interface WgerCategory {
  id: number;
  name: string;
}

export interface WgerEquipment {
  id: number;
  name: string;
}

export interface WgerExercise {
  id: number;
  uuid: string;
  name: string;
  exercise_base: number;
  description: string;
  creation_date: string;
  category: number;
  muscles: number[];
  muscles_secondary: number[];
  equipment: number[];
  language: number;
  license: number;
  license_author: string;
  variations: number[];
}

export interface WgerExerciseInfo {
  id: number;
  name: string;
  category: WgerCategory;
  description: string;
  muscles: WgerMuscle[];
  muscles_secondary: WgerMuscle[];
  equipment: WgerEquipment[];
  images: WgerExerciseImage[];
}

export interface WgerExerciseImage {
  id: number;
  uuid: string;
  exercise: number;
  exercise_base: number;
  image: string;
  is_main: boolean;
  style: string;
}

export interface WgerResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}
