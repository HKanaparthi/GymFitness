import { useState } from 'react';
import {
  Calendar, CheckCircle2, Circle, Dumbbell, Clock, ChevronRight,
  Sunrise, Sunset, Timer, Zap, ArrowLeft, Play,
} from 'lucide-react';
import { generateSplit, getTimeRecommendation } from '../utils/splitGenerator';

const TIME_ICONS = { sunrise: Sunrise, sunset: Sunset, clock: Timer };

export default function WeeklyPlanner({ profile, onStartWorkout, onReset }) {
  const [split] = useState(() => generateSplit(profile.daysPerWeek, profile.weight, profile.experience, profile.goal));
  const [completedDays, setCompletedDays] = useState(new Set());
  const [expandedDay, setExpandedDay] = useState(null);

  const timeRec = getTimeRecommendation(profile.goal);
  const TimeIcon = TIME_ICONS[timeRec.icon] || Timer;

  const toggleComplete = (dayIndex) => {
    setCompletedDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayIndex)) next.delete(dayIndex);
      else next.add(dayIndex);
      return next;
    });
  };

  const completedCount = completedDays.size;
  const totalDays = split?.days.length || 0;
  const progressPct = totalDays > 0 ? (completedCount / totalDays) * 100 : 0;

  if (!split) return <div style={{ color: '#fff', padding: 20 }}>Error generating split.</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button style={styles.resetBtn} onClick={onReset}>
            <ArrowLeft size={18} />
          </button>
          <div>
            <div style={styles.logoRow}>
              <Zap size={22} color="#00e5ff" />
              <span style={styles.logoText}>FitCheck</span>
            </div>
          </div>
        </div>
        <div style={styles.weekBadge}>
          <Calendar size={14} color="#00e5ff" />
          <span>{completedCount}/{totalDays} days</span>
        </div>
      </div>

      {/* Progress */}
      <div style={styles.progressSection}>
        <div style={styles.progressBarBg}>
          <div style={{ ...styles.progressBarFill, width: `${progressPct}%` }} />
        </div>
        <p style={styles.splitName}>{split.name}</p>
      </div>

      {/* Time recommendation */}
      <div style={styles.timeCard}>
        <div style={styles.timeIconWrap}>
          <TimeIcon size={24} color="#00e5ff" />
        </div>
        <div style={styles.timeInfo}>
          <span style={styles.timeLabel}>Best Time to Train</span>
          <span style={styles.timeValue}>{timeRec.time}</span>
          <span style={styles.timeReason}>{timeRec.reason}</span>
        </div>
      </div>

      {/* Days */}
      <div style={styles.daysSection}>
        <h3 style={styles.sectionTitle}>Your Weekly Split</h3>
        {split.days.map((day, index) => {
          const isCompleted = completedDays.has(index);
          const isExpanded = expandedDay === index;

          return (
            <div key={index} style={styles.dayCard}>
              <button
                style={styles.dayHeader}
                onClick={() => setExpandedDay(isExpanded ? null : index)}
              >
                <div style={styles.dayLeft}>
                  <button
                    style={{
                      ...styles.checkBtn,
                      color: isCompleted ? '#00e676' : '#555',
                    }}
                    onClick={(e) => { e.stopPropagation(); toggleComplete(index); }}
                  >
                    {isCompleted ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                  </button>
                  <div>
                    <div style={styles.dayName}>
                      <span style={{ color: isCompleted ? '#00e676' : '#fff' }}>Day {day.dayNumber}</span>
                      <span style={styles.dayDash}>—</span>
                      <span style={{ color: isCompleted ? '#00e676' : '#00e5ff' }}>{day.name}</span>
                    </div>
                    <span style={styles.dayLabel}>{day.label}</span>
                  </div>
                </div>
                <ChevronRight
                  size={18}
                  color="#555"
                  style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }}
                />
              </button>

              {isExpanded && (
                <div style={styles.exerciseList}>
                  {day.exercises.map((ex, ei) => (
                    <div key={ei} style={styles.exerciseRow}>
                      <div style={styles.exerciseInfo}>
                        <Dumbbell size={16} color="#00e5ff" />
                        <div>
                          <span style={styles.exName}>{ex.name}</span>
                          <span style={styles.exMuscles}>{ex.muscleGroups.join(', ')}</span>
                        </div>
                      </div>
                      <div style={styles.exerciseDetails}>
                        <span style={styles.exSets}>
                          {ex.type === 'time'
                            ? `${ex.sets} × ${ex.duration}s`
                            : `${ex.sets} × ${ex.reps}`}
                        </span>
                        <span style={styles.exWeight}>{ex.recommendedWeight}</span>
                      </div>
                      <button
                        style={styles.startExBtn}
                        onClick={() => onStartWorkout(ex.id, day.dayNumber, index)}
                      >
                        <Play size={14} fill="#000" color="#000" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Expose markComplete for external use
WeeklyPlanner.markComplete = null;

const styles = {
  container: {
    minHeight: '100dvh',
    padding: '20px 16px',
    maxWidth: 520,
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  resetBtn: {
    background: 'none',
    border: 'none',
    color: '#888',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  logoText: {
    fontSize: 20,
    fontWeight: 800,
    color: '#fff',
  },
  weekBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,229,255,0.1)',
    padding: '6px 14px',
    borderRadius: 20,
    fontSize: 13,
    color: '#00e5ff',
    fontWeight: 600,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: '#222',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00e5ff',
    borderRadius: 3,
    transition: 'width 0.4s ease',
  },
  splitName: {
    color: '#888',
    fontSize: 13,
    marginTop: 8,
  },
  timeCard: {
    display: 'flex',
    gap: 14,
    padding: '16px 18px',
    backgroundColor: 'rgba(0,229,255,0.06)',
    border: '1px solid rgba(0,229,255,0.15)',
    borderRadius: 14,
    marginBottom: 28,
  },
  timeIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,229,255,0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  timeInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  timeLabel: {
    color: '#888',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: 600,
  },
  timeValue: {
    color: '#00e5ff',
    fontSize: 15,
    fontWeight: 700,
  },
  timeReason: {
    color: '#aaa',
    fontSize: 12,
    lineHeight: '1.4',
    marginTop: 2,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 700,
    marginBottom: 14,
  },
  daysSection: {
    marginBottom: 40,
  },
  dayCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
    border: '1px solid #262626',
  },
  dayHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '14px 16px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
  },
  dayLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  checkBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
  },
  dayName: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    fontSize: 15,
    fontWeight: 600,
  },
  dayDash: {
    color: '#444',
  },
  dayLabel: {
    fontSize: 12,
    color: '#888',
  },
  exerciseList: {
    padding: '4px 16px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  exerciseRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    backgroundColor: '#222',
    borderRadius: 10,
  },
  exerciseInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  exName: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 600,
    display: 'block',
  },
  exMuscles: {
    color: '#777',
    fontSize: 11,
  },
  exerciseDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end',
    gap: 2,
  },
  exSets: {
    color: '#00e5ff',
    fontSize: 13,
    fontWeight: 600,
  },
  exWeight: {
    color: '#888',
    fontSize: 11,
  },
  startExBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#00e5ff',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
};
