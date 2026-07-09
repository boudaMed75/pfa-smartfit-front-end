import { StatutInscription } from './inscriptions';

// ─────────────────────────────────────────────────────────────────────────────
// Exercice Reference
// ─────────────────────────────────────────────────────────────────────────────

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

// ─────────────────────────────────────────────────────────────────────────────
// Séance template (modèle du programme)
// ─────────────────────────────────────────────────────────────────────────────

export interface SeanceEntrainementDto {
  id: string;
  titre: string;
  /** Numéro du jour (1=Lundi … 7=Dimanche) */
  jourSemaine?: number;
  dateHeurePrevue?: string; // ISO OffsetDateTime
  description: string;
  dureeEstimeeMinutes?: number;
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
  exerciceId: string;   // obligatoire
  seanceId: string;     // obligatoire
  sets?: number;
  repetitions?: number;
  poids?: number;
}

// ─────────────────────────────────────────────────────────────────────────────
// Séance planifiée PAR SPORTIF  (SeancePlanifiee côté backend)
// ─────────────────────────────────────────────────────────────────────────────

/** Jours de la semaine tels que retournés par Java (java.time.DayOfWeek) */
export type DayOfWeek =
  | 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY'
  | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';

/**
 * Représente une séance planifiée pour un sportif spécifique,
 * avec les exercices personnalisés par le coach.
 */
export interface SeanceSportifDto {
  /** ID de la SeancePlanifiee */
  id: string;
  /** ID de l'inscription (sportif ↔ programme) */
  inscriptionId: string;

  sportifId: string;
  sportifNomComplet: string;

  /** Séance template associée */
  seanceId: string;
  seanceTitre?: string;
  seanceDescription?: string;
  seanceDureeMinutes?: number;

  /** Créneau planifié pour ce sportif */
  jourSemaine: DayOfWeek;
  heurePrevue: string; // 'HH:mm:ss'

  estValidee?: boolean;
  estCompletee?: boolean;
  remarqueCoach?: string;

  /** Exercices du coach pour ce sportif (personnalisés ou par défaut) */
  exercices?: ExerciceReferenceDto[];
}

/**
 * Requête pour planifier / modifier une séance pour un sportif inscrit.
 */
export interface SeanceSportifRequest {
  /** ID de la SeanceEntrainement (template) à planifier */
  seanceId: string;
  /** Jour de la semaine (Java DayOfWeek) */
  jourSemaine: DayOfWeek;
  /** Heure de début prévue, format 'HH:mm:ss' */
  heurePrevue: string;
  /** Remarque / note personnalisée du coach */
  remarqueCoach?: string;
  /** IDs des ExerciceReference personnalisés pour ce sportif (optionnel) */
  exerciceIdsPersonnalises?: string[];
}

/**
 * Vue complète du planning d'un sportif inscrit à un programme :
 * infos sur l'inscription + toutes ses séances planifiées.
 */
export interface PlanningInscriptionDto {
  inscriptionId: string;
  programmeId: string;
  programmeTitre?: string;

  sportifId: string;
  sportifNomComplet: string;

  statut: StatutInscription;
  dateDemande?: string; // ISO OffsetDateTime

  seancesPlanifiees: SeanceSportifDto[];
}
