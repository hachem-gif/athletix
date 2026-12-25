export type Language = 'ar' | 'en' | 'fr';
export type ThemeMode = 'dark' | 'light';

export type NavTab = 'home' | 'ai' | 'run' | 'gym' | 'nutrition' | 'community' | 'progress' | 'profile';

export type LocalizedText = {
  ar: string;
  en: string;
  fr: string;
};

export type Gender = 'male' | 'female';
export type FitnessGoal = 'muscle_gain' | 'fat_loss' | 'run_10k' | 'endurance' | 'general';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type NutritionPlanMode = 'bulk' | 'cut' | 'maintain';
export type ProfileVisibility = 'public' | 'friends' | 'private';

export interface UserSettings {
  theme: ThemeMode;
  voiceCoachEnabled: boolean;
  autoPauseGps: boolean;
  notificationsEnabled: boolean;
  profileVisibility: ProfileVisibility;
  shareRoutesPublicly: boolean;
  hideStartEndLocation: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio?: string;
  avatarColor?: string;
  age: number;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  gender: Gender;
  goal: FitnessGoal;
  experience: ExperienceLevel;
  dailyStepGoal: number;
  dailyWaterGoalMl: number;
  nutritionMode: NutritionPlanMode;
  createdAt: string;
}

export interface LocalAccountRecord {
  profile: UserProfile;
  passwordHash: string;
}

export interface ActivityDay {
  date: string; // YYYY-MM-DD
  steps: number;
  activeCalories: number;
  workoutMinutes: number;
  runningKm: number;
}

export interface WeightEntry {
  id: string;
  date: string;
  weightKg: number;
}

export type RunWorkoutType = 'easy' | 'long' | 'interval' | 'recovery' | 'tempo' | 'rest' | 'race';

export interface GpsPoint {
  lat: number;
  lng: number;
  timestamp: number;
  speedMps?: number | null;
}

export interface KmSplit {
  km: number;
  durationSec: number;
  paceSecPerKm: number;
}

export interface SavedRoute {
  id: string;
  name: string;
  date: string;
  distanceKm: number;
  durationSec: number;
  avgPaceSecPerKm: number;
  points: GpsPoint[];
  splits: KmSplit[];
}

export interface RunFeedback {
  fatigue: number; // 1-5
  difficulty: number; // 1-5
  hasPain: boolean;
  painArea?: 'knee' | 'shin' | 'ankle' | 'hamstring' | 'hip' | 'foot' | 'other';
  notes?: string;
  submittedAt: string;
}

export interface RunSession {
  id: string;
  date: string; // YYYY-MM-DD
  distanceKm: number;
  durationSec: number;
  avgPaceSecPerKm: number;
  calories: number;
  type: RunWorkoutType;
  source: 'gps' | 'manual' | 'coach';
  coachWorkoutId?: string;
  feedback?: RunFeedback;
  title?: string;
  routeId?: string;
  splits?: KmSplit[];
  maxSpeedKmh?: number;
}

export interface CoachAssessment {
  currentMaxDistanceKm: number;
  currentPaceSecPerKm: number;
  daysPerWeek: 3 | 4 | 5;
  experience: 'new' | 'returning' | 'regular';
  targetRaceDate: string; // YYYY-MM-DD
  assessedAt: string;
  fitnessLevel: 'beginner' | 'developing' | 'intermediate' | 'ready';
  planWeeks: number; // 8-12
}

export interface CoachWorkout {
  id: string;
  week: number;
  dayOfWeek: number; // 1..7
  type: RunWorkoutType;
  title: LocalizedText;
  description: LocalizedText;
  targetDistanceKm: number;
  targetPaceMinSec: number;
  targetPaceMaxSec: number;
  estimatedMinutes: number;
  warmup: LocalizedText[];
  cooldown: LocalizedText[];
  completed: boolean;
  completedRunId?: string;
  adjustedReason?: LocalizedText;
}

export interface CoachPlan {
  assessment: CoachAssessment;
  workouts: CoachWorkout[];
  readinessScore: number;
  unlockedMilestones: number[]; // [3, 5, 7, 10, 15]
  celebrated10K: boolean;
  lastWarning?: LocalizedText | null;
  lastAdvice?: LocalizedText | null;
  recoveryRecommendation?: LocalizedText | null;
  mileageAdjustmentFactor: number;
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface AIAnalysisResult {
  summary: string;
  strengths: string[];
  improvements: string[];
  recoveryTips: string[];
  weeklyFocus: string;
  motivation: string;
  generatedAt: string;
}

export type MuscleGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'legs' | 'abs';
export type WorkoutCategory = 'muscle' | 'fat_loss' | 'full_body' | 'custom';

export interface Exercise {
  id: string;
  name: LocalizedText;
  muscleGroup: MuscleGroup;
  equipment: LocalizedText;
  difficulty: ExperienceLevel;
  defaultSets: number;
  defaultReps: string;
  defaultRestSec: number;
  caloriesPerSet: number;
  imageUrl?: string;
  motionType?: 'press' | 'pull' | 'squat' | 'core' | 'cardio';
  instructions: LocalizedText[];
}

export interface ExercisePR {
  exerciseId: string;
  maxWeightKg: number;
  bestReps: number;
  estimated1RM: number;
  date: string;
}

export interface WorkoutExerciseConfig {
  exerciseId: string;
  sets: number;
  reps: string;
  restSec: number;
  targetWeightKg?: number;
}

export interface WorkoutProgram {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  category: WorkoutCategory;
  durationMin: number;
  estimatedCalories: number;
  difficulty: ExperienceLevel;
  imageUrl?: string;
  exercises: WorkoutExerciseConfig[];
  isCustom?: boolean;
}

export interface CompletedWorkout {
  id: string;
  date: string;
  programId: string;
  title: string;
  durationMin: number;
  calories: number;
  completedSets: number;
  totalSets: number;
  totalVolumeKg?: number;
}

export type DayScheduleKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type MealSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export interface FoodItem {
  id: string;
  name: LocalizedText;
  servingLabel: LocalizedText;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  category: 'protein' | 'carbs' | 'fats' | 'meal' | 'fruit_veg';
  barcode?: string;
  isCustom?: boolean;
}

export interface LoggedMeal {
  id: string;
  date: string;
  slot: MealSlot;
  foodId: string;
  name: string;
  servings: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface CommunityAthlete {
  id: string;
  name: string;
  handle: string;
  avatarColor: string;
  city: string;
  level: number;
  xp: number;
  weeklyKm: number;
  workoutsThisMonth: number;
  isFollowing: boolean;
}

export interface CommunityComment {
  id: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  type: 'run' | 'workout' | 'achievement' | 'route';
  title: string;
  summary: string;
  metrics?: string;
  routeId?: string;
  createdAt: string;
  likes: number;
  likedByMe: boolean;
  comments: CommunityComment[];
}

export interface RunningGroup {
  id: string;
  name: string;
  city: string;
  description: string;
  memberCount: number;
  joined: boolean;
  weeklyGoalKm: number;
}

export interface ChallengeItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  period: 'weekly' | 'monthly';
  metric: 'km' | 'workouts' | 'steps' | 'xp';
  target: number;
  xpReward: number;
  joined: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'coach' | 'achievement' | 'community' | 'system';
  createdAt: string;
  read: boolean;
}

export interface GamificationState {
  xp: number;
  badges: string[];
  dailyMissionsClaimed: string[]; // date:missionId
}

export interface AthletixState {
  version: number;
  language: Language;
  settings: UserSettings;
  currentUserId: string | null;
  accounts: LocalAccountRecord[];
  profile: UserProfile;
  activityByDate: Record<string, ActivityDay>;
  weightHistory: WeightEntry[];
  runs: RunSession[];
  savedRoutes: SavedRoute[];
  coachPlan: CoachPlan;
  aiMessages: AIChatMessage[];
  aiAnalysis: AIAnalysisResult | null;
  customWorkouts: WorkoutProgram[];
  completedWorkouts: CompletedWorkout[];
  favoriteWorkoutIds: string[];
  exercisePRs: Record<string, ExercisePR>;
  weeklySchedule: Record<DayScheduleKey, string | null>;
  customFoods: FoodItem[];
  loggedMeals: LoggedMeal[];
  waterByDate: Record<string, number>;
  athletes: CommunityAthlete[];
  posts: CommunityPost[];
  groups: RunningGroup[];
  challenges: ChallengeItem[];
  notifications: AppNotification[];
  gamification: GamificationState;
  quoteIndex: number;
}
