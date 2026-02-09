import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ONBOARDING_COMPLETE: 'fitter_onboarding_complete',
  USER_PROFILE: 'fitter_user_profile',
  SNAPSHOTS: 'fitter_snapshots',
  TARGET: 'fitter_target',
  WORKOUTS: 'fitter_workouts',
  MEALS: 'fitter_meals',
  UNIT_SYSTEM: 'fitter_unit_system',
};

export interface UserProfile {
  name: string;
  weight: number;
  bodyFat: number;
  leanMass: number;
  height: number;
  unitSystem: 'metric' | 'imperial';
  createdAt: string;
}

export interface Snapshot {
  id: string;
  date: string;
  weight: number;
  bodyFat: number;
  leanMass: number;
  waist: number;
  chest: number;
  hips: number;
  photos: string[];
  qualityScore: number;
}

export interface TargetBody {
  bodyFat: number;
  muscleMass: number;
  bmiTarget: number;
  targetWeight: number;
  waistTarget: number;
  timelineWeeks: number;
}

export interface Workout {
  id: string;
  title: string;
  date: string;
  duration: number;
  exercises: Exercise[];
  completed: boolean;
}

export interface Exercise {
  name: string;
  sets: number;
  reps: number;
  weight: number;
  equipment: string;
  completed: boolean;
}

export interface Meal {
  id: string;
  date: string;
  category: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export async function getOnboardingComplete(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
  return val === 'true';
}

export async function setOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, 'true');
}

export async function getUserProfile(): Promise<UserProfile | null> {
  const val = await AsyncStorage.getItem(KEYS.USER_PROFILE);
  return val ? JSON.parse(val) : null;
}

export async function setUserProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_PROFILE, JSON.stringify(profile));
}

export async function getSnapshots(): Promise<Snapshot[]> {
  const val = await AsyncStorage.getItem(KEYS.SNAPSHOTS);
  return val ? JSON.parse(val) : getDefaultSnapshots();
}

export async function saveSnapshot(snapshot: Snapshot): Promise<void> {
  const snapshots = await getSnapshots();
  snapshots.unshift(snapshot);
  await AsyncStorage.setItem(KEYS.SNAPSHOTS, JSON.stringify(snapshots));
}

export async function getTarget(): Promise<TargetBody> {
  const val = await AsyncStorage.getItem(KEYS.TARGET);
  return val ? JSON.parse(val) : getDefaultTarget();
}

export async function saveTarget(target: TargetBody): Promise<void> {
  await AsyncStorage.setItem(KEYS.TARGET, JSON.stringify(target));
}

export async function getWorkouts(): Promise<Workout[]> {
  const val = await AsyncStorage.getItem(KEYS.WORKOUTS);
  return val ? JSON.parse(val) : getDefaultWorkouts();
}

export async function saveWorkout(workout: Workout): Promise<void> {
  const workouts = await getWorkouts();
  workouts.unshift(workout);
  await AsyncStorage.setItem(KEYS.WORKOUTS, JSON.stringify(workouts));
}

export async function getMeals(): Promise<Meal[]> {
  const val = await AsyncStorage.getItem(KEYS.MEALS);
  return val ? JSON.parse(val) : getDefaultMeals();
}

export async function saveMeal(meal: Meal): Promise<void> {
  const meals = await getMeals();
  meals.unshift(meal);
  await AsyncStorage.setItem(KEYS.MEALS, JSON.stringify(meals));
}

function getDefaultTarget(): TargetBody {
  return {
    bodyFat: 12,
    muscleMass: 75,
    bmiTarget: 23,
    targetWeight: 78,
    waistTarget: 80,
    timelineWeeks: 16,
  };
}

function getDefaultSnapshots(): Snapshot[] {
  const now = new Date();
  return [
    {
      id: '1',
      date: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      weight: 85,
      bodyFat: 18.5,
      leanMass: 69.3,
      waist: 88,
      chest: 102,
      hips: 96,
      photos: [],
      qualityScore: 82,
    },
    {
      id: '2',
      date: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      weight: 87,
      bodyFat: 20.1,
      leanMass: 69.5,
      waist: 91,
      chest: 103,
      hips: 98,
      photos: [],
      qualityScore: 75,
    },
    {
      id: '3',
      date: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      weight: 89,
      bodyFat: 22.0,
      leanMass: 69.4,
      waist: 94,
      chest: 104,
      hips: 100,
      photos: [],
      qualityScore: 70,
    },
  ];
}

function getDefaultWorkouts(): Workout[] {
  return [
    {
      id: '1',
      title: 'Upper Body Power',
      date: new Date().toISOString(),
      duration: 55,
      completed: false,
      exercises: [
        { name: 'Bench Press', sets: 4, reps: 8, weight: 80, equipment: 'Barbell', completed: false },
        { name: 'Overhead Press', sets: 3, reps: 10, weight: 40, equipment: 'Dumbbells', completed: false },
        { name: 'Bent-Over Row', sets: 4, reps: 8, weight: 70, equipment: 'Barbell', completed: false },
        { name: 'Lateral Raises', sets: 3, reps: 12, weight: 12, equipment: 'Dumbbells', completed: false },
        { name: 'Tricep Dips', sets: 3, reps: 12, weight: 0, equipment: 'Bodyweight', completed: false },
      ],
    },
    {
      id: '2',
      title: 'Lower Body Strength',
      date: new Date(Date.now() + 86400000).toISOString(),
      duration: 50,
      completed: false,
      exercises: [
        { name: 'Barbell Squat', sets: 4, reps: 8, weight: 100, equipment: 'Barbell', completed: false },
        { name: 'Romanian Deadlift', sets: 3, reps: 10, weight: 80, equipment: 'Barbell', completed: false },
        { name: 'Leg Press', sets: 3, reps: 12, weight: 140, equipment: 'Machine', completed: false },
        { name: 'Calf Raises', sets: 4, reps: 15, weight: 60, equipment: 'Machine', completed: false },
      ],
    },
    {
      id: '3',
      title: 'Push & Core',
      date: new Date(Date.now() + 2 * 86400000).toISOString(),
      duration: 45,
      completed: false,
      exercises: [
        { name: 'Incline DB Press', sets: 4, reps: 10, weight: 32, equipment: 'Dumbbells', completed: false },
        { name: 'Cable Flyes', sets: 3, reps: 12, weight: 15, equipment: 'Cable', completed: false },
        { name: 'Plank Hold', sets: 3, reps: 60, weight: 0, equipment: 'Bodyweight', completed: false },
      ],
    },
  ];
}

function getDefaultMeals(): Meal[] {
  const today = new Date().toISOString().split('T')[0];
  return [
    { id: '1', date: today, category: 'breakfast', name: 'Oatmeal with Berries', calories: 380, protein: 14, carbs: 58, fat: 8 },
    { id: '2', date: today, category: 'breakfast', name: 'Protein Shake', calories: 220, protein: 30, carbs: 12, fat: 5 },
    { id: '3', date: today, category: 'lunch', name: 'Grilled Chicken Salad', calories: 450, protein: 42, carbs: 18, fat: 22 },
    { id: '4', date: today, category: 'snack', name: 'Greek Yogurt', calories: 150, protein: 15, carbs: 12, fat: 4 },
  ];
}
