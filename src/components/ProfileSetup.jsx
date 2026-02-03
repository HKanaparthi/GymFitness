import { useState } from 'react';
import { User, Dumbbell, Target, Calendar, ChevronRight, ChevronLeft, Zap } from 'lucide-react';

const STEPS = [
  { key: 'weight', title: 'Body Weight', subtitle: 'Help us calibrate your weights', icon: User },
  { key: 'experience', title: 'Experience Level', subtitle: 'Where are you in your fitness journey?', icon: Dumbbell },
  { key: 'goal', title: 'Fitness Goal', subtitle: 'What are you training for?', icon: Target },
  { key: 'days', title: 'Training Days', subtitle: 'How many days per week?', icon: Calendar },
];

export default function ProfileSetup({ onComplete }) {
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({
    weight: 70,
    experience: '',
    goal: '',
    daysPerWeek: 0,
  });
  const [animating, setAnimating] = useState(false);

  const goNext = () => {
    if (step < STEPS.length - 1) {
      setAnimating(true);
      setTimeout(() => {
        setStep(step + 1);
        setAnimating(false);
      }, 200);
    } else {
      onComplete(profile);
    }
  };

  const goBack = () => {
    if (step > 0) {
      setAnimating(true);
      setTimeout(() => {
        setStep(step - 1);
        setAnimating(false);
      }, 200);
    }
  };

  const canProceed = () => {
    switch (STEPS[step].key) {
      case 'weight': return profile.weight > 0;
      case 'experience': return !!profile.experience;
      case 'goal': return !!profile.goal;
      case 'days': return profile.daysPerWeek > 0;
      default: return false;
    }
  };

  const CurrentIcon = STEPS[step].icon;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.logoRow}>
          <Zap size={28} color="#00e5ff" />
          <span style={styles.logoText}>FitCheck</span>
        </div>
        <p style={styles.headerSub}>Set up your profile</p>
      </div>

      {/* Progress bar */}
      <div style={styles.progressBar}>
        {STEPS.map((_, i) => (
          <div
            key={i}
            style={{
              ...styles.progressDot,
              backgroundColor: i <= step ? '#00e5ff' : '#333',
              flex: 1,
              height: 4,
              borderRadius: 2,
              margin: '0 2px',
              transition: 'background-color 0.3s',
            }}
          />
        ))}
      </div>

      {/* Card */}
      <div style={{ ...styles.card, opacity: animating ? 0 : 1, transform: animating ? 'translateY(20px)' : 'translateY(0)' }}>
        <div style={styles.iconCircle}>
          <CurrentIcon size={32} color="#00e5ff" />
        </div>
        <h2 style={styles.title}>{STEPS[step].title}</h2>
        <p style={styles.subtitle}>{STEPS[step].subtitle}</p>

        {/* Step content */}
        <div style={styles.stepContent}>
          {STEPS[step].key === 'weight' && (
            <div style={styles.weightInput}>
              <button style={styles.weightBtn} onClick={() => setProfile({ ...profile, weight: Math.max(30, profile.weight - 1) })}>−</button>
              <div style={styles.weightDisplay}>
                <span style={styles.weightValue}>{profile.weight}</span>
                <span style={styles.weightUnit}>kg</span>
              </div>
              <button style={styles.weightBtn} onClick={() => setProfile({ ...profile, weight: Math.min(200, profile.weight + 1) })}>+</button>
            </div>
          )}

          {STEPS[step].key === 'experience' && (
            <div style={styles.optionGrid}>
              {[
                { value: 'beginner', label: 'Beginner', desc: 'New to training' },
                { value: 'intermediate', label: 'Intermediate', desc: '1-3 years' },
                { value: 'advanced', label: 'Advanced', desc: '3+ years' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  style={{
                    ...styles.optionCard,
                    borderColor: profile.experience === opt.value ? '#00e5ff' : '#333',
                    backgroundColor: profile.experience === opt.value ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                  onClick={() => setProfile({ ...profile, experience: opt.value })}
                >
                  <span style={styles.optionLabel}>{opt.label}</span>
                  <span style={styles.optionDesc}>{opt.desc}</span>
                </button>
              ))}
            </div>
          )}

          {STEPS[step].key === 'goal' && (
            <div style={styles.optionGrid}>
              {[
                { value: 'muscle-gain', label: 'Muscle Gain', desc: 'Build size & strength' },
                { value: 'fat-loss', label: 'Fat Loss', desc: 'Lean down & cut' },
                { value: 'general', label: 'General Fitness', desc: 'Stay active & healthy' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  style={{
                    ...styles.optionCard,
                    borderColor: profile.goal === opt.value ? '#00e5ff' : '#333',
                    backgroundColor: profile.goal === opt.value ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                  onClick={() => setProfile({ ...profile, goal: opt.value })}
                >
                  <span style={styles.optionLabel}>{opt.label}</span>
                  <span style={styles.optionDesc}>{opt.desc}</span>
                </button>
              ))}
            </div>
          )}

          {STEPS[step].key === 'days' && (
            <div style={styles.daysRow}>
              {[3, 4, 5].map((d) => (
                <button
                  key={d}
                  style={{
                    ...styles.dayBtn,
                    borderColor: profile.daysPerWeek === d ? '#00e5ff' : '#333',
                    backgroundColor: profile.daysPerWeek === d ? 'rgba(0,229,255,0.08)' : 'transparent',
                  }}
                  onClick={() => setProfile({ ...profile, daysPerWeek: d })}
                >
                  <span style={styles.dayNumber}>{d}</span>
                  <span style={styles.dayLabel}>days/week</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div style={styles.navRow}>
        {step > 0 && (
          <button style={styles.backBtn} onClick={goBack}>
            <ChevronLeft size={20} />
            Back
          </button>
        )}
        <div style={{ flex: 1 }} />
        <button
          style={{
            ...styles.nextBtn,
            opacity: canProceed() ? 1 : 0.4,
            pointerEvents: canProceed() ? 'auto' : 'none',
          }}
          onClick={goNext}
        >
          {step === STEPS.length - 1 ? 'Get Started' : 'Next'}
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100dvh',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 20px',
    maxWidth: 480,
    margin: '0 auto',
  },
  header: {
    marginBottom: 24,
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    marginBottom: 4,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 800,
    color: '#fff',
    letterSpacing: '-0.5px',
  },
  headerSub: {
    color: '#888',
    fontSize: 14,
    marginTop: 4,
  },
  progressBar: {
    display: 'flex',
    marginBottom: 32,
  },
  card: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    transition: 'opacity 0.2s, transform 0.2s',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(0,229,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 700,
    margin: 0,
  },
  subtitle: {
    color: '#888',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 32,
  },
  stepContent: {
    width: '100%',
  },
  weightInput: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  weightBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    border: '2px solid #333',
    backgroundColor: 'transparent',
    color: '#fff',
    fontSize: 24,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'border-color 0.2s',
  },
  weightDisplay: {
    display: 'flex',
    alignItems: 'baseline',
    gap: 6,
  },
  weightValue: {
    fontSize: 56,
    fontWeight: 800,
    color: '#00e5ff',
    lineHeight: 1,
  },
  weightUnit: {
    fontSize: 18,
    color: '#888',
    fontWeight: 500,
  },
  optionGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  optionCard: {
    padding: '16px 20px',
    borderRadius: 12,
    border: '2px solid #333',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  optionLabel: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 600,
  },
  optionDesc: {
    color: '#888',
    fontSize: 13,
  },
  daysRow: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
  },
  dayBtn: {
    flex: 1,
    maxWidth: 120,
    padding: '24px 16px',
    borderRadius: 16,
    border: '2px solid #333',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'center',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  dayNumber: {
    fontSize: 36,
    fontWeight: 800,
    color: '#00e5ff',
  },
  dayLabel: {
    fontSize: 13,
    color: '#888',
  },
  navRow: {
    display: 'flex',
    alignItems: 'center',
    paddingTop: 24,
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    background: 'none',
    border: 'none',
    color: '#888',
    fontSize: 15,
    cursor: 'pointer',
    padding: '10px 0',
  },
  nextBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#00e5ff',
    color: '#000',
    border: 'none',
    borderRadius: 12,
    padding: '12px 28px',
    fontSize: 16,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
};
