import React, { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Flame,
  Footprints,
  Play,
  RefreshCw,
  Sparkles,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AthletixState, NavTab, WorkoutProgram } from '../../types';
import { Translations } from '../../i18n/translations';
import { ASSETS } from '../../constants/assets';
import { BUILTIN_PROGRAMS, MOTIVATION_QUOTES } from '../../data/seedData';
import {
  computeDailyStreak,
  daysUntil,
  formatPace,
  formatShortDate,
  getDateOffsetISO,
  getLevelFromXP,
  getTodayISO,
} from '../../utils/calculations';
import { RingProgress } from '../ui/RingProgress';
import { SafeImage } from '../ui/SafeImage';

interface HomeViewProps {
  state: AthletixState;
  t: Translations;
  onNavigate: (tab: NavTab, runSubTab?: 'coach' | 'tracker' | 'routes') => void;
  onAddSteps: (delta: number) => void;
  onCycleQuote: () => void;
  onStartProgram: (program: WorkoutProgram) => void;
  onClaimMission: (missionKey: string, xpReward: number) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  t,
  onNavigate,
  onAddSteps,
  onCycleQuote,
  onStartProgram,
  onClaimMission,
}) => {
  const lang = state.language;
  const isDark = state.settings.theme === 'dark';
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const today = getTodayISO();

  const todayStats = state.activityByDate[today] ?? {
    date: today,
    steps: 0,
    activeCalories: 0,
    workoutMinutes: 0,
    runningKm: 0,
  };

  const stepPct = Math.min(100, Math.round((todayStats.steps / Math.max(1000, state.profile.dailyStepGoal)) * 100));
  const calGoal = 650;
  const calPct = Math.min(100, Math.round((todayStats.activeCalories / calGoal) * 100));
  const minGoal = 60;
  const minPct = Math.min(100, Math.round((todayStats.workoutMinutes / minGoal) * 100));

  const levelInfo = useMemo(() => getLevelFromXP(state.gamification.xp), [state.gamification.xp]);
  const dailyStreak = useMemo(() => computeDailyStreak(state.activityByDate), [state.activityByDate]);

  const weeklyChartData = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = getDateOffsetISO(i - 6);
      const day = state.activityByDate[iso];
      return {
        label: formatShortDate(iso, lang),
        calories: day?.activeCalories ?? 0,
        steps: day?.steps ?? 0,
        minutes: day?.workoutMinutes ?? 0,
      };
    });
  }, [state.activityByDate, lang]);

  const nextCoachWorkout = useMemo(() => {
    return (
      state.coachPlan.workouts.find((w) => !w.completed && w.type !== 'rest') ??
      state.coachPlan.workouts[0]
    );
  }, [state.coachPlan.workouts]);

  const maxRunKm = state.runs.reduce((max, r) => Math.max(max, r.distanceKm), 0);
  const progress10kPct = Math.min(100, Math.round((maxRunKm / 10) * 100));
  const countdown = daysUntil(state.coachPlan.assessment.targetRaceDate);
  const quote = MOTIVATION_QUOTES[state.quoteIndex % MOTIVATION_QUOTES.length][lang];
  const quickPrograms = [...state.customWorkouts, ...BUILTIN_PROGRAMS].slice(0, 3);

  const waterToday = state.waterByDate[today] ?? 0;
  const mealsToday = state.loggedMeals.filter((m) => m.date === today).length;
  const dailyMissions = [
    {
      id: 'steps-7k',
      label: lang === 'ar' ? 'امشِ 7,000 خطوة اليوم' : lang === 'fr' ? 'Marchez 7 000 pas' : 'Hit 7,000 steps today',
      done: todayStats.steps >= 7000,
      xp: 60,
    },
    {
      id: 'water-1500',
      label: lang === 'ar' ? 'اشرب 1.5 لتر ماء' : lang === 'fr' ? 'Buvez 1,5 L d’eau' : 'Drink 1.5L of water',
      done: waterToday >= 1500,
      xp: 40,
    },
    {
      id: 'meal-log',
      label: lang === 'ar' ? 'سجّل 3 وجبات على الأقل' : lang === 'fr' ? 'Ajoutez 3 repas' : 'Log at least 3 meals',
      done: mealsToday >= 3,
      xp: 50,
    },
  ];

  const trackColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,14,18,0.10)';

  return (
    <div className="space-y-6 animate-view-in">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-black/10 dark:border-white/10 bg-[#0E1115] min-h-[260px] lg:min-h-[300px] flex flex-col justify-end">
        <SafeImage
          src={ASSETS.heroRunner}
          alt={t.home.todayCoachSession}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/70 to-transparent" />
        <div className="relative z-10 p-6 lg:p-8 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <p className="text-sm font-semibold text-[#A3FF12]">
              {t.home.greeting} · {state.profile.name}
            </p>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white [text-wrap:balance]">
              {nextCoachWorkout ? nextCoachWorkout.title[lang] : t.run.coachHeading}
            </h1>
            {nextCoachWorkout && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white/80 tabular-nums">
                <span>
                  {t.run.targetPace}: {formatPace(nextCoachWorkout.targetPaceMinSec)}–{formatPace(nextCoachWorkout.targetPaceMaxSec)} {t.common.perKm}
                </span>
                <span aria-hidden="true">·</span>
                <span>{nextCoachWorkout.estimatedMinutes} {t.common.min}</span>
                <span aria-hidden="true">·</span>
                <span>{countdown} {t.run.daysLeft}</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('run', 'tracker')}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm hover:bg-[#B6FF3B] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              {t.home.startRun}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ai')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 text-white border border-white/20 font-semibold text-sm hover:bg-white/25 transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer backdrop-blur-md"
            >
              <Sparkles className="w-4 h-4 text-[#A3FF12]" />
              {t.nav.ai}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('run', 'coach')}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/10 text-white border border-white/15 font-semibold text-sm hover:bg-white/15 transition-all inline-flex items-center gap-2 whitespace-nowrap cursor-pointer backdrop-blur-md"
            >
              {t.home.openCoach}
              <ArrowIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Gamification XP Level + Streak Strip */}
      <section className="theme-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-[#A3FF12] text-[#07080A] flex items-center justify-center font-athletic text-2xl font-black shrink-0 tabular-nums">
            {levelInfo.level}
          </div>
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-[#4D7C0F] dark:text-[#A3FF12]" />
                {t.common.level} {levelInfo.level} · {state.gamification.xp.toLocaleString()} {t.common.xp}
              </span>
              <span className="tabular-nums text-slate-500 dark:text-[#8E98A4]">
                {levelInfo.currentLevelXp} / {levelInfo.nextLevelXp} XP
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#A3FF12] transition-all duration-300"
                style={{ width: `${levelInfo.progressPct}%` }}
              />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4 sm:border-s sm:border-black/10 sm:dark:border-white/10 sm:ps-5 shrink-0 tabular-nums">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#8E98A4]">{t.common.streak}</p>
            <p className="text-xl font-black font-athletic text-amber-500 flex items-center gap-1">
              <Flame className="w-4 h-4 fill-current" />
              {dailyStreak} {t.common.days}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-[#8E98A4]">{t.run.achievements10k}</p>
            <p className="text-xl font-black font-athletic text-slate-900 dark:text-white flex items-center gap-1">
              <Trophy className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
              {state.gamification.badges.length}
            </p>
          </div>
        </div>
      </section>

      {/* Daily Activity Summary Row */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.home.dailySummary}</h2>
          <button
            type="button"
            onClick={() => onAddSteps(500)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#12161B] text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] hover:bg-slate-50 dark:hover:bg-[#191F26] transition-colors whitespace-nowrap cursor-pointer"
          >
            {t.home.addSteps}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {/* Steps */}
          <div className="theme-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8E98A4]">
                <Footprints className="w-3.5 h-3.5" />
                <span>{t.home.steps}</span>
              </div>
              <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-none">
                {todayStats.steps.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                {t.home.stepGoal}: {state.profile.dailyStepGoal.toLocaleString()}
              </p>
            </div>
            <RingProgress percent={stepPct} size={76} strokeWidth={6} trackColor={trackColor}>
              <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">{stepPct}%</span>
            </RingProgress>
          </div>

          {/* Calories */}
          <div className="theme-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8E98A4]">
                <Flame className="w-3.5 h-3.5" />
                <span>{t.home.caloriesBurned}</span>
              </div>
              <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-none">
                {todayStats.activeCalories}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                {t.common.kcal} · {calGoal}
              </p>
            </div>
            <RingProgress percent={calPct} size={76} strokeWidth={6} color="#F59E0B" trackColor={trackColor}>
              <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">{calPct}%</span>
            </RingProgress>
          </div>

          {/* Duration */}
          <div className="theme-card rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8E98A4]">
                <Clock className="w-3.5 h-3.5" />
                <span>{t.home.workoutTime}</span>
              </div>
              <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-none">
                {todayStats.workoutMinutes}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                {t.common.min} · {minGoal} {t.common.min}
              </p>
            </div>
            <RingProgress percent={minPct} size={76} strokeWidth={6} color="#38BDF8" trackColor={trackColor}>
              <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">{minPct}%</span>
            </RingProgress>
          </div>

          {/* 10K Progress */}
          <button
            type="button"
            onClick={() => onNavigate('run', 'coach')}
            className="text-start theme-card rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-[#A3FF12] transition-colors cursor-pointer"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#8E98A4]">
                <Trophy className="w-3.5 h-3.5" />
                <span>{t.run.progressTo10k}</span>
              </div>
              <p className="text-3xl font-extrabold font-athletic tabular-nums text-[#4D7C0F] dark:text-[#A3FF12] leading-none">
                {maxRunKm.toFixed(1)}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                / 10.0 {t.common.km} · {state.coachPlan.readinessScore}%
              </p>
            </div>
            <RingProgress percent={progress10kPct} size={76} strokeWidth={6} trackColor={trackColor}>
              <span className="text-xs font-bold tabular-nums text-[#4D7C0F] dark:text-[#A3FF12]">{progress10kPct}%</span>
            </RingProgress>
          </button>
        </div>
      </section>

      {/* Daily Missions */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.home.dailyMissions}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {dailyMissions.map((m) => {
            const key = `${today}:${m.id}`;
            const claimed = state.gamification.dailyMissionsClaimed.includes(key);
            return (
              <div
                key={m.id}
                className="theme-card rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{m.label}</p>
                  <p className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] font-semibold tabular-nums mt-0.5">
                    +{m.xp} XP
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!m.done || claimed}
                  onClick={() => onClaimMission(key, m.xp)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    claimed
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-[#A3FF12]'
                      : m.done
                      ? 'bg-[#A3FF12] text-[#07080A]'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-[#8E98A4] opacity-60 cursor-not-allowed'
                  }`}
                >
                  {claimed && <Check className="w-3.5 h-3.5" />}
                  <span>{claimed ? t.home.claimed : t.home.claim}</span>
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Progress Chart + Motivation */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 theme-card rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.home.weeklyActivity}</h2>
            <span className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">{t.common.kcal}</span>
          </div>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <XAxis
                  dataKey="label"
                  stroke="#6C7684"
                  tick={{ fill: isDark ? '#8E98A4' : '#5A6572', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  stroke="#6C7684"
                  tick={{ fill: isDark ? '#8E98A4' : '#5A6572', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)' }}
                  contentStyle={{
                    backgroundColor: isDark ? '#161A1F' : '#FFFFFF',
                    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                    borderRadius: '12px',
                    color: isDark ? '#F4F6F8' : '#0B0E12',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="calories" fill="#A3FF12" radius={[8, 8, 2, 2]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="theme-card rounded-2xl p-6 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{t.home.dailyMotivation}</p>
            <blockquote className="text-lg sm:text-xl font-bold leading-relaxed text-slate-900 dark:text-white">
              “{quote}”
            </blockquote>
          </div>
          <div className="space-y-4">
            <div className="h-px bg-black/8 dark:bg-white/8" />
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8E98A4]">
              <span className="inline-flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5" />
                {t.run.raceCountdown}: {countdown} {t.run.daysLeft}
              </span>
              <button
                type="button"
                onClick={onCycleQuote}
                className="inline-flex items-center gap-1.5 text-slate-700 dark:text-white/80 hover:text-[#4D7C0F] dark:hover:text-[#A3FF12] transition-colors cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {t.home.nextQuote}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Access Workouts */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.home.quickWorkouts}</h2>
          <button
            type="button"
            onClick={() => onNavigate('gym')}
            className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] hover:underline cursor-pointer inline-flex items-center gap-1 whitespace-nowrap"
          >
            {t.home.viewAll}
            <ArrowIcon className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {quickPrograms.map((prog) => (
            <button
              key={prog.id}
              type="button"
              onClick={() => onStartProgram(prog)}
              className="group text-start theme-card rounded-2xl overflow-hidden hover:border-[#A3FF12] transition-all cursor-pointer flex flex-col"
            >
              <div className="relative h-36 overflow-hidden">
                <SafeImage
                  src={prog.imageUrl}
                  alt={prog.title[lang]}
                  fallbackLabel={prog.title[lang]}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              </div>
              <div className="p-4 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-[#4D7C0F] dark:group-hover:text-[#A3FF12] transition-colors">
                    {prog.title[lang]}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-[#8E98A4] line-clamp-2 mt-1">{prog.subtitle[lang]}</p>
                </div>
                <div className="pt-2 flex items-center gap-2 text-xs text-slate-600 dark:text-white/65 tabular-nums">
                  <span>{prog.durationMin} {t.common.min}</span>
                  <span aria-hidden="true">·</span>
                  <span>{prog.estimatedCalories} {t.common.kcal}</span>
                  <span aria-hidden="true">·</span>
                  <span>{prog.exercises.length}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
