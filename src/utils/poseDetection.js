// ─── MediaPipe PoseLandmarker Setup ───

import { PoseLandmarker, FilesetResolver, DrawingUtils } from '@mediapipe/tasks-vision';

let poseLandmarker = null;
let lastVideoTime = -1;

export async function initPoseLandmarker() {
  if (poseLandmarker) return poseLandmarker;

  const vision = await FilesetResolver.forVisionTasks(
    'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
  );

  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath:
        'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
      delegate: 'GPU',
    },
    runningMode: 'VIDEO',
    numPoses: 1,
  });

  return poseLandmarker;
}

export function detectPose(video) {
  if (!poseLandmarker || !video || video.readyState < 2) return null;

  const now = video.currentTime;
  if (now === lastVideoTime) return null;
  lastVideoTime = now;

  try {
    const result = poseLandmarker.detectForVideo(video, performance.now());
    if (result.landmarks && result.landmarks.length > 0) {
      return result.landmarks[0]; // First person's landmarks
    }
  } catch (e) {
    console.warn('Pose detection error:', e);
  }

  return null;
}

export function destroyPoseLandmarker() {
  if (poseLandmarker) {
    poseLandmarker.close();
    poseLandmarker = null;
  }
  lastVideoTime = -1;
}
