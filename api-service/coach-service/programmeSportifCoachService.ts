import { authApi } from '../apiClient';
import {
  ProgramCreateDto,
  ProgramDetailDto,
  ProgramSummaryDto,
  ProgramUpdateDto,
  PagedResponse,
} from '../../models/program';
import { InscriptionCoachResponse } from '../../models/inscriptions';

const PREFIX = '/api/v1/coach/programmes';

export const programmeSportifCoachService = {
  getMesProgrammes: async (recherche?: string, page: number = 0, size: number = 10): Promise<PagedResponse<ProgramSummaryDto>> => {
    const response = await authApi.get<PagedResponse<ProgramSummaryDto>>(PREFIX, {
      params: {
        ...(recherche && recherche.trim() ? { recherche } : {}),
        page,
        size
      },
    });
    return response.data;
  },

  
  getMonProgramme: async (programmeId: string | number): Promise<ProgramDetailDto> => {
    const response = await authApi.get<ProgramDetailDto>(`${PREFIX}/${programmeId}`);
    return response.data;
  },

  creerProgramme: async (request: ProgramCreateDto): Promise<ProgramDetailDto> => {
    const response = await authApi.post<ProgramDetailDto>(PREFIX, request);
    return response.data;
  },

  modifierProgramme: async (
    programmeId: string | number,
    request: ProgramUpdateDto
  ): Promise<ProgramDetailDto> => {
    const response = await authApi.patch<ProgramDetailDto>(`${PREFIX}/${programmeId}`, request);
    return response.data;
  },

  dupliquerProgramme: async (programmeId: string | number): Promise<ProgramDetailDto> => {
    const response = await authApi.post<ProgramDetailDto>(`${PREFIX}/${programmeId}/duplicate`);
    return response.data;
  },

  supprimerProgramme: async (programmeId: string | number): Promise<void> => {
    await authApi.delete(`${PREFIX}/${programmeId}`);
  },

  getSportifsInscrits: async (programmeId: string | number): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(`${PREFIX}/${programmeId}/inscrits`);
    return response.data;
  },

  getDemandesInscription: async (programmeId: string | number): Promise<InscriptionCoachResponse[]> => {
    const response = await authApi.get<InscriptionCoachResponse[]>(`${PREFIX}/${programmeId}/demandes`);
    return response.data;
  },
};
