import { SeanceEntrainementDto } from './seanceEntrainement';

export type Level = 'DEBUTANT' | 'INTERMEDIAIRE' | 'AVANCE';

export type Goal = 'PRISE_DE_MASSE' | 'PERTE_DE_POIDS' | 'ENDURANCE' | 'FORCE' | 'AUTRE';

export type ModePlanification = 'DATES_FIXES' | 'DATES_FLEXIBLES';

export type TypeProgramme = 'PREDEFINI' | 'PERSONNALISE';

export interface ProgrammeSportifClientDto {
  id: string;
  title: string;
  level: Level;
  goal: Goal;
  durationWeeks: number;
  frequencyPerWeek: number;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  category: string;
  coachId: string;
  coachFirstName: string;
  coachLastName: string;
  
  // Nouveaux champs synchronisés
  prix?: number;
  typeProgramme?: TypeProgramme;
  modePlanification?: ModePlanification;
  activeClients?: number;
  sessionsCount?: number;
}

export interface ProgrammeSportifClientDetailDto {
  id: string;
  title: string;
  level: Level;
  goal: Goal;
  durationWeeks: number;
  frequencyPerWeek: number;
  description: string;
  imageUrl: string;
  rating: number;
  reviewsCount: number;
  activeClients: number;
  sessionsCount: number;
  category: string;
  createdAt: string;
  updatedAt: string;
  coachId: string;
  coachFirstName: string;
  coachLastName: string;
  seances?: SeanceEntrainementDto[];

  // Nouveaux champs synchronisés
  prix?: number;
  typeProgramme?: TypeProgramme;
  modePlanification?: ModePlanification;
  descriptionDetaillee?: string;
  hashtags?: string[];
}

export interface Page<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
    sort: {
      empty: boolean;
      sorted: boolean;
      unsorted: boolean;
    };
    offset: number;
    paged: boolean;
    unpaged: boolean;
  };
  last: boolean;
  totalPages: number;
  totalElements: number;
  size: number;
  number: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  first: boolean;
  numberOfElements: number;
  empty: boolean;
}
