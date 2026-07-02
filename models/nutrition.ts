import { Goal } from './program';

export enum MealType {
  PETIT_DEJEUNER = 'PETIT_DEJEUNER',
  DEJEUNER = 'DEJEUNER',
  COLLATION = 'COLLATION',
  DINER = 'DINER',
  PRE_WORKOUT = 'PRE_WORKOUT',
  POST_WORKOUT = 'POST_WORKOUT',
  AUTRE = 'AUTRE'
}

export interface MealDto {
  id?: string;
  type: MealType;
  name: string;
  calories: number;
  time?: string;
}

// Coach DTOs
export interface NutritionPlanSummaryDto {
  id: string;
  title: string;
  goal: Goal | string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl?: string;
  activeClients?: number;
  mealsCount?: number;
}

export interface NutritionPlanDetailDto {
  id: string;
  title: string;
  goal: Goal | string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl?: string;
  activeClients?: number;
  mealsCount?: number;
  meals: MealDto[];
}

export interface NutritionPlanCreateDto {
  title: string;
  goal: Goal | string;
  calories: number;
  protein?: number;
  carbs?: number;
  fats?: number;
  imageUrl?: string;
  meals: MealDto[];
}

export interface NutritionPlanUpdateDto {
  title?: string;
  goal?: Goal | string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fats?: number;
  imageUrl?: string;
  meals?: MealDto[];
}

// Client DTOs
export interface NutritionPlanClientDto {
  id: string;
  title: string;
  goal: Goal | string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  imageUrl?: string;
  coachId: string;
  coachName: string;
}

export interface NutritionPlanClientDetailDto extends NutritionPlanClientDto {
  createdAt?: string;
  updatedAt?: string;
  meals: MealDto[];
}
