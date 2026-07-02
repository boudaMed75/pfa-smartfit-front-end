export interface ExerciceReferenceDto {
  id: string;
  nom?: string;
  muscleCible?: string;
  videoExplicative?: string;
  exerciceId?: string;
  exerciceName?: string;
  sets?: number;
  repetitions?: number;
  poids?: number;
}

export interface SeanceEntrainementDto {
  id: string;
  titre: string;
  jourSemaine?: number;
  dateHeurePrevue?: string;
  description: string;
  dureeEstimeeMinutes?: number;
  // Note: programme might be included here depending on backend serialization,
  // but usually we just care about its ID or basic details in this context.
  exercices?: ExerciceReferenceDto[];
}

export interface SeanceEntrainementRequestDto {
  titre: string;
  jourSemaine?: number;
  dateHeurePrevue?: string;
  description: string;
  dureeEstimeeMinutes?: number;
  programmeId: string;
  exerciceIds?: string[];
}

export interface ExerciceReferenceRequestDto {
  nom?: string;
  muscleCible?: string;
  videoExplicative?: string;
  exerciceId: string; // mandatory
  seanceId: string; // mandatory
  sets?: number;
  repetitions?: number;
  poids?: number;
}

