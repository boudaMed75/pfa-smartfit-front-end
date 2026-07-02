import { SeanceEntrainementDto } from './seanceEntrainement';

export enum Level {
  DEBUTANT = 'DEBUTANT',
  INTERMEDIAIRE = 'INTERMEDIAIRE',
  AVANCE = 'AVANCE',
}

export enum Goal {
  PRISE_DE_MASSE = 'PRISE_DE_MASSE',
  PERTE_DE_POIDS = 'PERTE_DE_POIDS',
  ENDURANCE = 'ENDURANCE',
  FORCE = 'FORCE',
  AUTRE = 'AUTRE',
}

export enum TypeProgramme {
  PRISE_DE_MASSE = 'PRISE_DE_MASSE',
  PERTE_DE_POIDS = 'PERTE_DE_POIDS',
  REMISE_EN_FORME = 'REMISE_EN_FORME',
  ENDURANCE = 'ENDURANCE',
  FORCE = 'FORCE',
  FLEXIBILITE = 'FLEXIBILITE',
  PERSONNALISE = 'PERSONNALISE',
  AUTRE = 'AUTRE',
}

export enum ModePlanification {
  FIXE = 'FIXE',
  DATES_FLEXIBLES = 'DATES_FLEXIBLES',
}


export interface ProgramCreateDto {
  coachId?: string | number;
  title: string;
  level: Level;
  goal: Goal;
  durationWeeks: number;
  frequencyPerWeek: number;
  description?: string;
  imageUrl?: string;
  category?: string;
  prix?: number;
  typeProgramme: TypeProgramme;
  modePlanification: ModePlanification;
  descriptionDetaillee?: string;
  hashtags?: string[];
}

export interface ProgramUpdateDto {
  title?: string;
  level?: Level;
  goal?: Goal;
  durationWeeks?: number;
  frequencyPerWeek?: number;
  description?: string;
  imageUrl?: string;
  category?: string;
  prix?: number;
  typeProgramme?: TypeProgramme;
  modePlanification?: ModePlanification;
  descriptionDetaillee?: string;
  hashtags?: string[];
}

export interface ProgramSummaryDto {
  id: string | number;
  title: string;
  level: Level;
  durationWeeks: number;
  coachName?: string;
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
  activeClients?: number;
  sessionsCount?: number;
  category?: string;
  prix?: number;
  typeProgramme?: TypeProgramme;
  modePlanification?: ModePlanification;
}

export interface ProgramDetailDto {
  id: string | number;
  coachId: string | number;
  title: string;
  level: Level;
  goal: Goal;
  durationWeeks: number;
  frequencyPerWeek: number;
  coachName?: string;
  description?: string;
  imageUrl?: string;
  rating?: number;
  reviewsCount?: number;
  activeClients?: number;
  sessionsCount?: number;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
  prix?: number;
  typeProgramme?: TypeProgramme;
  modePlanification?: ModePlanification;
  descriptionDetaillee?: string;
  hashtags?: string[];
  seances?: SeanceEntrainementDto[];
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
