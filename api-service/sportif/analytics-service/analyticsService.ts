import { authApi } from '../../apiClient';
import {
  Last12WeeksReportDTO,
  CurrentMonthStreakReportDTO,
} from '../../../models/analytics';

const PREFIX = '/api/v1/analytics';

/**
 * Service analytics pour le sportif connecté.
 *
 * Endpoints consommés :
 *  - GET  /api/v1/analytics/weekly-stats   → rapport 12 semaines
 *  - POST /api/v1/analytics/recalculate    → recalcul forcé (utile en dev)
 *
 * Toutes les requêtes nécessitent un token JWT valide (injecté automatiquement
 * par l'intercepteur de `authApi`).
 */
export const analyticsService = {

  /**
   * Récupère le rapport complet des 12 dernières semaines du sportif connecté.
   *
   * La réponse contient :
   *  - `weeks`   : toujours 12 entrées (du plus ancien au plus récent),
   *                les semaines sans activité ont des valeurs à 0.
   *  - Agrégats  : total workouts, volume, durée, semaines actives, moyenne, etc.
   *
   * @returns Last12WeeksReportDTO prêt à alimenter des graphiques
   * @throws Error avec `error.serverMessage` si la requête échoue
   *
   * @example
   * const report = await analyticsService.getLast12WeeksReport();
   * console.log(`${report.activeWeeks} semaines actives`);
   * console.log(`Meilleure semaine : S${report.bestVolumeWeekNumber}`);
   */
  getLast12WeeksReport: async (): Promise<Last12WeeksReportDTO> => {
    const response = await authApi.get<Last12WeeksReportDTO>(
      `${PREFIX}/weekly-stats`
    );
    return response.data;
  },

  /**
   * Force le recalcul des statistiques de la semaine courante.
   *
   * À utiliser uniquement si les stats semblent désynchronisées
   * (les stats sont normalement recalculées automatiquement après
   * chaque création / modification / suppression d'activité).
   *
   * @returns void — retourne 204 No Content en cas de succès
   * @throws Error avec `error.serverMessage` si la requête échoue
   */
  forceRecalculate: async (): Promise<void> => {
    await authApi.post(`${PREFIX}/recalculate`);
  },

  /**
   * Récupère le rapport de streak du mois en cours du sportif connecté.
   *
   * @returns CurrentMonthStreakReportDTO
   * @throws Error avec `error.serverMessage` si la requête échoue
   */
  getCurrentMonthStreak: async (): Promise<CurrentMonthStreakReportDTO> => {
    const response = await authApi.get<CurrentMonthStreakReportDTO>(
      `${PREFIX}/current-month-streak`
    );
    return response.data;
  },
};

export default analyticsService;
