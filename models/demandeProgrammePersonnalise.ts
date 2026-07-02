export enum StatutDemandeProgramme {
  EN_ATTENTE = 'EN_ATTENTE',
  ACCEPTEE = 'ACCEPTEE',
  REFUSEE = 'REFUSEE',
  ANNULEE = 'ANNULEE'
}

export interface DemandeProgrammePersonnaliseRequestDto {
  coachId: string;
  besoins: string;
  budgetEstime?: number;
}

export interface DemandeProgrammePersonnaliseResponseDto {
  id: string;
  sportifId: string;
  sportifNomComplet: string;
  coachId: string;
  coachNomComplet: string;
  besoins: string;
  budgetEstime?: number;
  statut: StatutDemandeProgramme;
  dateDemande: string; // ISO 8601 OffsetDateTime
  dateReponse?: string; // ISO 8601 OffsetDateTime
  programmeCreeId?: string;
}
