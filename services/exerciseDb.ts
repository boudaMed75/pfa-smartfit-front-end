const EXERCISE_DB_API_URL = 'https://exercisedb.p.rapidapi.com';
// Using the provided RapidAPI key as fallback if env var is not set
const RAPIDAPI_KEY = process.env.EXPO_PUBLIC_RAPIDAPI_KEY || '5282da688dmshf89c9767fa32f15p1d091bjsn5dd08578bdb9';

export interface ExerciseDBItem {
  bodyPart: string;
  equipment: string;
  gifUrl: string;
  id: string;
  name: string;
  target: string;
  secondaryMuscles: string[];
  instructions: string[];
}

// Map our app's muscle IDs to ExerciseDB's body parts or targets
const getExerciseDBEndpoint = (muscleId: string): string => {
  // Try mapping to bodyPart first, as it's broader
  const bodyPartMap: Record<string, string> = {
    back: 'back',
    chest: 'chest',
    shoulders: 'shoulders',
    neck: 'neck',
  };

  if (bodyPartMap[muscleId]) {
    return `/exercises/bodyPart/${bodyPartMap[muscleId]}`;
  }

  // Fallback to specific targets
  const targetMap: Record<string, string> = {
    biceps: 'biceps',
    triceps: 'triceps',
    abs: 'abs',
    quadriceps: 'quads',
    hamstrings: 'hamstrings',
    hips: 'glutes', // Closest match
    calves: 'calves',
    forearms: 'forearms',
  };

  if (targetMap[muscleId]) {
    return `/exercises/target/${targetMap[muscleId]}`;
  }

  // Default fallback if no match
  return `/exercises/bodyPart/chest`; 
};

const getHeaders = () => ({
  'x-rapidapi-key': RAPIDAPI_KEY,
  'x-rapidapi-host': 'exercisedb.p.rapidapi.com',
  'Content-Type': 'application/json'
});

export const fetchExercisesByMuscle = async (muscleId: string): Promise<ExerciseDBItem[]> => {
  try {
    const endpoint = getExerciseDBEndpoint(muscleId);
    const url = `${EXERCISE_DB_API_URL}${endpoint}?limit=20`;
    
    const response = await fetch(url, { headers: getHeaders() });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching exercises for muscle ${muscleId}:`, error);
    return [];
  }
};

export const fetchExerciseById = async (id: string): Promise<ExerciseDBItem | null> => {
  try {
    const url = `${EXERCISE_DB_API_URL}/exercises/exercise/${id}`;
    const response = await fetch(url, { headers: getHeaders() });
    
    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(`Error fetching exercise ${id}:`, error);
    return null;
  }
};
