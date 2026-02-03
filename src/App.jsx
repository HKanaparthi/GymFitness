import { useState, useCallback } from 'react';
import ProfileSetup from './components/ProfileSetup';
import WeeklyPlanner from './components/WeeklyPlanner';
import WorkoutScreen from './components/WorkoutScreen';
import SessionSummary from './components/SessionSummary';

const SCREENS = {
  SETUP: 'setup',
  PLANNER: 'planner',
  WORKOUT: 'workout',
  SUMMARY: 'summary',
};

export default function App() {
  const [screen, setScreen] = useState(() => {
    const saved = localStorage.getItem('fitcheck_profile');
    return saved ? SCREENS.PLANNER : SCREENS.SETUP;
  });

  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('fitcheck_profile');
    return saved ? JSON.parse(saved) : null;
  });

  const [currentExercise, setCurrentExercise] = useState(null);
  const [currentDayIndex, setCurrentDayIndex] = useState(null);
  const [sessionData, setSessionData] = useState(null);

  const handleProfileComplete = useCallback((profileData) => {
    setProfile(profileData);
    localStorage.setItem('fitcheck_profile', JSON.stringify(profileData));
    setScreen(SCREENS.PLANNER);
  }, []);

  const handleStartWorkout = useCallback((exerciseId, dayNumber, dayIndex) => {
    setCurrentExercise(exerciseId);
    setCurrentDayIndex(dayIndex);
    setScreen(SCREENS.WORKOUT);
  }, []);

  const handleWorkoutFinish = useCallback((data) => {
    if (!data) {
      setScreen(SCREENS.PLANNER);
      return;
    }
    setSessionData(data);
    setScreen(SCREENS.SUMMARY);
  }, []);

  const handleMarkComplete = useCallback(() => {
    setScreen(SCREENS.PLANNER);
  }, []);

  const handleReset = useCallback(() => {
    localStorage.removeItem('fitcheck_profile');
    setProfile(null);
    setScreen(SCREENS.SETUP);
  }, []);

  return (
    <div className="app-root">
      {screen === SCREENS.SETUP && (
        <ProfileSetup onComplete={handleProfileComplete} />
      )}

      {screen === SCREENS.PLANNER && profile && (
        <WeeklyPlanner
          profile={profile}
          onStartWorkout={handleStartWorkout}
          onReset={handleReset}
        />
      )}

      {screen === SCREENS.WORKOUT && currentExercise && (
        <WorkoutScreen
          exerciseId={currentExercise}
          onFinish={handleWorkoutFinish}
        />
      )}

      {screen === SCREENS.SUMMARY && (
        <SessionSummary
          data={sessionData}
          onBack={() => setScreen(SCREENS.PLANNER)}
          onMarkComplete={handleMarkComplete}
        />
      )}
    </div>
  );
}
