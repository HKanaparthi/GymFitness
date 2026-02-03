// ─── Exercise Definitions, Ghost Keyframes, and Form Rules ───

// MediaPipe Pose Landmark indices
export const LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1, LEFT_EYE: 2, LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4, RIGHT_EYE: 5, RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7, RIGHT_EAR: 8,
  MOUTH_LEFT: 9, MOUTH_RIGHT: 10,
  LEFT_SHOULDER: 11, RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13, RIGHT_ELBOW: 14,
  LEFT_WRIST: 15, RIGHT_WRIST: 16,
  LEFT_PINKY: 17, RIGHT_PINKY: 18,
  LEFT_INDEX: 19, RIGHT_INDEX: 20,
  LEFT_THUMB: 21, RIGHT_THUMB: 22,
  LEFT_HIP: 23, RIGHT_HIP: 24,
  LEFT_KNEE: 25, RIGHT_KNEE: 26,
  LEFT_ANKLE: 27, RIGHT_ANKLE: 28,
  LEFT_HEEL: 29, RIGHT_HEEL: 30,
  LEFT_FOOT_INDEX: 31, RIGHT_FOOT_INDEX: 32,
};

// Skeleton connections for drawing
export const SKELETON_CONNECTIONS = [
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW],
  [LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_ELBOW],
  [LANDMARKS.RIGHT_ELBOW, LANDMARKS.RIGHT_WRIST],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
  [LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
  [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE],
  [LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE],
];

// Calculate angle between three points (in degrees)
export function calcAngle(a, b, c) {
  const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180) / Math.PI);
  if (angle > 180) angle = 360 - angle;
  return angle;
}

// Lerp between two pose keyframes
function lerpPose(poseA, poseB, t) {
  const result = {};
  for (const key of Object.keys(poseA)) {
    result[key] = {
      x: poseA[key].x + (poseB[key].x - poseA[key].x) * t,
      y: poseA[key].y + (poseB[key].y - poseA[key].y) * t,
    };
  }
  return result;
}

// Convert landmark-index-based keyframe to object
function kf(obj) {
  return obj;
}

// ─── GHOST POSE KEYFRAMES ───
// These define the "perfect form" skeleton positions for each exercise phase.
// Coordinates are normalized (0-1) representing positions on the canvas.

const SQUAT_STANDING = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.12 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.42, y: 0.22 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.58, y: 0.22 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.36, y: 0.35 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.64, y: 0.35 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.38, y: 0.45 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.62, y: 0.45 },
  [LANDMARKS.LEFT_HIP]: { x: 0.44, y: 0.50 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.56, y: 0.50 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.43, y: 0.68 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.57, y: 0.68 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.42, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.58, y: 0.88 },
});

const SQUAT_DOWN = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.25 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.42, y: 0.35 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.58, y: 0.35 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.34, y: 0.42 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.66, y: 0.42 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.38, y: 0.50 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.62, y: 0.50 },
  [LANDMARKS.LEFT_HIP]: { x: 0.44, y: 0.58 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.56, y: 0.58 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.36, y: 0.72 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.64, y: 0.72 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.42, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.58, y: 0.88 },
});

const PUSHUP_UP = kf({
  [LANDMARKS.NOSE]: { x: 0.20, y: 0.30 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.28, y: 0.36 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.28, y: 0.42 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.22, y: 0.50 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.22, y: 0.56 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.18, y: 0.62 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.18, y: 0.68 },
  [LANDMARKS.LEFT_HIP]: { x: 0.55, y: 0.36 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.55, y: 0.42 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.72, y: 0.36 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.72, y: 0.42 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.88, y: 0.36 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.88, y: 0.42 },
});

const PUSHUP_DOWN = kf({
  [LANDMARKS.NOSE]: { x: 0.20, y: 0.45 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.28, y: 0.50 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.28, y: 0.56 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.20, y: 0.58 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.20, y: 0.64 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.18, y: 0.65 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.18, y: 0.71 },
  [LANDMARKS.LEFT_HIP]: { x: 0.55, y: 0.50 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.55, y: 0.56 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.72, y: 0.50 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.72, y: 0.56 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.88, y: 0.50 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.88, y: 0.56 },
});

const PLANK_HOLD = kf({
  [LANDMARKS.NOSE]: { x: 0.18, y: 0.38 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.26, y: 0.42 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.26, y: 0.48 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.20, y: 0.55 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.20, y: 0.61 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.16, y: 0.62 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.16, y: 0.68 },
  [LANDMARKS.LEFT_HIP]: { x: 0.55, y: 0.42 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.55, y: 0.48 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.72, y: 0.42 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.72, y: 0.48 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.88, y: 0.42 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.88, y: 0.48 },
});

const LUNGE_STANDING = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.12 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.44, y: 0.22 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.56, y: 0.22 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.38, y: 0.35 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.62, y: 0.35 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.40, y: 0.45 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.60, y: 0.45 },
  [LANDMARKS.LEFT_HIP]: { x: 0.46, y: 0.50 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.54, y: 0.50 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.45, y: 0.68 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.55, y: 0.68 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.44, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.56, y: 0.88 },
});

const LUNGE_DOWN = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.22 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.44, y: 0.32 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.56, y: 0.32 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.38, y: 0.42 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.62, y: 0.42 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.40, y: 0.50 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.60, y: 0.50 },
  [LANDMARKS.LEFT_HIP]: { x: 0.46, y: 0.55 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.54, y: 0.55 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.38, y: 0.72 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.62, y: 0.72 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.38, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.62, y: 0.88 },
});

const DEADLIFT_STANDING = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.12 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.42, y: 0.22 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.58, y: 0.22 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.38, y: 0.36 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.62, y: 0.36 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.40, y: 0.48 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.60, y: 0.48 },
  [LANDMARKS.LEFT_HIP]: { x: 0.44, y: 0.50 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.56, y: 0.50 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.44, y: 0.68 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.56, y: 0.68 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.44, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.56, y: 0.88 },
});

const DEADLIFT_DOWN = kf({
  [LANDMARKS.NOSE]: { x: 0.5, y: 0.30 },
  [LANDMARKS.LEFT_SHOULDER]: { x: 0.42, y: 0.38 },
  [LANDMARKS.RIGHT_SHOULDER]: { x: 0.58, y: 0.38 },
  [LANDMARKS.LEFT_ELBOW]: { x: 0.40, y: 0.50 },
  [LANDMARKS.RIGHT_ELBOW]: { x: 0.60, y: 0.50 },
  [LANDMARKS.LEFT_WRIST]: { x: 0.44, y: 0.62 },
  [LANDMARKS.RIGHT_WRIST]: { x: 0.56, y: 0.62 },
  [LANDMARKS.LEFT_HIP]: { x: 0.46, y: 0.52 },
  [LANDMARKS.RIGHT_HIP]: { x: 0.54, y: 0.52 },
  [LANDMARKS.LEFT_KNEE]: { x: 0.44, y: 0.70 },
  [LANDMARKS.RIGHT_KNEE]: { x: 0.56, y: 0.70 },
  [LANDMARKS.LEFT_ANKLE]: { x: 0.44, y: 0.88 },
  [LANDMARKS.RIGHT_ANKLE]: { x: 0.56, y: 0.88 },
});

// ─── EXERCISE DEFINITIONS ───
export const EXERCISES = {
  squat: {
    id: 'squat',
    name: 'Squat',
    type: 'reps',
    defaultReps: 12,
    defaultSets: 3,
    muscleGroups: ['Quads', 'Glutes', 'Core'],
    ghostKeyframes: [SQUAT_STANDING, SQUAT_DOWN, SQUAT_STANDING],
    phaseDurations: [1.2, 1.2, 1.2], // seconds per phase
    formRules: {
      checkKneeAngle: {
        joint: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
        minAngle: 70,
        maxAngle: 170,
        downThreshold: 100,
        upThreshold: 155,
        feedback: {
          tooShallow: 'Go deeper — break parallel',
          tooNarrow: 'Knees too far in — push them out',
        },
      },
      checkBackAngle: {
        joint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
        minAngle: 60,
        feedback: {
          tooForward: 'Keep your back straighter',
        },
      },
    },
    repDetection: {
      trackJoint: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
      downThreshold: 100,
      upThreshold: 150,
    },
  },
  pushup: {
    id: 'pushup',
    name: 'Push-Up',
    type: 'reps',
    defaultReps: 10,
    defaultSets: 3,
    muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
    ghostKeyframes: [PUSHUP_UP, PUSHUP_DOWN, PUSHUP_UP],
    phaseDurations: [1.0, 1.0, 1.0],
    formRules: {
      checkElbowAngle: {
        joint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
        minAngle: 40,
        maxAngle: 175,
        downThreshold: 80,
        upThreshold: 155,
        feedback: {
          tooHigh: 'Go lower — chest near the ground',
          elbowFlare: 'Tuck your elbows closer',
        },
      },
      checkBodyLine: {
        joint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_ANKLE],
        minAngle: 150,
        feedback: {
          hipDrop: 'Keep your hips up — straight body line',
          hipPike: 'Lower your hips — don\'t pike up',
        },
      },
    },
    repDetection: {
      trackJoint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
      downThreshold: 80,
      upThreshold: 150,
    },
  },
  plank: {
    id: 'plank',
    name: 'Plank',
    type: 'time',
    defaultDuration: 30,
    defaultSets: 3,
    muscleGroups: ['Core', 'Shoulders', 'Glutes'],
    ghostKeyframes: [PLANK_HOLD],
    phaseDurations: [2.0],
    formRules: {
      checkBodyLine: {
        joint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_ANKLE],
        minAngle: 155,
        feedback: {
          hipDrop: 'Hips dropping — engage your core',
          hipPike: 'Hips too high — lower them',
        },
      },
    },
    repDetection: null,
  },
  lunge: {
    id: 'lunge',
    name: 'Lunge',
    type: 'reps',
    defaultReps: 10,
    defaultSets: 3,
    muscleGroups: ['Quads', 'Glutes', 'Hamstrings'],
    ghostKeyframes: [LUNGE_STANDING, LUNGE_DOWN, LUNGE_STANDING],
    phaseDurations: [1.2, 1.2, 1.2],
    formRules: {
      checkFrontKnee: {
        joint: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
        minAngle: 70,
        maxAngle: 170,
        downThreshold: 95,
        upThreshold: 155,
        feedback: {
          tooShallow: 'Lunge deeper — 90° at the knee',
          kneeOverToe: 'Keep knee behind toes',
        },
      },
    },
    repDetection: {
      trackJoint: [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
      downThreshold: 100,
      upThreshold: 150,
    },
  },
  deadlift: {
    id: 'deadlift',
    name: 'Deadlift',
    type: 'reps',
    defaultReps: 10,
    defaultSets: 3,
    muscleGroups: ['Hamstrings', 'Glutes', 'Lower Back'],
    ghostKeyframes: [DEADLIFT_STANDING, DEADLIFT_DOWN, DEADLIFT_STANDING],
    phaseDurations: [1.5, 1.5, 1.5],
    formRules: {
      checkHipHinge: {
        joint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
        minAngle: 60,
        maxAngle: 175,
        downThreshold: 100,
        upThreshold: 160,
        feedback: {
          roundedBack: 'Keep your back straight — hinge at hips',
          kneesTooForward: 'Push hips back, not knees forward',
        },
      },
    },
    repDetection: {
      trackJoint: [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
      downThreshold: 100,
      upThreshold: 155,
    },
  },
};

// Animate ghost: given elapsed time, return the interpolated pose
export function getGhostPose(exercise, elapsedTime) {
  const keyframes = exercise.ghostKeyframes;
  const durations = exercise.phaseDurations;

  if (keyframes.length === 1) return keyframes[0];

  const totalDuration = durations.reduce((a, b) => a + b, 0);
  const loopTime = elapsedTime % (totalDuration * 2); // ping-pong

  let forward = loopTime <= totalDuration;
  let t = forward ? loopTime : totalDuration * 2 - loopTime;

  let accumulated = 0;
  for (let i = 0; i < durations.length; i++) {
    if (t <= accumulated + durations[i]) {
      const localT = (t - accumulated) / durations[i];
      const frameIndex = Math.min(i, keyframes.length - 2);
      return lerpPose(keyframes[frameIndex], keyframes[frameIndex + 1] || keyframes[frameIndex], localT);
    }
    accumulated += durations[i];
  }

  return keyframes[keyframes.length - 1];
}
