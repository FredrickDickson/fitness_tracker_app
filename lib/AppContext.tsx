import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import {
  getUserProfile, setUserProfile as saveUserProfile,
  getSnapshots, saveSnapshot as storageSaveSnapshot,
  getTarget, saveTarget as storageSaveTarget,
  getWorkouts, getMeals, saveMeal as storageSaveMeal,
  getOnboardingComplete, setOnboardingComplete as storageSetOnboardingComplete,
  UserProfile, Snapshot, TargetBody, Workout, Meal,
} from '@/lib/storage';

interface AppContextValue {
  profile: UserProfile | null;
  setProfile: (p: UserProfile) => Promise<void>;
  snapshots: Snapshot[];
  addSnapshot: (s: Snapshot) => Promise<void>;
  target: TargetBody;
  updateTarget: (t: TargetBody) => Promise<void>;
  workouts: Workout[];
  meals: Meal[];
  todayMeals: Meal[];
  addMeal: (m: Meal) => Promise<void>;
  onboardingComplete: boolean;
  completeOnboarding: () => Promise<void>;
  isLoading: boolean;
  currentSnapshot: Snapshot | null;
  checkedInGym: string | null;
  setCheckedInGym: (gym: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<UserProfile | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [target, setTarget] = useState<TargetBody>({
    bodyFat: 12, muscleMass: 75, bmiTarget: 23, targetWeight: 78, waistTarget: 80, timelineWeeks: 16,
  });
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [onboardingComplete, setOnboardingState] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [checkedInGym, setCheckedInGym] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [p, s, t, w, m, o] = await Promise.all([
        getUserProfile(), getSnapshots(), getTarget(), getWorkouts(), getMeals(), getOnboardingComplete(),
      ]);
      if (p) setProfileState(p);
      setSnapshots(s);
      setTarget(t);
      setWorkouts(w);
      setMeals(m);
      setOnboardingState(o);
      setIsLoading(false);
    })();
  }, []);

  const setProfile = useCallback(async (p: UserProfile) => {
    setProfileState(p);
    await saveUserProfile(p);
  }, []);

  const addSnapshot = useCallback(async (s: Snapshot) => {
    setSnapshots(prev => [s, ...prev]);
    await storageSaveSnapshot(s);
  }, []);

  const updateTarget = useCallback(async (t: TargetBody) => {
    setTarget(t);
    await storageSaveTarget(t);
  }, []);

  const addMeal = useCallback(async (m: Meal) => {
    setMeals(prev => [m, ...prev]);
    await storageSaveMeal(m);
  }, []);

  const completeOnboarding = useCallback(async () => {
    setOnboardingState(true);
    await storageSetOnboardingComplete();
  }, []);

  const todayMeals = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return meals.filter(m => m.date === today);
  }, [meals]);

  const currentSnapshot = useMemo(() => snapshots[0] || null, [snapshots]);

  const value = useMemo(() => ({
    profile, setProfile, snapshots, addSnapshot, target, updateTarget,
    workouts, meals, todayMeals, addMeal, onboardingComplete, completeOnboarding,
    isLoading, currentSnapshot, checkedInGym, setCheckedInGym,
  }), [profile, setProfile, snapshots, addSnapshot, target, updateTarget,
    workouts, meals, todayMeals, addMeal, onboardingComplete, completeOnboarding,
    isLoading, currentSnapshot, checkedInGym]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
