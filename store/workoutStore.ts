// Simple module-level singleton store for workout session
// No external dependencies needed — works with Expo Router navigation

export type Exercise = {
  id: string;
  title: string;
  image: string;
  muscle: string;
};

export type WorkoutSet = {
  id: string;
  kg: string;
  reps: string;
  done: boolean;
  previous: string;
};

export type SessionExercise = {
  exercise: Exercise;
  sets: WorkoutSet[];
  notes: string;
};

type Listener = () => void;

let sessionExercises: SessionExercise[] = [];
const listeners = new Set<Listener>();

function notify() {
  listeners.forEach((l) => l());
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function getExercises(): SessionExercise[] {
  return [...sessionExercises];
}

function addExercises(exercises: Exercise[]) {
  const existingIds = new Set(sessionExercises.map((se) => se.exercise.id));
  const newOnes = exercises.filter((ex) => !existingIds.has(ex.id));
  if (newOnes.length === 0) return;
  sessionExercises = [
    ...sessionExercises,
    ...newOnes.map((ex) => ({
      exercise: ex,
      sets: [{ id: '1', kg: '0', reps: '0', done: false, previous: '' }],
      notes: '',
    })),
  ];
  notify();
}

function clearSession() {
  sessionExercises = [];
  notify();
}

function toggleSetDone(exerciseId: string, setId: string) {
  sessionExercises = sessionExercises.map((se) => {
    if (se.exercise.id !== exerciseId) return se;
    return {
      ...se,
      sets: se.sets.map((s) =>
        s.id === setId ? { ...s, done: !s.done } : s
      ),
    };
  });
  notify();
}

function updateSet(
  exerciseId: string,
  setId: string,
  field: 'kg' | 'reps',
  value: string
) {
  sessionExercises = sessionExercises.map((se) => {
    if (se.exercise.id !== exerciseId) return se;
    return {
      ...se,
      sets: se.sets.map((s) =>
        s.id === setId ? { ...s, [field]: value } : s
      ),
    };
  });
  notify();
}

function addSet(exerciseId: string) {
  sessionExercises = sessionExercises.map((se) => {
    if (se.exercise.id !== exerciseId) return se;
    const last = se.sets[se.sets.length - 1];
    const newId = String(se.sets.length + 1);
    return {
      ...se,
      sets: [
        ...se.sets,
        {
          id: newId,
          kg: last?.kg ?? '0',
          reps: last?.reps ?? '0',
          done: false,
          previous: last ? `${last.kg}kg x ${last.reps}` : '',
        },
      ],
    };
  });
  notify();
}

function updateNotes(exerciseId: string, notes: string) {
  sessionExercises = sessionExercises.map((se) => {
    if (se.exercise.id !== exerciseId) return se;
    return { ...se, notes };
  });
  notify();
}

export const workoutStore = {
  subscribe,
  getExercises,
  addExercises,
  clearSession,
  toggleSetDone,
  updateSet,
  addSet,
  updateNotes,
};
