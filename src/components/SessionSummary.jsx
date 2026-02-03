import {
  Trophy, Target, ThumbsUp, ThumbsDown, Clock, ArrowLeft,
  CheckCircle2, Zap, TrendingUp,
} from 'lucide-react';

export default function SessionSummary({ data, onBack, onMarkComplete }) {
  const {
    exerciseName = 'Exercise',
    reps = 0,
    goodReps = 0,
    badReps = 0,
    accuracy = 0,
    elapsed = 0,
    exerciseType = 'reps',
  } = data || {};

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const getGrade = (acc) => {
    if (acc >= 90) return { grade: 'A+', color: '#00e676', message: 'Outstanding form!' };
    if (acc >= 80) return { grade: 'A', color: '#00e676', message: 'Great workout!' };
    if (acc >= 70) return { grade: 'B', color: '#00e5ff', message: 'Solid effort!' };
    if (acc >= 55) return { grade: 'C', color: '#ffab00', message: 'Room to improve.' };
    return { grade: 'D', color: '#ff5252', message: 'Focus on form next time.' };
  };

  const { grade, color, message } = getGrade(accuracy);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Zap size={22} color="#00e5ff" />
        <span style={styles.logoText}>Session Complete</span>
      </div>

      {/* Grade circle */}
      <div style={styles.gradeSection}>
        <div style={{ ...styles.gradeCircle, borderColor: color }}>
          <span style={{ ...styles.gradeText, color }}>{grade}</span>
        </div>
        <h2 style={styles.exerciseTitle}>{exerciseName}</h2>
        <p style={{ ...styles.message, color }}>{message}</p>
      </div>

      {/* Stats grid */}
      <div style={styles.statsGrid}>
        {exerciseType === 'reps' ? (
          <StatCard
            icon={<TrendingUp size={20} color="#00e5ff" />}
            label="Total Reps"
            value={reps}
            color="#00e5ff"
          />
        ) : (
          <StatCard
            icon={<Clock size={20} color="#00e5ff" />}
            label="Hold Time"
            value={formatTime(elapsed)}
            color="#00e5ff"
          />
        )}
        <StatCard
          icon={<Target size={20} color={color} />}
          label="Accuracy"
          value={`${accuracy}%`}
          color={color}
        />
        <StatCard
          icon={<ThumbsUp size={20} color="#00e676" />}
          label="Good Reps"
          value={goodReps}
          color="#00e676"
        />
        <StatCard
          icon={<ThumbsDown size={20} color="#ff5252" />}
          label="Bad Reps"
          value={badReps}
          color="#ff5252"
        />
        <StatCard
          icon={<Clock size={20} color="#888" />}
          label="Duration"
          value={formatTime(elapsed)}
          color="#fff"
        />
        <StatCard
          icon={<Trophy size={20} color="#ffab00" />}
          label="Best Streak"
          value={data?.bestStreak || 0}
          color="#ffab00"
        />
      </div>

      {/* Rep breakdown bar */}
      {exerciseType === 'reps' && reps > 0 && (
        <div style={styles.breakdownSection}>
          <span style={styles.breakdownLabel}>Rep Quality</span>
          <div style={styles.breakdownBar}>
            <div
              style={{
                ...styles.breakdownGood,
                width: `${(goodReps / Math.max(reps, 1)) * 100}%`,
              }}
            />
            <div
              style={{
                ...styles.breakdownBad,
                width: `${(badReps / Math.max(reps, 1)) * 100}%`,
              }}
            />
          </div>
          <div style={styles.breakdownLegend}>
            <span style={{ color: '#00e676', fontSize: 12 }}>Good: {goodReps}</span>
            <span style={{ color: '#ff5252', fontSize: 12 }}>Needs Work: {badReps}</span>
          </div>
        </div>
      )}

      {/* Actions */}
      <div style={styles.actions}>
        <button style={styles.completeBtn} onClick={onMarkComplete}>
          <CheckCircle2 size={18} />
          Mark Day Complete & Return
        </button>
        <button style={styles.backBtn} onClick={onBack}>
          <ArrowLeft size={16} />
          Back to Schedule
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div style={styles.statCard}>
      {icon}
      <span style={{ ...styles.statValue, color }}>{value}</span>
      <span style={styles.statLabel}>{label}</span>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100dvh',
    padding: '24px 20px',
    maxWidth: 480,
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 32,
    alignSelf: 'flex-start',
  },
  logoText: {
    fontSize: 20,
    fontWeight: 800,
    color: '#fff',
  },
  gradeSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: 32,
  },
  gradeCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    border: '4px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  gradeText: {
    fontSize: 40,
    fontWeight: 900,
  },
  exerciseTitle: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 700,
    margin: 0,
  },
  message: {
    fontSize: 14,
    marginTop: 6,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 10,
    width: '100%',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    padding: '14px 10px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
    border: '1px solid #262626',
  },
  statValue: {
    fontSize: 22,
    fontWeight: 800,
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 600,
    textAlign: 'center',
  },
  breakdownSection: {
    width: '100%',
    marginBottom: 28,
  },
  breakdownLabel: {
    color: '#888',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 600,
    marginBottom: 8,
    display: 'block',
  },
  breakdownBar: {
    display: 'flex',
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    backgroundColor: '#222',
    marginBottom: 8,
  },
  breakdownGood: {
    backgroundColor: '#00e676',
    height: '100%',
    transition: 'width 0.5s ease',
  },
  breakdownBad: {
    backgroundColor: '#ff5252',
    height: '100%',
    transition: 'width 0.5s ease',
  },
  breakdownLegend: {
    display: 'flex',
    justifyContent: 'space-between',
  },
  actions: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    marginTop: 'auto',
    paddingTop: 16,
  },
  completeBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: '14px',
    backgroundColor: '#00e676',
    color: '#000',
    border: 'none',
    borderRadius: 14,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
    padding: '12px',
    backgroundColor: 'transparent',
    color: '#888',
    border: '1px solid #333',
    borderRadius: 14,
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
};
