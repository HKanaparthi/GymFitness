import { Flame, Target, Repeat, Trophy } from 'lucide-react';

export default function LiveStats({ reps, elapsed, accuracy, streak, exerciseType, plankTimeLeft }) {
  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const getAccuracyColor = (val) => {
    if (val >= 80) return '#00e676';
    if (val >= 50) return '#ffab00';
    return '#ff5252';
  };

  return (
    <div style={styles.container}>
      {exerciseType === 'time' ? (
        <>
          <StatBox
            icon={<Flame size={18} color="#00e5ff" />}
            label="Hold Time"
            value={formatTime(elapsed)}
            color="#00e5ff"
          />
          {plankTimeLeft !== undefined && (
            <StatBox
              icon={<Target size={18} color="#ffab00" />}
              label="Remaining"
              value={formatTime(Math.max(0, plankTimeLeft))}
              color="#ffab00"
            />
          )}
        </>
      ) : (
        <StatBox
          icon={<Repeat size={18} color="#00e5ff" />}
          label="Reps"
          value={reps}
          color="#00e5ff"
        />
      )}
      <StatBox
        icon={<Flame size={18} color="#00e5ff" />}
        label="Time"
        value={formatTime(elapsed)}
        color="#00e5ff"
      />
      <StatBox
        icon={<Target size={18} color={getAccuracyColor(accuracy)} />}
        label="Accuracy"
        value={`${accuracy}%`}
        color={getAccuracyColor(accuracy)}
      />
      <StatBox
        icon={<Trophy size={18} color="#ffab00" />}
        label="Streak"
        value={streak}
        color="#ffab00"
      />
    </div>
  );
}

function StatBox({ icon, label, value, color }) {
  return (
    <div style={styles.stat}>
      {icon}
      <span style={{ ...styles.value, color }}>{value}</span>
      <span style={styles.label}>{label}</span>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    gap: 8,
    padding: '8px 12px',
    backgroundColor: 'rgba(0,0,0,0.85)',
    borderRadius: 16,
    backdropFilter: 'blur(10px)',
  },
  stat: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 2,
    padding: '6px 12px',
    minWidth: 60,
  },
  value: {
    fontSize: 20,
    fontWeight: 800,
    lineHeight: 1.2,
  },
  label: {
    fontSize: 10,
    color: '#888',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 600,
  },
};
