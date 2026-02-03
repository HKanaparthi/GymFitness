import { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowLeft, Video, VideoOff, StopCircle, Loader2 } from 'lucide-react';
import { EXERCISES, getGhostPose, SKELETON_CONNECTIONS, LANDMARKS } from '../utils/exercises';
import { initPoseLandmarker, detectPose, destroyPoseLandmarker } from '../utils/poseDetection';
import { createRepCounter, processFrame, calculateAlignment } from '../utils/repCounter';
import LiveStats from './LiveStats';

// Ghost skeleton connections (same as user but we define them here for the ghost)
const GHOST_BONES = [
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_HIP],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP],
  [LANDMARKS.LEFT_SHOULDER, LANDMARKS.LEFT_ELBOW],
  [LANDMARKS.RIGHT_SHOULDER, LANDMARKS.RIGHT_ELBOW],
  [LANDMARKS.LEFT_ELBOW, LANDMARKS.LEFT_WRIST],
  [LANDMARKS.RIGHT_ELBOW, LANDMARKS.RIGHT_WRIST],
  [LANDMARKS.LEFT_HIP, LANDMARKS.LEFT_KNEE],
  [LANDMARKS.RIGHT_HIP, LANDMARKS.RIGHT_KNEE],
  [LANDMARKS.LEFT_KNEE, LANDMARKS.LEFT_ANKLE],
  [LANDMARKS.RIGHT_KNEE, LANDMARKS.RIGHT_ANKLE],
];

const GHOST_JOINTS = [
  LANDMARKS.NOSE,
  LANDMARKS.LEFT_SHOULDER, LANDMARKS.RIGHT_SHOULDER,
  LANDMARKS.LEFT_ELBOW, LANDMARKS.RIGHT_ELBOW,
  LANDMARKS.LEFT_WRIST, LANDMARKS.RIGHT_WRIST,
  LANDMARKS.LEFT_HIP, LANDMARKS.RIGHT_HIP,
  LANDMARKS.LEFT_KNEE, LANDMARKS.RIGHT_KNEE,
  LANDMARKS.LEFT_ANKLE, LANDMARKS.RIGHT_ANKLE,
];

export default function WorkoutScreen({ exerciseId, onFinish }) {
  const exercise = EXERCISES[exerciseId];
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const startTimeRef = useRef(null);
  const repStateRef = useRef(createRepCounter(exercise));
  const ghostTimeRef = useRef(0);
  const lastFrameTimeRef = useRef(0);
  const accuracySamplesRef = useRef([]);

  const [loading, setLoading] = useState(true);
  const [cameraReady, setCameraReady] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    reps: 0, elapsed: 0, accuracy: 0, streak: 0,
    feedback: ['Initializing...'],
    formScore: 100,
  });
  const [cameraOn, setCameraOn] = useState(true);

  // Start camera and MediaPipe
  useEffect(() => {
    let stream = null;
    let cancelled = false;

    async function setup() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
          audio: false,
        });

        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }

        const video = videoRef.current;
        if (!video) return;

        video.srcObject = stream;
        await video.play();
        setCameraReady(true);

        await initPoseLandmarker();
        if (cancelled) return;

        setLoading(false);
        startTimeRef.current = performance.now();
        ghostTimeRef.current = 0;
        lastFrameTimeRef.current = performance.now();

        requestDetectionLoop();
      } catch (err) {
        console.error('Setup error:', err);
        if (!cancelled) {
          setError(err.message || 'Failed to start camera or pose detection');
          setLoading(false);
        }
      }
    }

    setup();

    return () => {
      cancelled = true;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (stream) stream.getTracks().forEach(t => t.stop());
      destroyPoseLandmarker();
    };
  }, [exerciseId]);

  const requestDetectionLoop = useCallback(() => {
    function loop() {
      if (!videoRef.current || !canvasRef.current) {
        animFrameRef.current = requestAnimationFrame(loop);
        return;
      }

      const now = performance.now();
      const dt = (now - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = now;
      ghostTimeRef.current += dt;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      // Match canvas to video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Detect pose
      const landmarks = detectPose(video);

      // Get ghost pose
      const ghostPose = getGhostPose(exercise, ghostTimeRef.current);

      // Calculate alignment
      let alignment = 0;
      if (landmarks) {
        alignment = calculateAlignment(landmarks, ghostPose);
        accuracySamplesRef.current.push(alignment);
        if (accuracySamplesRef.current.length > 300) {
          accuracySamplesRef.current = accuracySamplesRef.current.slice(-300);
        }
      }

      // ─── Draw ghost trainer (FIRST, so it appears behind user) ───
      drawGhostBody(ctx, ghostPose, canvas.width, canvas.height);

      // ─── Draw user skeleton on top ───
      if (landmarks) {
        const repState = repStateRef.current;
        const newState = processFrame(repState, landmarks, exercise);
        repStateRef.current = newState;

        drawUserPoints(ctx, landmarks, canvas.width, canvas.height, newState.formScore);

        const elapsed = startTimeRef.current ? (now - startTimeRef.current) / 1000 : 0;
        const avgAccuracy = accuracySamplesRef.current.length > 0
          ? Math.round(accuracySamplesRef.current.reduce((a, b) => a + b, 0) / accuracySamplesRef.current.length)
          : 0;

        setStats({
          reps: newState.reps,
          elapsed,
          accuracy: avgAccuracy,
          streak: newState.streak,
          feedback: newState.feedback || ['Detecting...'],
          formScore: newState.formScore,
        });
      }

      animFrameRef.current = requestAnimationFrame(loop);
    }

    animFrameRef.current = requestAnimationFrame(loop);
  }, [exercise]);

  // ─── Ghost trainer: holographic glowing body ───
  function drawGhostBody(ctx, pose, w, h) {
    if (!pose) return;

    ctx.save();

    // Glow effect
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 18;

    // ── Draw limbs as thick glowing lines ──
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.5)';
    ctx.lineCap = 'round';

    for (const [ai, bi] of GHOST_BONES) {
      const pa = pose[ai];
      const pb = pose[bi];
      if (!pa || !pb) continue;

      ctx.beginPath();
      ctx.moveTo(pa.x * w, pa.y * h);
      ctx.lineTo(pb.x * w, pb.y * h);
      ctx.stroke();
    }

    // ── Draw brighter inner line for depth ──
    ctx.shadowBlur = 6;
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.8)';

    for (const [ai, bi] of GHOST_BONES) {
      const pa = pose[ai];
      const pb = pose[bi];
      if (!pa || !pb) continue;

      ctx.beginPath();
      ctx.moveTo(pa.x * w, pa.y * h);
      ctx.lineTo(pb.x * w, pb.y * h);
      ctx.stroke();
    }

    // ── Draw joint dots ──
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 14;

    for (const idx of GHOST_JOINTS) {
      const pt = pose[idx];
      if (!pt) continue;

      const x = pt.x * w;
      const y = pt.y * h;

      // Outer glow
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
      ctx.fill();

      // Inner bright dot
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 255, 255, 0.85)';
      ctx.fill();
    }

    // ── Draw head circle ──
    const nose = pose[LANDMARKS.NOSE];
    const ls = pose[LANDMARKS.LEFT_SHOULDER];
    const rs = pose[LANDMARKS.RIGHT_SHOULDER];
    if (nose && ls && rs) {
      const shoulderW = Math.sqrt(
        Math.pow((rs.x - ls.x) * w, 2) + Math.pow((rs.y - ls.y) * h, 2)
      );
      const headR = shoulderW * 0.4;
      const hx = nose.x * w;
      const hy = nose.y * h;

      ctx.beginPath();
      ctx.arc(hx, hy - headR * 0.15, headR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
      ctx.lineWidth = 3;
      ctx.shadowBlur = 20;
      ctx.stroke();

      // Inner head ring
      ctx.beginPath();
      ctx.arc(hx, hy - headR * 0.15, headR * 0.7, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.2)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // ── Draw torso fill (faint holographic body) ──
    if (ls && rs) {
      const lh = pose[LANDMARKS.LEFT_HIP];
      const rh = pose[LANDMARKS.RIGHT_HIP];
      if (lh && rh) {
        ctx.beginPath();
        ctx.moveTo(ls.x * w, ls.y * h);
        ctx.lineTo(rs.x * w, rs.y * h);
        ctx.lineTo(rh.x * w, rh.y * h);
        ctx.lineTo(lh.x * w, lh.y * h);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 229, 255, 0.08)';
        ctx.shadowBlur = 0;
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // ─── Simple dot-and-line user skeleton ───
  function drawUserPoints(ctx, landmarks, w, h, formScore) {
    if (!landmarks) return;

    const color = formScore >= 80 ? '#00e676' : formScore >= 50 ? '#ffab00' : '#ff5252';

    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;

    // Lines
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    for (const [si, ei] of SKELETON_CONNECTIONS) {
      const a = landmarks[si];
      const b = landmarks[ei];
      if (!a || !b || a.visibility < 0.5 || b.visibility < 0.5) continue;
      ctx.beginPath();
      ctx.moveTo(a.x * w, a.y * h);
      ctx.lineTo(b.x * w, b.y * h);
      ctx.stroke();
    }

    // Collect unique joint indices from connections
    const drawn = new Set();
    for (const [si, ei] of SKELETON_CONNECTIONS) {
      drawn.add(si);
      drawn.add(ei);
    }

    // Dots
    for (const idx of drawn) {
      const pt = landmarks[idx];
      if (!pt || pt.visibility < 0.5) continue;
      const x = pt.x * w;
      const y = pt.y * h;

      // Outer glow ring
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Inner bright dot
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.restore();
  }

  const handleFinish = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    const state = repStateRef.current;
    const avgAccuracy = accuracySamplesRef.current.length > 0
      ? Math.round(accuracySamplesRef.current.reduce((a, b) => a + b, 0) / accuracySamplesRef.current.length)
      : 0;

    onFinish({
      exerciseName: exercise.name,
      exerciseType: exercise.type,
      reps: state.reps,
      goodReps: state.goodReps,
      badReps: state.badReps,
      accuracy: avgAccuracy,
      elapsed: stats.elapsed,
      bestStreak: state.streak,
    });
  };

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <VideoOff size={48} color="#ff5252" />
          <h3 style={{ color: '#fff', marginTop: 16 }}>Camera Error</h3>
          <p style={{ color: '#aaa', fontSize: 14, textAlign: 'center' }}>{error}</p>
          <button style={styles.backBtnError} onClick={() => onFinish(null)}>
            <ArrowLeft size={16} /> Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Video + Canvas overlay */}
      <div style={styles.videoContainer}>
        <video
          ref={videoRef}
          style={{ ...styles.video, display: cameraOn ? 'block' : 'none' }}
          playsInline
          muted
        />
        {/* Single 2D canvas for both ghost and user */}
        <canvas ref={canvasRef} style={styles.canvas} />

        {loading && (
          <div style={styles.loadingOverlay}>
            <Loader2 size={40} color="#00e5ff" style={{ animation: 'spin 1s linear infinite' }} />
            <p style={{ color: '#fff', marginTop: 12, fontSize: 14 }}>
              Loading pose detection...
            </p>
          </div>
        )}

        {/* Exercise name badge */}
        <div style={styles.exerciseBadge}>
          <span style={styles.exerciseBadgeText}>{exercise.name}</span>
        </div>

        {/* Feedback overlay */}
        {!loading && stats.feedback && stats.feedback.length > 0 && (
          <div style={styles.feedbackOverlay}>
            {stats.feedback.slice(0, 2).map((msg, i) => (
              <div
                key={i}
                style={{
                  ...styles.feedbackBubble,
                  backgroundColor: stats.formScore >= 70
                    ? 'rgba(0, 230, 118, 0.85)'
                    : 'rgba(255, 82, 82, 0.85)',
                }}
              >
                {msg}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Live stats bar */}
      <div style={styles.statsBar}>
        <LiveStats
          reps={stats.reps}
          elapsed={stats.elapsed}
          accuracy={stats.accuracy}
          streak={stats.streak}
          exerciseType={exercise.type}
        />
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <button
          style={styles.controlBtn}
          onClick={() => setCameraOn(!cameraOn)}
        >
          {cameraOn ? <Video size={20} color="#fff" /> : <VideoOff size={20} color="#ff5252" />}
        </button>
        <button style={styles.finishBtn} onClick={handleFinish}>
          <StopCircle size={20} />
          Finish
        </button>
        <button style={styles.controlBtn} onClick={() => onFinish(null)}>
          <ArrowLeft size={20} color="#fff" />
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    height: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#000',
    position: 'relative',
  },
  videoContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  video: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    transform: 'scaleX(-1)',
  },
  canvas: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    transform: 'scaleX(-1)',
    pointerEvents: 'none',
    zIndex: 2,
  },
  loadingOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 10,
  },
  exerciseBadge: {
    position: 'absolute',
    top: 16,
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: '6px 18px',
    borderRadius: 20,
    backdropFilter: 'blur(10px)',
    zIndex: 5,
  },
  exerciseBadgeText: {
    color: '#00e5ff',
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  feedbackOverlay: {
    position: 'absolute',
    bottom: 16,
    left: '50%',
    transform: 'translateX(-50%)',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    alignItems: 'center',
    zIndex: 5,
    maxWidth: '90%',
  },
  feedbackBubble: {
    padding: '8px 18px',
    borderRadius: 20,
    color: '#fff',
    fontSize: 13,
    fontWeight: 700,
    whiteSpace: 'nowrap',
  },
  statsBar: {
    padding: '8px 12px',
    backgroundColor: '#000',
    display: 'flex',
    justifyContent: 'center',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: '12px 20px 24px',
    backgroundColor: '#000',
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    border: '1px solid #333',
    backgroundColor: '#1a1a1a',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
  },
  finishBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 32px',
    backgroundColor: '#ff5252',
    color: '#fff',
    border: 'none',
    borderRadius: 28,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  errorContainer: {
    height: '100dvh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  errorCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    border: '1px solid #333',
    maxWidth: 360,
  },
  backBtnError: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    padding: '10px 20px',
    backgroundColor: 'transparent',
    border: '1px solid #555',
    borderRadius: 10,
    color: '#fff',
    fontSize: 14,
    cursor: 'pointer',
  },
};
