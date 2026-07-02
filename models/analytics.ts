/**
 * Modèles TypeScript pour le module Analytics.
 *
 * Correspondent exactement aux DTOs Java :
 *  - SportifWeeklyStatsDTO
 *  - Last12WeeksReportDTO
 *
 * Endpoint exposé : GET /api/v1/analytics/weekly-stats
 */

// ─── Semaine individuelle ────────────────────────────────────────────────────

/**
 * Statistiques d'un sportif pour une semaine ISO donnée.
 * Mirror de : com.pfa.gym_app.dto.analytics.SportifWeeklyStatsDTO
 */
export interface SportifWeeklyStatsDTO {
  /** Année ISO (ex: 2025) */
  year: number;

  /** Numéro de semaine ISO 8601 (1–53) */
  weekNumber: number;

  /** Date du lundi de la semaine (ISO DateTime string) */
  weekStartDate: string;

  // ── Nombre de séances ──────────────────────────────────────────────────────
  /** Total de séances toutes disciplines confondues */
  totalWorkouts: number;
  /** Séances de musculation */
  weightliftingWorkouts: number;
  /** Séances de cardio */
  cardioWorkouts: number;

  // ── Volume (musculation) ────────────────────────────────────────────────────
  /** Volume total soulevé (kg × reps), pour les séances de musculation */
  totalVolumeKg: number;

  // ── Durée ───────────────────────────────────────────────────────────────────
  /** Durée totale des séances en minutes */
  totalDurationMinutes: number;

  // ── Métadonnées ─────────────────────────────────────────────────────────────
  /** Date de dernière mise à jour de cette entrée (ISO DateTime string) */
  updatedAt?: string;
}

// ─── Rapport 12 semaines ─────────────────────────────────────────────────────

/**
 * Rapport complet des 12 dernières semaines d'un sportif.
 * Toujours 12 entrées : les semaines sans activité ont des valeurs à 0.
 * Mirror de : com.pfa.gym_app.dto.analytics.Last12WeeksReportDTO
 */
export interface Last12WeeksReportDTO {
  /**
   * Historique semaine par semaine.
   * Toujours 12 éléments, triés du plus ancien au plus récent.
   * Les semaines sans activité ont leurs compteurs à 0.
   */
  weeks: SportifWeeklyStatsDTO[];

  // ── Agrégats globaux (12 semaines) ─────────────────────────────────────────
  /** Total de séances sur les 12 dernières semaines */
  totalWorkoutsLast12Weeks: number;
  /** Total de séances de musculation sur les 12 semaines */
  totalWeightliftingLast12Weeks: number;
  /** Total de séances de cardio sur les 12 semaines */
  totalCardioLast12Weeks: number;
  /** Volume total soulevé sur les 12 semaines (kg) */
  totalVolumeKgLast12Weeks: number;
  /** Durée totale d'entraînement sur les 12 semaines (minutes) */
  totalDurationMinutesLast12Weeks: number;

  // ── Indicateurs de performance ──────────────────────────────────────────────
  /** Nombre de semaines avec au moins 1 séance */
  activeWeeks: number;
  /** Moyenne de séances par semaine active (arrondi à 1 décimale) */
  avgWorkoutsPerActiveWeek: number;
  /** Numéro ISO de la semaine ayant le volume le plus élevé (null si aucune donnée) */
  bestVolumeWeekNumber: number | null;
}

// ─── Rapport Streak Mois Courant ─────────────────────────────────────────────

/**
 * Activité pour un jour donné.
 * Mirror de : com.pfa.gym_app.dto.analytics.DayActivityDTO
 */
export interface DayActivityDTO {
  /** Date du jour (ISO date string, ex: "2025-05-26") */
  date: string;
  /** Vrai si le sportif a au moins une activité ce jour-là */
  hasActivity: boolean;
  /** Nombre d'activités pour ce jour */
  activityCount: number;
}

/**
 * Rapport du streak du mois en cours.
 * Mirror de : com.pfa.gym_app.dto.analytics.CurrentMonthStreakReportDTO
 */
export interface CurrentMonthStreakReportDTO {
  /** Streak actuel dans le mois (en jours consécutifs avec activité) */
  currentMonthStreak: number;
  /** Streak actuel en semaines (semaines consécutives avec activité) */
  currentWeekStreak: number;
  /** Liste de tous les jours du mois en cours avec leur statut d'activité */
  monthDays: DayActivityDTO[];
}

// ─── Utilitaires ─────────────────────────────────────────────────────────────

/**
 * Retourne une étiquette courte pour une semaine (ex: "S21", "S1")
 */
export function weekLabel(stat: SportifWeeklyStatsDTO): string {
  return `S${stat.weekNumber}`;
}

/**
 * Retourne la durée totale en heures et minutes (ex: "1h 30min")
 */
export function formatDuration(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 min';
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

/**
 * Retourne le volume en kg formaté (ex: "1 234.5 kg")
 */
export function formatVolume(kg: number): string {
  if (kg <= 0) return '0 kg';
  return `${kg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} kg`;
}
