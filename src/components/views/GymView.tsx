import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Clock,
  Dumbbell,
  Flame,
  Heart,
  Play,
  Plus,
  Search,
  Timer,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import {
  AthletixState,
  CompletedWorkout,
  DayScheduleKey,
  Exercise,
  MuscleGroup,
  WorkoutCategory,
  WorkoutProgram,
} from '../../types';
import { Translations } from '../../i18n/translations';
import { BUILTIN_PROGRAMS, EXERCISES } from '../../data/seedData';
import { formatDuration, formatShortDate, playTimerBeep } from '../../utils/calculations';
import { SafeImage } from '../ui/SafeImage';

interface GymViewProps {
  state: AthletixState;
  t: Translations;
  externalActiveProgram: WorkoutProgram | null;
  onClearExternalProgram: () => void;
  onAddCustomWorkout: (workout: WorkoutProgram) => void;
  onDeleteCustomWorkout: (id: string) => void;
  onToggleFavoriteWorkout: (id: string) => void;
  onSetScheduleDay: (day: DayScheduleKey, programId: string | null) => void;
  onLogCompletedWorkout: (
    entry: Omit<CompletedWorkout, 'id' | 'date'>,
    newExerciseLifts?: { exerciseId: string; weightKg: number; reps: number }[]
  ) => void;
}

const DAY_KEYS: DayScheduleKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const GymView: React.FC<GymViewProps> = ({
  state,
  t,
  externalActiveProgram,
  onClearExternalProgram,
  onAddCustomWorkout,
  onDeleteCustomWorkout,
  onToggleFavoriteWorkout,
  onSetScheduleDay,
  onLogCompletedWorkout,
}) => {
  const lang = state.language;
  const [viewMode, setViewMode] = useState<'programs' | 'exercises' | 'schedule' | 'prs'>('programs');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'favorites' | WorkoutCategory>('all');
  const [muscleFilter, setMuscleFilter] = useState<'all' | MuscleGroup>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [activeProgram, setActiveProgram] = useState<WorkoutProgram | null>(null);
  const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});
  const [setWeights, setSetWeights] = useState<Record<string, number>>({});
  const [workoutElapsedSec, setWorkoutElapsedSec] = useState(0);
  const [restRemainingSec, setRestRemainingSec] = useState(0);
  const [toastMsg, setToastMsg] = useState('');

  const [showCreator, setShowCreator] = useState(false);
  const [cName, setCName] = useState('');
  const [cDesc, setCDesc] = useState('');
  const [cSelectedIds, setCSelectedIds] = useState<string[]>(['ex-db-bench', 'ex-squat']);
  const [cError, setCError] = useState('');

  useEffect(() => {
    if (externalActiveProgram) {
      startProgram(externalActiveProgram);
      onClearExternalProgram();
    }
  }, [externalActiveProgram, onClearExternalProgram]);

  useEffect(() => {
    if (!activeProgram) return;
    const id = window.setInterval(() => setWorkoutElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [activeProgram]);

  useEffect(() => {
    if (restRemainingSec <= 0) return;
    const id = window.setInterval(() => {
      setRestRemainingSec((s) => {
        if (s <= 1) {
          playTimerBeep();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [restRemainingSec]);

  const startProgram = (program: WorkoutProgram) => {
    setActiveProgram(program);
    setCompletedSets({});
    const initialW: Record<string, number> = {};
    for (const cfg of program.exercises) {
      initialW[cfg.exerciseId] = state.exercisePRs[cfg.exerciseId]?.maxWeightKg ?? cfg.targetWeightKg ?? 0;
    }
    setSetWeights(initialW);
    setWorkoutElapsedSec(0);
    setRestRemainingSec(0);
  };

  const toggleSet = (exerciseId: string, setIdx: number, restSec: number) => {
    const key = `${exerciseId}-${setIdx}`;
    setCompletedSets((prev) => {
      const nextVal = !prev[key];
      if (nextVal) setRestRemainingSec(restSec);
      return { ...prev, [key]: nextVal };
    });
  };

  const finishActiveWorkout = () => {
    if (!activeProgram) return;
    const totalSets = activeProgram.exercises.reduce((sum, e) => sum + e.sets, 0);
    const doneSets = Object.values(completedSets).filter(Boolean).length;
    const durationMin = Math.max(5, Math.round(workoutElapsedSec / 60) || activeProgram.durationMin);
    const calories = Math.round(activeProgram.estimatedCalories * Math.max(0.35, doneSets / Math.max(1, totalSets)));

    let totalVolumeKg = 0;
    const lifts: { exerciseId: string; weightKg: number; reps: number }[] = [];

    for (const cfg of activeProgram.exercises) {
      const w = Number(setWeights[cfg.exerciseId] || 0);
      const repsMatch = cfg.reps.match(/\d+/);
      const repsNum = repsMatch ? Number(repsMatch[0]) : 10;
      let exDone = 0;
      for (let i = 0; i < cfg.sets; i++) {
        if (completedSets[`${cfg.exerciseId}-${i}`]) exDone++;
      }
      if (exDone > 0 && w > 0) {
        totalVolumeKg += w * repsNum * exDone;
        lifts.push({ exerciseId: cfg.exerciseId, weightKg: w, reps: repsNum });
      }
    }

    onLogCompletedWorkout(
      {
        programId: activeProgram.id,
        title: activeProgram.title[lang],
        durationMin,
        calories,
        completedSets: doneSets,
        totalSets,
        totalVolumeKg: Math.round(totalVolumeKg),
      },
      lifts
    );

    setActiveProgram(null);
    setRestRemainingSec(0);
    setToastMsg(t.gym.workoutSaved);
    window.setTimeout(() => setToastMsg(''), 3500);
  };

  const handleCreateCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || cSelectedIds.length === 0) {
      setCError(lang === 'ar' ? 'أدخل اسماً واختر تمريناً واحداً على الأقل.' : 'Enter a name and select at least one exercise.');
      return;
    }
    const configs = cSelectedIds.map((id) => {
      const ex = EXERCISES.find((x) => x.id === id)!;
      return { exerciseId: id, sets: ex.defaultSets, reps: ex.defaultReps, restSec: ex.defaultRestSec };
    });
    const estMin = configs.reduce((sum, c) => sum + c.sets * 2 + 4, 0);
    const estCal = configs.reduce((sum, c) => {
      const ex = EXERCISES.find((x) => x.id === c.exerciseId);
      return sum + (ex ? ex.caloriesPerSet * c.sets : 30);
    }, 0);

    onAddCustomWorkout({
      id: `custom-${Date.now()}`,
      title: { ar: cName.trim(), en: cName.trim(), fr: cName.trim() },
      subtitle: {
        ar: cDesc.trim() || `${cSelectedIds.length} تمارين مخصصة`,
        en: cDesc.trim() || `${cSelectedIds.length} custom exercises`,
        fr: cDesc.trim() || `${cSelectedIds.length} exercices personnalisés`,
      },
      category: 'custom',
      durationMin: estMin,
      estimatedCalories: estCal,
      difficulty: state.profile.experience,
      exercises: configs,
      isCustom: true,
      imageUrl: EXERCISES.find((x) => x.id === cSelectedIds[0])?.imageUrl,
    });
    setShowCreator(false);
    setCName('');
    setCDesc('');
    setCError('');
    setCategoryFilter('custom');
  };

  const allPrograms = useMemo(() => [...state.customWorkouts, ...BUILTIN_PROGRAMS], [state.customWorkouts]);

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPrograms.filter((p) => {
      const matchesCat =
        categoryFilter === 'all'
          ? true
          : categoryFilter === 'favorites'
          ? state.favoriteWorkoutIds.includes(p.id)
          : p.category === categoryFilter;
      const matchesQ = !q || p.title[lang].toLowerCase().includes(q) || p.subtitle[lang].toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [allPrograms, categoryFilter, searchQuery, state.favoriteWorkoutIds, lang]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EXERCISES.filter((ex) => {
      const matchesMuscle = muscleFilter === 'all' || ex.muscleGroup === muscleFilter;
      const matchesQ = !q || ex.name.ar.toLowerCase().includes(q) || ex.name.en.toLowerCase().includes(q) || ex.name.fr.toLowerCase().includes(q);
      return matchesMuscle && matchesQ;
    });
  }, [muscleFilter, searchQuery]);

  const prRows = useMemo(
    () => Object.values(state.exercisePRs).sort((a, b) => b.estimated1RM - a.estimated1RM),
    [state.exercisePRs]
  );

  const muscleOptions: ('all' | MuscleGroup)[] = ['all', 'chest', 'back', 'shoulders', 'arms', 'legs', 'abs'];
  const catOptions: ('all' | 'favorites' | WorkoutCategory)[] = ['all', 'favorites', 'muscle', 'fat_loss', 'full_body', 'custom'];

  const dayLabel = (d: DayScheduleKey) => {
    const map: Record<DayScheduleKey, Record<'ar' | 'en' | 'fr', string>> = {
      mon: { ar: 'الإثنين', en: 'Monday', fr: 'Lundi' },
      tue: { ar: 'الثلاثاء', en: 'Tuesday', fr: 'Mardi' },
      wed: { ar: 'الأربعاء', en: 'Wednesday', fr: 'Mercredi' },
      thu: { ar: 'الخميس', en: 'Thursday', fr: 'Jeudi' },
      fri: { ar: 'الجمعة', en: 'Friday', fr: 'Vendredi' },
      sat: { ar: 'السبت', en: 'Saturday', fr: 'Samedi' },
      sun: { ar: 'الأحد', en: 'Sunday', fr: 'Dimanche' },
    };
    return map[d][lang];
  };

  return (
    <div className="space-y-6 animate-view-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{t.gym.title}</h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.gym.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreator(true)}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm hover:bg-[#B6FF3B] inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t.gym.createCustom}
        </button>
      </div>

      {toastMsg && (
        <div className="rounded-xl bg-[#A3FF12]/15 border border-[#A3FF12]/40 px-4 py-3 text-sm text-[#3F6B00] dark:text-[#A3FF12] font-bold">
          {toastMsg}
        </div>
      )}

      {/* 4-tab mode bar + search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 overflow-x-auto">
          {(
            [
              { id: 'programs', label: t.gym.programs },
              { id: 'exercises', label: t.gym.exercises },
              { id: 'schedule', label: t.gym.schedule },
              { id: 'prs', label: t.gym.prs },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setViewMode(item.id)}
              className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                viewMode === item.id
                  ? 'bg-[#A3FF12] text-[#07080A]'
                  : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {(viewMode === 'programs' || viewMode === 'exercises') && (
          <div className="relative md:w-72">
            <Search className="w-4 h-4 text-slate-400 dark:text-[#8E98A4] absolute top-1/2 -translate-y-1/2 start-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.common.search}
              className="w-full min-h-[42px] rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 ps-9 pe-3 text-sm text-slate-900 dark:text-white outline-none focus:border-[#A3FF12]"
            />
          </div>
        )}
      </div>

      {/* PROGRAMS */}
      {viewMode === 'programs' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {catOptions.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#A3FF12] text-[#07080A] border-[#A3FF12]'
                    : 'theme-card text-slate-600 dark:text-[#8E98A4]'
                }`}
              >
                {t.gym.categories[cat]}
              </button>
            ))}
          </div>

          {filteredPrograms.length === 0 ? (
            <div className="theme-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-[#8E98A4]">
              {t.gym.noCustom}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredPrograms.map((prog) => {
                const isFav = state.favoriteWorkoutIds.includes(prog.id);
                return (
                  <div key={prog.id} className="theme-card rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="relative h-44 overflow-hidden">
                        <SafeImage
                          src={prog.imageUrl}
                          alt={prog.title[lang]}
                          fallbackLabel={prog.title[lang]}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                        <button
                          type="button"
                          onClick={() => onToggleFavoriteWorkout(prog.id)}
                          aria-label={t.common.favorites}
                          className={`absolute top-3 end-3 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center cursor-pointer transition-colors ${
                            isFav ? 'bg-rose-500 text-white' : 'bg-black/45 text-white hover:bg-black/70'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <div className="p-5 space-y-2">
                        <p className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] font-semibold">
                          {t.gym.categories[prog.category]} · {t.profile.experiences[prog.difficulty]}
                        </p>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{prog.title[lang]}</h3>
                        <p className="text-sm text-slate-600 dark:text-[#8E98A4] leading-relaxed">{prog.subtitle[lang]}</p>
                      </div>
                    </div>
                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-black/6 dark:border-white/6 mt-2">
                      <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-white/70 tabular-nums">
                        <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{prog.durationMin} {t.common.min}</span>
                        <span className="inline-flex items-center gap-1"><Flame className="w-3.5 h-3.5" />{prog.estimatedCalories}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {prog.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomWorkout(prog.id)}
                            className="p-2.5 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                            aria-label={t.common.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => startProgram(prog)}
                          className="min-h-[40px] px-4 py-2 rounded-xl bg-[#A3FF12] text-[#07080A] text-xs font-bold hover:bg-[#B6FF3B] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          {t.gym.startWorkout}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* EXERCISES */}
      {viewMode === 'exercises' && (
        <div className="space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {muscleOptions.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMuscleFilter(m)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap shrink-0 cursor-pointer ${
                  muscleFilter === m
                    ? 'bg-[#A3FF12] text-[#07080A] border-[#A3FF12]'
                    : 'theme-card text-slate-600 dark:text-[#8E98A4]'
                }`}
              >
                {t.gym.muscles[m]}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredExercises.map((ex) => {
              const pr = state.exercisePRs[ex.id];
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setSelectedExercise(ex)}
                  className="text-start theme-card rounded-2xl overflow-hidden hover:border-[#A3FF12] transition-all cursor-pointer flex flex-col"
                >
                  <div className="h-40 relative overflow-hidden">
                    <SafeImage src={ex.imageUrl} alt={ex.name[lang]} fallbackLabel={ex.name[lang]} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] font-semibold">
                      {t.gym.muscles[ex.muscleGroup]} · {ex.equipment[lang]}
                    </p>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{ex.name[lang]}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                      {ex.defaultSets} {t.gym.sets} × {ex.defaultReps} · {ex.defaultRestSec}{t.common.sec}
                      {pr ? ` · PR ${pr.maxWeightKg}kg` : ''}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEKLY SCHEDULE */}
      {viewMode === 'schedule' && (
        <div className="theme-card rounded-2xl divide-y divide-black/8 dark:divide-white/8 overflow-hidden">
          {DAY_KEYS.map((dayKey) => {
            const assignedId = state.weeklySchedule[dayKey];
            const assignedProg = allPrograms.find((p) => p.id === assignedId);
            return (
              <div key={dayKey} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#A3FF12]/15 text-[#4D7C0F] dark:text-[#A3FF12] flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{dayLabel(dayKey)}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] truncate">
                      {assignedProg ? `${assignedProg.durationMin} min · ${assignedProg.estimatedCalories} kcal` : t.run.restDay}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={assignedId ?? ''}
                    onChange={(e) => onSetScheduleDay(dayKey, e.target.value || null)}
                    className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="">{t.run.restDay}</option>
                    {allPrograms.map((p) => (
                      <option key={p.id} value={p.id}>{p.title[lang]}</option>
                    ))}
                  </select>
                  {assignedProg && (
                    <button
                      type="button"
                      onClick={() => startProgram(assignedProg)}
                      className="min-h-[38px] px-3 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold cursor-pointer whitespace-nowrap"
                    >
                      {t.common.start}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* GYM PRs */}
      {viewMode === 'prs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {prRows.length === 0 ? (
            <div className="sm:col-span-2 lg:col-span-3 theme-card rounded-2xl p-10 text-center text-sm text-slate-500 dark:text-[#8E98A4]">
              {t.common.noData}
            </div>
          ) : (
            prRows.map((pr) => {
              const ex = EXERCISES.find((e) => e.id === pr.exerciseId);
              if (!ex) return null;
              return (
                <div key={pr.exerciseId} className="theme-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{t.gym.muscles[ex.muscleGroup]}</span>
                    <Trophy className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{ex.name[lang]}</h3>
                  <div className="flex items-baseline gap-4 tabular-nums">
                    <div>
                      <p className="text-3xl font-black font-athletic text-slate-900 dark:text-white">{pr.maxWeightKg} kg</p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8E98A4]">{pr.bestReps} reps · {formatShortDate(pr.date, lang)}</p>
                    </div>
                    <div className="border-s border-black/10 dark:border-white/10 ps-4">
                      <p className="text-lg font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{pr.estimated1RM} kg</p>
                      <p className="text-[11px] text-slate-500 dark:text-[#8E98A4]">Est. 1RM</p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Exercise Detail Modal with Animated Motion Indicator */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl overflow-hidden bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 max-h-[90vh] overflow-y-auto animate-pop-in">
            <div className="relative h-52">
              <SafeImage src={selectedExercise.imageUrl} alt={selectedExercise.name[lang]} fallbackLabel={selectedExercise.name[lang]} className="w-full h-full object-cover" />
              <button type="button" onClick={() => setSelectedExercise(null)} className="absolute top-4 end-4 p-2 rounded-full bg-black/60 text-white cursor-pointer" aria-label={t.common.close}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] font-semibold">
                    {t.gym.muscles[selectedExercise.muscleGroup]} · {selectedExercise.equipment[lang]}
                  </p>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{selectedExercise.name[lang]}</h3>
                </div>
                {/* Animated biomechanical rhythm guide */}
                <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 flex flex-col items-center justify-center shrink-0">
                  <svg viewBox="0 0 40 40" className="w-10 h-10 text-[#4D7C0F] dark:text-[#A3FF12]">
                    <line x1="8" y1="34" x2="32" y2="34" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2" />
                    <g className="animate-ex-motion">
                      <rect x="10" y="18" width="20" height="4" rx="2" fill="currentColor" />
                      <circle cx="20" cy="12" r="3.5" fill="currentColor" opacity="0.8" />
                    </g>
                  </svg>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-white/80 tabular-nums py-2 border-y border-black/8 dark:border-white/8">
                <span>{selectedExercise.defaultSets} {t.gym.sets}</span>
                <span>·</span>
                <span>{selectedExercise.defaultReps} {t.gym.reps}</span>
                <span>·</span>
                <span>{selectedExercise.defaultRestSec}{t.common.sec} {t.gym.rest}</span>
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{t.gym.instructions}</h4>
                <ol className="space-y-2 text-sm text-slate-700 dark:text-white/75 list-decimal list-inside leading-relaxed">
                  {selectedExercise.instructions.map((step, i) => <li key={i}>{step[lang]}</li>)}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Workout Player with Progressive Overload Weight Inputs */}
      {activeProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-2xl sm:rounded-3xl bg-white dark:bg-[#0D1014] border border-black/10 dark:border-white/12 flex flex-col overflow-hidden animate-pop-in">
            <div className="p-5 border-b border-black/8 dark:border-white/8 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{t.gym.activeWorkout}</p>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeProgram.title[lang]}</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-mono font-bold tabular-nums text-slate-900 dark:text-white">{formatDuration(workoutElapsedSec)}</span>
                <button type="button" onClick={() => setActiveProgram(null)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
              </div>
            </div>

            {restRemainingSec > 0 && (
              <div className="px-5 py-3 bg-[#A3FF12]/15 border-b border-[#A3FF12]/35 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 text-[#3F6B00] dark:text-[#A3FF12]">
                  <Timer className="w-5 h-5" />
                  <span className="text-sm font-bold">{t.gym.restTimer}:</span>
                  <span className="text-xl font-extrabold font-mono tabular-nums">{restRemainingSec}s</span>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setRestRemainingSec((s) => s + 15)} className="min-h-[34px] px-3 rounded-lg bg-black/10 dark:bg-white/10 text-xs font-semibold text-slate-900 dark:text-white cursor-pointer">{t.gym.add15s}</button>
                  <button type="button" onClick={() => setRestRemainingSec(0)} className="min-h-[34px] px-3 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold cursor-pointer">{t.gym.skipRest}</button>
                </div>
              </div>
            )}

            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {activeProgram.exercises.map((cfg) => {
                const ex = EXERCISES.find((x) => x.id === cfg.exerciseId);
                if (!ex) return null;
                const currentPR = state.exercisePRs[ex.id];
                return (
                  <div key={cfg.exerciseId} className="rounded-2xl bg-slate-100 dark:bg-[#13171C] border border-black/8 dark:border-white/8 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Dumbbell className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
                          {ex.name[lang]}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums mt-0.5">
                          {cfg.sets} × {cfg.reps} · {cfg.restSec}s {currentPR ? `· PR: ${currentPR.maxWeightKg}kg` : ''}
                        </p>
                      </div>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-white/80">
                        <input
                          type="number"
                          min={0}
                          max={300}
                          step={2.5}
                          value={setWeights[cfg.exerciseId] ?? 0}
                          onChange={(e) => setSetWeights((prev) => ({ ...prev, [cfg.exerciseId]: Number(e.target.value) || 0 }))}
                          className="w-20 min-h-[34px] rounded-lg bg-white dark:bg-[#090B0E] border border-black/15 dark:border-white/15 px-2 text-center font-bold text-slate-900 dark:text-white tabular-nums"
                        />
                        <span>{t.gym.weightKgLabel}</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Array.from({ length: cfg.sets }, (_, idx) => {
                        const key = `${cfg.exerciseId}-${idx}`;
                        const done = Boolean(completedSets[key]);
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => toggleSet(cfg.exerciseId, idx, cfg.restSec)}
                            className={`min-h-[44px] rounded-xl px-3 flex items-center justify-center gap-1.5 text-xs font-bold border transition-all cursor-pointer tabular-nums ${
                              done
                                ? 'bg-[#A3FF12] text-[#07080A] border-[#A3FF12]'
                                : 'bg-white dark:bg-[#090B0E] text-slate-800 dark:text-white/80 border-black/10 dark:border-white/10'
                            }`}
                          >
                            {done && <Check className="w-3.5 h-3.5" />}
                            <span>#{idx + 1} · {cfg.reps}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-5 border-t border-black/8 dark:border-white/8 shrink-0">
              <button type="button" onClick={finishActiveWorkout} className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">
                {t.gym.finishWorkout}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Workout Creator */}
      {showCreator && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleCreateCustom} className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4 max-h-[90vh] overflow-y-auto animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.gym.createCustom}</h3>
              <button type="button" onClick={() => setShowCreator(false)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder={t.gym.customName} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" required />
            <input type="text" value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder={t.gym.customDesc} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" />
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-white/80">{t.gym.selectExercises} ({cSelectedIds.length})</p>
              <div className="max-h-56 overflow-y-auto space-y-1.5 pe-1">
                {EXERCISES.map((ex) => {
                  const checked = cSelectedIds.includes(ex.id);
                  return (
                    <label key={ex.id} className={`flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer ${checked ? 'bg-[#A3FF12]/15 border-[#A3FF12]/50' : 'bg-slate-100 dark:bg-[#07080A] border-black/10 dark:border-white/8'}`}>
                      <div className="flex items-center gap-3 min-w-0">
                        <input type="checkbox" checked={checked} onChange={() => setCSelectedIds((prev) => prev.includes(ex.id) ? prev.filter((x) => x !== ex.id) : [...prev, ex.id])} className="accent-[#A3FF12] w-4 h-4 shrink-0" />
                        <span className="text-sm text-slate-900 dark:text-white truncate">{ex.name[lang]}</span>
                      </div>
                      <span className="text-xs text-slate-500 dark:text-[#8E98A4] shrink-0">{t.gym.muscles[ex.muscleGroup]}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            {cError && <p className="text-xs text-rose-500">{cError}</p>}
            <button type="submit" className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.gym.saveRoutine}</button>
          </form>
        </div>
      )}
    </div>
  );
};
