// ─── Rep Counter & Form Analysis Engine ───

import { calcAngle, LANDMARKS } from './exercises';

// State machine for rep detection
export function createRepCounter(exercise) {
  return {
    exercise,
    phase: 'up', // 'up' or 'down'
    reps: 0,
    lastAngle: null,
    goodReps: 0,
    badReps: 0,
    currentFormGood: true,
    angleHistory: [],
    streak: 0,
  };
}

// Get relevant angle from landmarks for the exercise
function getTrackingAngle(landmarks, repDetection) {
  if (!repDetection) return null;
  const [a, b, c] = repDetection.trackJoint;
  const la = landmarks[a];
  const lb = landmarks[b];
  const lc = landmarks[c];
  if (!la || !lb || !lc) return null;
  return calcAngle(la, lb, lc);
}

// Process a frame of landmarks and return updated state + feedback
export function processFrame(state, landmarks, exercise) {
  if (!landmarks || landmarks.length === 0) {
    return { ...state, feedback: [], formScore: 0 };
  }

  const result = { ...state };
  const feedback = [];
  let formScore = 100;

  // ─── Form checking ───
  const rules = exercise.formRules;
  for (const ruleKey of Object.keys(rules)) {
    const rule = rules[ruleKey];
    const [ai, bi, ci] = rule.joint;
    const a = landmarks[ai];
    const b = landmarks[bi];
    const c = landmarks[ci];

    if (!a || !b || !c) continue;

    const angle = calcAngle(a, b, c);

    // Check specific form issues
    if (ruleKey === 'checkKneeAngle' || ruleKey === 'checkFrontKnee') {
      if (angle > (rule.upThreshold || 170)) {
        // standing - fine
      } else if (angle > (rule.downThreshold || 100)) {
        // mid range
        if (rule.feedback.tooShallow && state.phase === 'down') {
          feedback.push(rule.feedback.tooShallow);
          formScore -= 15;
        }
      }
    }

    if (ruleKey === 'checkBackAngle' || ruleKey === 'checkHipHinge') {
      if (angle < (rule.minAngle || 60)) {
        const msg = rule.feedback.roundedBack || rule.feedback.tooForward;
        if (msg) {
          feedback.push(msg);
          formScore -= 20;
        }
      }
    }

    if (ruleKey === 'checkElbowAngle') {
      if (angle > (rule.upThreshold || 160) && state.phase === 'down') {
        if (rule.feedback.tooHigh) {
          feedback.push(rule.feedback.tooHigh);
          formScore -= 15;
        }
      }
    }

    if (ruleKey === 'checkBodyLine') {
      if (angle < (rule.minAngle || 155)) {
        const diff = rule.minAngle - angle;
        if (diff > 20) {
          feedback.push(rule.feedback.hipDrop || 'Fix body alignment');
          formScore -= 25;
        } else if (diff > 10) {
          feedback.push(rule.feedback.hipPike || rule.feedback.hipDrop || 'Adjust alignment');
          formScore -= 10;
        }
      }
    }
  }

  formScore = Math.max(0, Math.min(100, formScore));
  result.currentFormGood = formScore >= 70;

  // ─── Rep detection ───
  if (exercise.repDetection) {
    const angle = getTrackingAngle(landmarks, exercise.repDetection);
    if (angle !== null) {
      result.lastAngle = angle;
      result.angleHistory = [...state.angleHistory.slice(-30), angle];

      const { downThreshold, upThreshold } = exercise.repDetection;

      if (state.phase === 'up' && angle < downThreshold) {
        result.phase = 'down';
      } else if (state.phase === 'down' && angle > upThreshold) {
        result.phase = 'up';
        result.reps = state.reps + 1;

        if (result.currentFormGood) {
          result.goodReps = state.goodReps + 1;
          result.streak = state.streak + 1;
        } else {
          result.badReps = state.badReps + 1;
          result.streak = 0;
        }
      }
    }
  }

  result.feedback = feedback.length > 0 ? feedback : ['Good form — keep going!'];
  result.formScore = formScore;

  return result;
}

// Calculate alignment score between user pose and ghost pose (0-100)
export function calculateAlignment(userLandmarks, ghostPose) {
  if (!userLandmarks || userLandmarks.length === 0 || !ghostPose) return 0;

  const jointIndices = [
    LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER,
    LANDMARKS.LEFT_ELBOW, LANDMARKS.RIGHT_ELBOW,
    LANDMARKS.LEFT_WRIST, LANDMARKS.RIGHT_WRIST,
    LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP,
    LANDMARKS.LEFT_KNEE, LANDMARKS.RIGHT_KNEE,
    LANDMARKS.LEFT_ANKLE, LANDMARKS.RIGHT_ANKLE,
  ];

  let totalDist = 0;
  let counted = 0;

  for (const idx of jointIndices) {
    const user = userLandmarks[idx];
    const ghost = ghostPose[idx];
    if (!user || !ghost) continue;

    const dx = user.x - ghost.x;
    const dy = user.y - ghost.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    totalDist += dist;
    counted++;
  }

  if (counted === 0) return 0;

  const avgDist = totalDist / counted;
  // Convert distance to score (0.0 = perfect, 0.3+ = bad)
  const score = Math.max(0, Math.min(100, (1 - avgDist / 0.25) * 100));
  return Math.round(score);
}
