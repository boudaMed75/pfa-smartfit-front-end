import { authApi as apiClient } from './apiClient';
import { CoachSummaryDto, CoachProfileDto } from '../models/coachClient';
import { PagedResponse } from '../models/program';
import { Last12WeeksReportDTO } from '../models/analytics';
import { WorkoutActivitySummaryDTO } from '../models/activity';

class CoachClientService {
  private static readonly BASE_URL = '/api/client/coaches';

  /**
   * Fetch paginated list of coaches for the Explore tab
   */
  static async getAllCoaches(page: number = 0, size: number = 10): Promise<PagedResponse<CoachSummaryDto>> {
    const response = await apiClient.get<PagedResponse<CoachSummaryDto>>(this.BASE_URL, {
      params: { page, size },
    });
    return response.data;
  }

  /**
   * Fetch detailed profile of a specific coach
   */
  static async getCoachProfile(id: string): Promise<CoachProfileDto> {
    const response = await apiClient.get<CoachProfileDto>(`${this.BASE_URL}/${id}`);
    return response.data;
  }

  /** Fetch 12-week statistics for a specific coach */
  static async getCoach12WeeksStats(id: string): Promise<Last12WeeksReportDTO> {
    const response = await apiClient.get<Last12WeeksReportDTO>(`${this.BASE_URL}/${id}/stats`);
    return response.data;
  }

  /** Fetch paginated activities of a specific coach */
  static async getCoachActivities(
    id: string,
    page: number = 0,
    size: number = 10
  ): Promise<PagedResponse<WorkoutActivitySummaryDTO>> {
    const response = await apiClient.get<PagedResponse<WorkoutActivitySummaryDTO>>(
      `${this.BASE_URL}/${id}/activities`,
      { params: { page, size } }
    );
    return response.data;
  }

  /**
   * Compare the connected user's 12-week stats with a coach.
   * Returns { coach: Last12WeeksReportDto, user: Last12WeeksReportDto }
   */
  static async compareWithCoach(id: string): Promise<{ coach: Last12WeeksReportDTO; user: Last12WeeksReportDTO }> {
    const response = await apiClient.get<{ coach: Last12WeeksReportDTO; user: Last12WeeksReportDTO }>(
      `${this.BASE_URL}/${id}/compare`
    );
    return response.data;
  }
}

export default CoachClientService;
