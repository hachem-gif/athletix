import { useCallback, useEffect, useState } from 'react';
import {
  AIAnalysisResult,
  AIChatMessage,
  AthletixState,
  CoachAssessment,
  CommunityPost,
  CompletedWorkout,
  DayScheduleKey,
  ExercisePR,
  FoodItem,
  Language,
  LoggedMeal,
  NutritionPlanMode,
  RunFeedback,
  RunSession,
  SavedRoute,
  UserProfile,
  UserSettings,
  WorkoutProgram,
} from '../types';
import {
  createInitialState,
  DEFAULT_SETTINGS,
  DEFAULT_WEEKLY_SCHEDULE,
  SEED_ATHLETES,
  SEED_CHALLENGES,
  SEED_GROUPS,
  SEED_NOTIFICATIONS,
  SEED_POSTS,
} from '../data/seedData';
import {
  estimate1RM,
  estimateRunCalories,
  getLevelFromXP,
  getTodayISO,
  hashPasswordLocal,
} from '../utils/calculations';
import {
  adaptCoachPlanAfterFeedback,
  checkTenPercentRuleWarning,
  computeReadinessScore,
  generate10KCoachPlan,
} from '../utils/coachEngine';

const STORAGE_KEY = 'athletix_state_v1';

function migrateState(raw: Partial<AthletixState>): AthletixState {
  const fresh = createInitialState();
  if (!raw || typeof raw !== 'object' || !raw.profile || !raw.coachPlan) {
    return fresh;
  }
  return {
    ...fresh,
    ...raw,
    version: 2,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
    savedRoutes: Array.isArray(raw.savedRoutes) ? raw.savedRoutes : [],
    aiMessages: Array.isArray(raw.aiMessages) ? raw.aiMessages : [],
    aiAnalysis: raw.aiAnalysis ?? null,
    favoriteWorkoutIds: Array.isArray(raw.favoriteWorkoutIds) ? raw.favoriteWorkoutIds : fresh.favoriteWorkoutIds,
    exercisePRs: raw.exercisePRs ?? fresh.exercisePRs,
    weeklySchedule: { ...DEFAULT_WEEKLY_SCHEDULE, ...(raw.weeklySchedule ?? {}) },
    athletes: Array.isArray(raw.athletes) && raw.athletes.length > 0 ? raw.athletes : SEED_ATHLETES,
    posts: Array.isArray(raw.posts) && raw.posts.length > 0 ? raw.posts : SEED_POSTS,
    groups: Array.isArray(raw.groups) && raw.groups.length > 0 ? raw.groups : SEED_GROUPS,
    challenges: Array.isArray(raw.challenges) && raw.challenges.length > 0 ? raw.challenges : SEED_CHALLENGES,
    notifications: Array.isArray(raw.notifications) ? raw.notifications : SEED_NOTIFICATIONS,
    gamification: raw.gamification ?? fresh.gamification,
  };
}

function loadState(): AthletixState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return migrateState(JSON.parse(raw) as Partial<AthletixState>);
  } catch {
    return createInitialState();
  }
}

export function useAthletixStore() {
  const [state, setState] = useState<AthletixState>(() => loadState());
  const [show10KCelebration, setShow10KCelebration] = useState(false);

  // Sync RTL/LTR, lang, and Dark/Light theme class on <html>
  useEffect(() => {
    const dir = state.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = state.language;
    if (state.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.language, state.settings.theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const updateSettings = useCallback((updates: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const cycleQuote = useCallback(() => {
    setState((prev) => ({ ...prev, quoteIndex: (prev.quoteIndex + 1) % 5 }));
  }, []);

  const pushNotification = useCallback((title: string, body: string, category: 'coach' | 'achievement' | 'community' | 'system') => {
    setState((prev) => ({
      ...prev,
      notifications: [
        { id: `notif-${Date.now()}`, title, body, category, createdAt: getTodayISO(), read: false },
        ...prev.notifications.slice(0, 29),
      ],
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const addSteps = useCallback((delta: number) => {
    const today = getTodayISO();
    setState((prev) => {
      const current = prev.activityByDate[today] ?? { date: today, steps: 0, activeCalories: 0, workoutMinutes: 0, runningKm: 0 };
      const newSteps = Math.max(0, current.steps + delta);
      const calDelta = Math.round(delta * 0.04);
      return {
        ...prev,
        activityByDate: {
          ...prev.activityByDate,
          [today]: {
            ...current,
            steps: newSteps,
            activeCalories: Math.max(0, current.activeCalories + calDelta),
          },
        },
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + (delta > 0 ? 5 : 0),
        },
      };
    });
  }, []);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setState((prev) => {
      const nextProfile: UserProfile = { ...prev.profile, ...updates };
      const accounts = prev.accounts.map((acc) =>
        acc.profile.id === nextProfile.id ? { ...acc, profile: nextProfile } : acc
      );
      return { ...prev, profile: nextProfile, accounts };
    });
  }, []);

  const setNutritionMode = useCallback((mode: NutritionPlanMode) => {
    updateProfile({ nutritionMode: mode });
  }, [updateProfile]);

  const createAccount = useCallback((name: string, email: string, password: string): { ok: boolean; error?: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!name.trim() || !trimmedEmail || password.length < 4) {
      return { ok: false, error: 'invalid' };
    }
    let duplicate = false;
    setState((prev) => {
      if (prev.accounts.some((a) => a.profile.email.toLowerCase() === trimmedEmail)) {
        duplicate = true;
        return prev;
      }
      const newProfile: UserProfile = {
        ...prev.profile,
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: trimmedEmail,
        createdAt: getTodayISO(),
      };
      return {
        ...prev,
        currentUserId: newProfile.id,
        profile: newProfile,
        accounts: [...prev.accounts, { profile: newProfile, passwordHash: hashPasswordLocal(password) }],
      };
    });
    if (duplicate) return { ok: false, error: 'exists' };
    return { ok: true };
  }, []);

  const signInAccount = useCallback((email: string, password: string): boolean => {
    const trimmedEmail = email.trim().toLowerCase();
    const targetHash = hashPasswordLocal(password);
    let found = false;
    setState((prev) => {
      const match = prev.accounts.find(
        (a) => a.profile.email.toLowerCase() === trimmedEmail && a.passwordHash === targetHash
      );
      if (!match) return prev;
      found = true;
      return { ...prev, currentUserId: match.profile.id, profile: match.profile };
    });
    return found;
  }, []);

  const signOutAccount = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  }, []);

  const logWeight = useCallback((weightKg: number, date?: string) => {
    const targetDate = date || getTodayISO();
    const clean = Number(weightKg.toFixed(1));
    if (!Number.isFinite(clean) || clean < 30 || clean > 250) return;

    setState((prev) => {
      const filtered = prev.weightHistory.filter((w) => w.date !== targetDate);
      const nextHistory = [...filtered, { id: `w-${Date.now()}`, date: targetDate, weightKg: clean }].sort((a, b) =>
        a.date.localeCompare(b.date)
      );
      return {
        ...prev,
        weightHistory: nextHistory,
        profile: { ...prev.profile, weightKg: clean },
      };
    });
  }, []);

  const addRunSession = useCallback(
    (
      payload: Omit<RunSession, 'id' | 'avgPaceSecPerKm' | 'calories'>,
      coachWorkoutId?: string,
      feedback?: RunFeedback,
      routeToSave?: Omit<SavedRoute, 'id'>
    ) => {
      let triggered10K = false;
      setState((prev) => {
        const dist = Math.max(0.1, Number(payload.distanceKm.toFixed(2)));
        const dur = Math.max(60, Math.round(payload.durationSec));
        const pace = Math.round(dur / dist);
        const calories = estimateRunCalories(dist, prev.profile.weightKg);
        const routeId = routeToSave ? `route-${Date.now()}` : undefined;

        const newRun: RunSession = {
          ...payload,
          id: `run-${Date.now()}`,
          distanceKm: dist,
          durationSec: dur,
          avgPaceSecPerKm: pace,
          calories,
          coachWorkoutId,
          feedback,
          routeId,
        };

        const nextRoutes = routeToSave && routeId
          ? [{ ...routeToSave, id: routeId }, ...prev.savedRoutes]
          : prev.savedRoutes;

        const nextRuns = [newRun, ...prev.runs].sort((a, b) => b.date.localeCompare(a.date));
        const actDate = newRun.date;
        const currAct = prev.activityByDate[actDate] ?? { date: actDate, steps: 0, activeCalories: 0, workoutMinutes: 0, runningKm: 0 };

        const nextAct = {
          ...prev.activityByDate,
          [actDate]: {
            ...currAct,
            steps: currAct.steps + Math.round(dist * 1280),
            activeCalories: currAct.activeCalories + calories,
            workoutMinutes: currAct.workoutMinutes + Math.round(dur / 60),
            runningKm: Number((currAct.runningKm + dist).toFixed(2)),
          },
        };

        let nextPlan = { ...prev.coachPlan };
        if (coachWorkoutId && feedback) {
          nextPlan = adaptCoachPlanAfterFeedback(nextPlan, coachWorkoutId, feedback);
        } else if (coachWorkoutId) {
          nextPlan.workouts = nextPlan.workouts.map((w) =>
            w.id === coachWorkoutId ? { ...w, completed: true, completedRunId: newRun.id } : w
          );
        }

        const maxKm = nextRuns.reduce((m, r) => Math.max(m, r.distanceKm), 0);
        const milestones = [3, 5, 7, 10, 15].filter((m) => maxKm >= m);
        const completedCoachCount = nextPlan.workouts.filter((w) => w.completed).length;

        const prevLvl = getLevelFromXP(prev.gamification.xp).level;
        const gainedXp = Math.round(dist * 35 + 40);
        const nextXp = prev.gamification.xp + gainedXp;
        const nextLvl = getLevelFromXP(nextXp).level;
        const nextBadges = new Set(prev.gamification.badges);
        if (maxKm >= 3) nextBadges.add('badge-3k');
        if (maxKm >= 5) nextBadges.add('badge-5k');
        if (maxKm >= 7) nextBadges.add('badge-7k');
        if (maxKm >= 10) nextBadges.add('badge-10k');
        if (maxKm >= 15) nextBadges.add('badge-15k');

        const nextNotifications = [...prev.notifications];
        if (nextLvl > prevLvl) {
          nextNotifications.unshift({
            id: `notif-lvl-${Date.now()}`,
            title: `Level ${nextLvl} Unlocked!`,
            body: `Great consistency! You reached Athlete Level ${nextLvl}.`,
            category: 'achievement',
            createdAt: getTodayISO(),
            read: false,
          });
        }

        if (maxKm >= 10 && !prev.coachPlan.celebrated10K) {
          triggered10K = true;
          nextPlan.celebrated10K = true;
        }

        const ruleWarning = checkTenPercentRuleWarning(nextRuns);
        if (ruleWarning) nextPlan.lastWarning = ruleWarning;

        nextPlan.unlockedMilestones = milestones;
        nextPlan.readinessScore = computeReadinessScore(maxKm, nextRuns.length, completedCoachCount);

        return {
          ...prev,
          runs: nextRuns,
          savedRoutes: nextRoutes,
          activityByDate: nextAct,
          coachPlan: nextPlan,
          notifications: nextNotifications.slice(0, 30),
          gamification: {
            ...prev.gamification,
            xp: nextXp,
            badges: Array.from(nextBadges),
          },
        };
      });

      if (triggered10K) setShow10KCelebration(true);
    },
    []
  );

  const deleteRunSession = useCallback((runId: string) => {
    setState((prev) => ({ ...prev, runs: prev.runs.filter((r) => r.id !== runId) }));
  }, []);

  const deleteSavedRoute = useCallback((routeId: string) => {
    setState((prev) => ({ ...prev, savedRoutes: prev.savedRoutes.filter((r) => r.id !== routeId) }));
  }, []);

  const regenerateCoachPlan = useCallback(
    (input: Omit<CoachAssessment, 'assessedAt' | 'fitnessLevel' | 'planWeeks'>) => {
      setState((prev) => ({
        ...prev,
        coachPlan: generate10KCoachPlan(input, prev.runs),
      }));
    },
    []
  );

  const completeCoachWorkout = useCallback((workoutId: string, feedback: RunFeedback) => {
    let triggered10K = false;
    setState((prev) => {
      const target = prev.coachPlan.workouts.find((w) => w.id === workoutId);
      if (!target) return prev;

      const dist = target.targetDistanceKm;
      const avgPace = Math.round((target.targetPaceMinSec + target.targetPaceMaxSec) / 2);
      const dur = Math.max(600, Math.round(dist * avgPace));
      const calories = estimateRunCalories(dist, prev.profile.weightKg);
      const today = getTodayISO();

      const newRun: RunSession = {
        id: `run-coach-${Date.now()}`,
        date: today,
        distanceKm: dist,
        durationSec: dur,
        avgPaceSecPerKm: avgPace,
        calories,
        type: target.type,
        source: 'coach',
        coachWorkoutId: workoutId,
        feedback,
        title: target.title[prev.language],
      };

      const nextRuns = [newRun, ...prev.runs].sort((a, b) => b.date.localeCompare(a.date));
      const nextPlan = adaptCoachPlanAfterFeedback(prev.coachPlan, workoutId, feedback);
      const maxKm = nextRuns.reduce((m, r) => Math.max(m, r.distanceKm), 0);
      nextPlan.unlockedMilestones = [3, 5, 7, 10, 15].filter((m) => maxKm >= m);
      nextPlan.readinessScore = computeReadinessScore(
        maxKm,
        nextRuns.length,
        nextPlan.workouts.filter((w) => w.completed).length
      );

      if (maxKm >= 10 && !prev.coachPlan.celebrated10K) {
        triggered10K = true;
        nextPlan.celebrated10K = true;
      }

      const currAct = prev.activityByDate[today] ?? { date: today, steps: 0, activeCalories: 0, workoutMinutes: 0, runningKm: 0 };

      return {
        ...prev,
        runs: nextRuns,
        coachPlan: nextPlan,
        activityByDate: {
          ...prev.activityByDate,
          [today]: {
            ...currAct,
            steps: currAct.steps + Math.round(dist * 1280),
            activeCalories: currAct.activeCalories + calories,
            workoutMinutes: currAct.workoutMinutes + Math.round(dur / 60),
            runningKm: Number((currAct.runningKm + dist).toFixed(2)),
          },
        },
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + Math.round(dist * 40 + 60),
        },
      };
    });

    if (triggered10K) setShow10KCelebration(true);
  }, []);

  // AI Coach history
  const appendAIMessage = useCallback((msg: AIChatMessage) => {
    setState((prev) => ({
      ...prev,
      aiMessages: [...prev.aiMessages.slice(-29), msg],
    }));
  }, []);

  const clearAIMessages = useCallback(() => {
    setState((prev) => ({ ...prev, aiMessages: [] }));
  }, []);

  const setAIAnalysis = useCallback((analysis: AIAnalysisResult) => {
    setState((prev) => ({ ...prev, aiAnalysis: analysis }));
  }, []);

  // Gym actions
  const addCustomWorkout = useCallback((workout: WorkoutProgram) => {
    setState((prev) => ({ ...prev, customWorkouts: [workout, ...prev.customWorkouts] }));
  }, []);

  const deleteCustomWorkout = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customWorkouts: prev.customWorkouts.filter((w) => w.id !== id),
      favoriteWorkoutIds: prev.favoriteWorkoutIds.filter((f) => f !== id),
    }));
  }, []);

  const toggleFavoriteWorkout = useCallback((id: string) => {
    setState((prev) => {
      const exists = prev.favoriteWorkoutIds.includes(id);
      return {
        ...prev,
        favoriteWorkoutIds: exists
          ? prev.favoriteWorkoutIds.filter((x) => x !== id)
          : [...prev.favoriteWorkoutIds, id],
      };
    });
  }, []);

  const setScheduleDay = useCallback((day: DayScheduleKey, programId: string | null) => {
    setState((prev) => ({
      ...prev,
      weeklySchedule: { ...prev.weeklySchedule, [day]: programId },
    }));
  }, []);

  const logCompletedWorkout = useCallback(
    (
      entry: Omit<CompletedWorkout, 'id' | 'date'>,
      newExerciseLifts?: { exerciseId: string; weightKg: number; reps: number }[]
    ) => {
      const today = getTodayISO();
      setState((prev) => {
        const completed: CompletedWorkout = {
          ...entry,
          id: `cw-${Date.now()}`,
          date: today,
        };
        const currAct = prev.activityByDate[today] ?? { date: today, steps: 0, activeCalories: 0, workoutMinutes: 0, runningKm: 0 };

        // Update progressive overload PRs
        const nextPRs = { ...prev.exercisePRs };
        let prHitCount = 0;
        if (newExerciseLifts) {
          for (const lift of newExerciseLifts) {
            if (lift.weightKg <= 0 || lift.reps <= 0) continue;
            const est = estimate1RM(lift.weightKg, lift.reps);
            const current = nextPRs[lift.exerciseId];
            if (!current || est > current.estimated1RM || lift.weightKg > current.maxWeightKg) {
              nextPRs[lift.exerciseId] = {
                exerciseId: lift.exerciseId,
                maxWeightKg: lift.weightKg,
                bestReps: lift.reps,
                estimated1RM: est,
                date: today,
              };
              prHitCount++;
            }
          }
        }

        const nextNotifications = [...prev.notifications];
        if (prHitCount > 0) {
          nextNotifications.unshift({
            id: `notif-pr-${Date.now()}`,
            title: 'New Gym PR!',
            body: `You hit ${prHitCount} new personal record(s) in ${entry.title}!`,
            category: 'achievement',
            createdAt: today,
            read: false,
          });
        }

        const nextBadges = new Set(prev.gamification.badges);
        nextBadges.add('badge-first-lift');
        if (prHitCount > 0) nextBadges.add('badge-pr-breaker');

        return {
          ...prev,
          completedWorkouts: [completed, ...prev.completedWorkouts],
          exercisePRs: nextPRs,
          notifications: nextNotifications.slice(0, 30),
          activityByDate: {
            ...prev.activityByDate,
            [today]: {
              ...currAct,
              activeCalories: currAct.activeCalories + entry.calories,
              workoutMinutes: currAct.workoutMinutes + entry.durationMin,
            },
          },
          gamification: {
            ...prev.gamification,
            xp: prev.gamification.xp + 120 + prHitCount * 40,
            badges: Array.from(nextBadges),
          },
        };
      });
    },
    []
  );

  // Nutrition
  const addLoggedMeal = useCallback((meal: Omit<LoggedMeal, 'id'>) => {
    setState((prev) => ({
      ...prev,
      loggedMeals: [{ ...meal, id: `meal-${Date.now()}` }, ...prev.loggedMeals],
      gamification: { ...prev.gamification, xp: prev.gamification.xp + 15 },
    }));
  }, []);

  const removeLoggedMeal = useCallback((id: string) => {
    setState((prev) => ({ ...prev, loggedMeals: prev.loggedMeals.filter((m) => m.id !== id) }));
  }, []);

  const addCustomFood = useCallback((food: FoodItem) => {
    setState((prev) => ({ ...prev, customFoods: [food, ...prev.customFoods] }));
  }, []);

  const adjustWater = useCallback((deltaMl: number) => {
    const today = getTodayISO();
    setState((prev) => {
      const curr = prev.waterByDate[today] ?? 0;
      const next = Math.max(0, Math.min(8000, curr + deltaMl));
      const nextBadges = new Set(prev.gamification.badges);
      if (next >= prev.profile.dailyWaterGoalMl) nextBadges.add('badge-hydration');
      return {
        ...prev,
        waterByDate: { ...prev.waterByDate, [today]: next },
        gamification: { ...prev.gamification, badges: Array.from(nextBadges) },
      };
    });
  }, []);

  // Community actions
  const toggleFollowAthlete = useCallback((athleteId: string) => {
    setState((prev) => ({
      ...prev,
      athletes: prev.athletes.map((a) =>
        a.id === athleteId ? { ...a, isFollowing: !a.isFollowing } : a
      ),
    }));
  }, []);

  const sharePost = useCallback((post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'likedByMe' | 'comments'>) => {
    setState((prev) => ({
      ...prev,
      posts: [
        {
          ...post,
          id: `post-${Date.now()}`,
          createdAt: getTodayISO(),
          likes: 0,
          likedByMe: false,
          comments: [],
        },
        ...prev.posts,
      ],
      gamification: { ...prev.gamification, xp: prev.gamification.xp + 25 },
    }));
  }, []);

  const toggleLikePost = useCallback((postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? { ...p, likedByMe: !p.likedByMe, likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1 }
          : p
      ),
    }));
  }, []);

  const addCommentToPost = useCallback((postId: string, text: string) => {
    if (!text.trim()) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                { id: `cm-${Date.now()}`, authorName: prev.profile.name, text: text.trim().slice(0, 280), createdAt: getTodayISO() },
              ],
            }
          : p
      ),
    }));
  }, []);

  const toggleJoinGroup = useCallback((groupId: string) => {
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) =>
        g.id === groupId
          ? { ...g, joined: !g.joined, memberCount: g.joined ? Math.max(1, g.memberCount - 1) : g.memberCount + 1 }
          : g
      ),
    }));
  }, []);

  const createRunningGroup = useCallback((name: string, city: string, description: string, weeklyGoalKm: number) => {
    setState((prev) => ({
      ...prev,
      groups: [
        {
          id: `grp-${Date.now()}`,
          name: name.trim(),
          city: city.trim() || 'Global',
          description: description.trim(),
          memberCount: 1,
          joined: true,
          weeklyGoalKm: Math.max(5, Math.min(200, weeklyGoalKm || 20)),
        },
        ...prev.groups,
      ],
    }));
  }, []);

  const toggleJoinChallenge = useCallback((challengeId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) =>
        c.id === challengeId ? { ...c, joined: !c.joined } : c
      ),
    }));
  }, []);

  const claimDailyMission = useCallback((missionKey: string, xpReward: number) => {
    setState((prev) => {
      if (prev.gamification.dailyMissionsClaimed.includes(missionKey)) return prev;
      return {
        ...prev,
        gamification: {
          ...prev.gamification,
          xp: prev.gamification.xp + xpReward,
          dailyMissionsClaimed: [...prev.gamification.dailyMissionsClaimed, missionKey],
        },
      };
    });
  }, []);

  const resetAllData = useCallback(() => {
    setState(createInitialState());
  }, []);

  const exportDataJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `athletix-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state]);

  const importDataJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText) as Partial<AthletixState>;
      if (!parsed || typeof parsed !== 'object' || !parsed.profile) return false;
      setState(migrateState(parsed));
      return true;
    } catch {
      return false;
    }
  }, []);

  return {
    state,
    show10KCelebration,
    dismissCelebration: () => setShow10KCelebration(false),
    setLanguage,
    updateSettings,
    toggleTheme,
    cycleQuote,
    pushNotification,
    markAllNotificationsRead,
    addSteps,
    updateProfile,
    setNutritionMode,
    createAccount,
    signInAccount,
    signOutAccount,
    logWeight,
    addRunSession,
    deleteRunSession,
    deleteSavedRoute,
    regenerateCoachPlan,
    completeCoachWorkout,
    appendAIMessage,
    clearAIMessages,
    setAIAnalysis,
    addCustomWorkout,
    deleteCustomWorkout,
    toggleFavoriteWorkout,
    setScheduleDay,
    logCompletedWorkout,
    addLoggedMeal,
    removeLoggedMeal,
    addCustomFood,
    adjustWater,
    toggleFollowAthlete,
    sharePost,
    toggleLikePost,
    addCommentToPost,
    toggleJoinGroup,
    createRunningGroup,
    toggleJoinChallenge,
    claimDailyMission,
    resetAllData,
    exportDataJson,
    importDataJson,
  };
}
