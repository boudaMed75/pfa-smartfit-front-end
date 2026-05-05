/**
 * Onboarding Store — collecte les réponses de l'utilisateur
 * de l'étape gender (1) à ratings (14), puis les expose
 * sous forme d'objet JSON pour l'inscription finale.
 */

export type OnboardingData = {
  // Basic Info
  firstName: string;
  lastName: string;
  dateOfBirth: string; // YYYY-MM-DD
  email: string;
  password: string;

  // Step 1 - gender.tsx
  gender: 'male' | 'female' | null;

  // Step 2 - weight.tsx
  weight: {
    value: number;   // ex: 75.5
    unit: 'kg' | 'lbs';
  } | null;

  // Step 3 - experience.tsx
  experienceLevel: string | null; // 'new' | 'few_months' | 'year' | 'years' | 'competitor'

  // Step 4 - goals.tsx
  goals: string[]; // ['muscle', 'strength', ...]

  // Step 5 - reason.tsx
  reasons: string[]; // textes libres

  // Step 6 - frequency.tsx
  frequencyDaysPerWeek: number | null; // 1..7

  // Step 7 - duration.tsx
  commitmentDuration: string | null; // 'year' | '3months' | 'month'

  // Step 8 - commitment.tsx  (écran informatif — pas de saisie utilisateur)

  // Step 9 - equipment.tsx
  equipment: string[]; // ['full', 'barbells', ...]

  // Step 10 - focus.tsx
  focusAreas: string[]; // ['Back', 'Arms', ...]

  // Step 11 - push.tsx  (autorisation notifications — pas de valeur stockée ici)

  // Steps 12-14 informatifs (understand, proof, ratings)
};

const defaultData: OnboardingData = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  email: '',
  password: '',
  gender: null,
  weight: null,
  experienceLevel: null,
  goals: [],
  reasons: [],
  frequencyDaysPerWeek: null,
  commitmentDuration: null,
  equipment: [],
  focusAreas: [],
};

let data: OnboardingData = { ...defaultData };

type Listener = () => void;
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function get(): OnboardingData {
  return { ...data };
}

function toJSON(): string {
  return JSON.stringify(data, null, 2);
}

function setFirstName(firstName: string) {
  data = { ...data, firstName };
  notify();
}

function setLastName(lastName: string) {
  data = { ...data, lastName };
  notify();
}

function setDateOfBirth(dateOfBirth: string) {
  data = { ...data, dateOfBirth };
  notify();
}

function setEmail(email: string) {
  data = { ...data, email };
  notify();
}

function setPassword(password: string) {
  data = { ...data, password };
  notify();
}

function setGender(gender: 'male' | 'female') {
  data = { ...data, gender };
  notify();
}

function setWeight(value: number, unit: 'kg' | 'lbs') {
  data = { ...data, weight: { value, unit } };
  notify();
}

function setExperienceLevel(level: string) {
  data = { ...data, experienceLevel: level };
  notify();
}

function setGoals(goals: string[]) {
  data = { ...data, goals };
  notify();
}

function setReasons(reasons: string[]) {
  data = { ...data, reasons };
  notify();
}

function setFrequency(daysPerWeek: number) {
  data = { ...data, frequencyDaysPerWeek: daysPerWeek };
  notify();
}

function setCommitmentDuration(duration: string) {
  data = { ...data, commitmentDuration: duration };
  notify();
}

function setEquipment(equipment: string[]) {
  data = { ...data, equipment };
  notify();
}

function setFocusAreas(areas: string[]) {
  data = { ...data, focusAreas: areas };
  notify();
}

function reset() {
  data = { ...defaultData };
  notify();
}

export const onboardingStore = {
  subscribe,
  get,
  toJSON,
  setFirstName,
  setLastName,
  setDateOfBirth,
  setEmail,
  setPassword,
  setGender,
  setWeight,
  setExperienceLevel,
  setGoals,
  setReasons,
  setFrequency,
  setCommitmentDuration,
  setEquipment,
  setFocusAreas,
  reset,
};
