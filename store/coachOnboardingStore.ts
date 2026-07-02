/**
 * Store de l'Onboarding Coach
 */

export type CoachOnboardingData = {
  specialties: string[];
  experienceYears: number | null;
  bio: string;
};

const defaultData: CoachOnboardingData = {
  specialties: [],
  experienceYears: null,
  bio: '',
};

let data: CoachOnboardingData = { ...defaultData };

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function get(): CoachOnboardingData {
  return { ...data };
}

function setSpecialties(specialties: string[]) {
  data = { ...data, specialties };
  notify();
}

function setExperienceYears(years: number) {
  data = { ...data, experienceYears: years };
  notify();
}

function setBio(bio: string) {
  data = { ...data, bio };
  notify();
}

function reset() {
  data = { ...defaultData };
  notify();
}

export const coachOnboardingStore = {
  subscribe,
  get,
  setSpecialties,
  setExperienceYears,
  setBio,
  reset,
};
