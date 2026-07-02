export enum StatutInscription {
    EN_ATTENTE_COACH = 'EN_ATTENTE_COACH',
    NEGOCIATION_SPORTIF = 'NEGOCIATION_SPORTIF',
    APPROBATION_SPORTIF = 'APPROBATION_SPORTIF',
    NEGOCIATION_COACH = 'NEGOCIATION_COACH',
    EN_ATTENTE_PAIEMENT = 'EN_ATTENTE_PAIEMENT',
    ACTIVE = 'ACTIVE',
    REFUSEE = 'REFUSEE',
    TERMINEE = 'TERMINEE',
    ANNULEE = 'ANNULEE',
    EXPIREE = 'EXPIREE'
}

export interface DemandeInscriptionRequest {
    messageClient?: string;
    propositions?: PropositionDateDto[];
}

export interface InscriptionClientResponse {
    id: string;
    programmeId: string;
    programmeTitre: string;
    statut: StatutInscription;
    messageClient?: string;
    reponseCoach?: string;
    dateDemande?: string; // ISO 8601 OffsetDateTime
    dateReponse?: string;
    coachNomComplet: string;
    seancesPlanifiees?: SeancePlanifieeDto[];
}

export interface TraitementInscriptionRequest {
    statut: StatutInscription;
    reponseCoach?: string;
}

export interface InscriptionCoachResponse {
    id: string;
    programmeId: string;
    programmeTitre: string;
    sportifId: string;
    sportifNomComplet: string;
    statut: StatutInscription;
    messageClient?: string;
    reponseCoach?: string;
    dateDemande?: string;
    dateReponse?: string;
    seancesPlanifiees?: SeancePlanifieeDto[];
}

export interface SeancePlanifieeDto {
    id: string;
    seanceEntrainementId: string;
    titreSeance?: string;
    jourSemaine: string; // e.g., 'LUNDI', 'MARDI'
    heurePrevue: string; // e.g., '18:00:00'
    estValidee?: boolean;
    remarqueCoach?: string;
}

export interface PropositionDateDto {
    seanceEntrainementId: string;
    jourSemaine: string; // 'LUNDI', 'MARDI', etc.
    heurePrevue: string; // 'HH:MM:SS'
    seancePlanifieeId?: string;
}

export interface ProposerDatesRequestDto {
    propositions: PropositionDateDto[];
}

export interface ValidationDateDto {
    seancePlanifieeId: string;
    estValidee: boolean;
    remarqueCoach?: string;
}

export interface ValiderDatesRequestDto {
    validations: ValidationDateDto[];
}
