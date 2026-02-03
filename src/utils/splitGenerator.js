// ─── Workout Split Generator & Weight Calculator ───

import { EXERCISES } from './exercises';

const SPLIT_TEMPLATES = {
  3: {
    name: 'Full Body 3-Day',
    days: [
      {
        name: 'Full Body A',
        label: 'Push Focus',
        exercises: ['squat', 'pushup', 'plank'],
      },
      {
        name: 'Full Body B',
        label: 'Pull Focus',
        exercises: ['deadlift', 'lunge', 'plank'],
      },
      {
        name: 'Full Body C',
        label: 'Mixed',
        exercises: ['squat', 'pushup', 'lunge'],
      },
    ],
  },
  4: {
    name: 'Upper/Lower 4-Day',
    days: [
      {
        name: 'Upper Push',
        label: 'Chest & Triceps',
        exercises: ['pushup', 'plank'],
      },
      {
        name: 'Lower A',
        label: 'Quad Focus',
        exercises: ['squat', 'lunge'],
      },
      {
        name: 'Upper Pull',
        label: 'Back & Core',
        exercises: ['plank', 'pushup'],
      },
      {
        name: 'Lower B',
        label: 'Hip Focus',
        exercises: ['deadlift', 'lunge', 'squat'],
      },
    ],
  },
  5: {
    name: 'Push/Pull/Legs 5-Day',
    days: [
      {
        name: 'Push',
        label: 'Chest & Shoulders',
        exercises: ['pushup', 'plank'],
      },
      {
        name: 'Legs A',
        label: 'Quad Dominant',
        exercises: ['squat', 'lunge'],
      },
      {
        name: 'Pull',
        label: 'Back & Core',
        exercises: ['deadlift', 'plank'],
      },
      {
        name: 'Legs B',
        label: 'Hip Dominant',
        exercises: ['deadlift', 'lunge', 'squat'],
      },
      {
        name: 'Full Body',
        label: 'Conditioning',
        exercises: ['pushup', 'squat', 'plank'],
      },
    ],
  },
};

const EXPERIENCE_MULTIPLIER = {
  beginner: 0.3,
  intermediate: 0.5,
  advanced: 0.7,
};

const GOAL_REP_MODIFIER = {
  'muscle-gain': { repsMultiplier: 0.8, setsMultiplier: 1.2 },
  'fat-loss': { repsMultiplier: 1.3, setsMultiplier: 1.0 },
  general: { repsMultiplier: 1.0, setsMultiplier: 1.0 },
};

export function calculateRecommendedWeight(bodyWeight, experience, exerciseId) {
  const multiplier = EXPERIENCE_MULTIPLIER[experience] || 0.3;

  const basePercentages = {
    squat: 0.6,
    pushup: 0, // bodyweight
    plank: 0,  // bodyweight
    lunge: 0.3,
    deadlift: 0.7,
  };

  const base = basePercentages[exerciseId] || 0;
  if (base === 0) return 'Bodyweight';

  const weight = Math.round(bodyWeight * base * multiplier / 2.5) * 2.5;
  return `${weight} kg`;
}

export function generateSplit(daysPerWeek, bodyWeight, experience, goal) {
  const template = SPLIT_TEMPLATES[daysPerWeek];
  if (!template) return null;

  const goalMod = GOAL_REP_MODIFIER[goal] || GOAL_REP_MODIFIER.general;

  const days = template.days.map((day, index) => ({
    dayNumber: index + 1,
    name: day.name,
    label: day.label,
    completed: false,
    exercises: day.exercises.map((exId) => {
      const ex = EXERCISES[exId];
      const isTime = ex.type === 'time';

      return {
        id: exId,
        name: ex.name,
        muscleGroups: ex.muscleGroups,
        type: ex.type,
        sets: isTime
          ? ex.defaultSets
          : Math.round(ex.defaultSets * goalMod.setsMultiplier),
        reps: isTime
          ? undefined
          : Math.round(ex.defaultReps * goalMod.repsMultiplier),
        duration: isTime ? ex.defaultDuration : undefined,
        recommendedWeight: calculateRecommendedWeight(bodyWeight, experience, exId),
      };
    }),
  }));

  return {
    name: template.name,
    daysPerWeek,
    days,
  };
}

export function getTimeRecommendation(goal) {
  switch (goal) {
    case 'muscle-gain':
      return {
        time: 'Late Afternoon (4–6 PM)',
        reason:
          'Body temperature and hormone levels peak in the late afternoon, optimizing strength and muscle protein synthesis.',
        icon: 'sunset',
      };
    case 'fat-loss':
      return {
        time: 'Morning Fasted (6–8 AM)',
        reason:
          'Fasted morning training can increase fat oxidation rates and boost metabolism throughout the day.',
        icon: 'sunrise',
      };
    default:
      return {
        time: 'Whenever You\'re Consistent',
        reason:
          'The best time to work out is the time you\'ll actually show up. Consistency beats timing every time.',
        icon: 'clock',
      };
  }
}
