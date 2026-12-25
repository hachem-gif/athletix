import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Compass,
  Flag,
  HeartPulse,
  Lock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Route,
  Share2,
  ShieldCheck,
  Sparkles,
  Square,
  Timer,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AthletixState,
  CoachAssessment,
  CoachWorkout,
  CommunityPost,
  GpsPoint,
  KmSplit,
  RunFeedback,
  RunSession,
  RunWorkoutType,
  SavedRoute,
} from '../../types';
import { Translations } from '../../i18n/translations';
import {
  daysUntil,
  estimate10KFinishSec,
  estimateRunCalories,
  formatDuration,
  formatPace,
  formatShortDate,
  getTodayISO,
  haversineDistanceKm,
  speakCoachAnnouncement,
} from '../../utils/calculations';
import { getLevelLabel, RUNNING_DISTANCE_PLANS } from '../../utils/coachEngine';
import { RingProgress } from '../ui/RingProgress';
import { LiveRunMap } from '../maps/LiveRunMap';

interface RunViewProps {
  state: AthletixState;
  t: Translations;
  initialSubTab?: 'coach' | 'tracker' | 'routes';
  onAddRun: (
    payload: Omit<RunSession, 'id' | 'avgPaceSecPerKm' | 'calories'>,
    coachWorkoutId?: string,
    feedback?: RunFeedback,
    routeToSave?: Omit<SavedRoute, 'id'>
  ) => void;
  onDeleteRun: (runId: string) => void;
  onDeleteRoute: (routeId: string) => void;
  onRegeneratePlan: (input: Omit<CoachAssessment, 'assessedAt' | 'fitnessLevel' | 'planWeeks'>) => void;
  onCompleteCoachWorkout: (workoutId: string, feedback: RunFeedback) => void;
  onToggleVoiceCoach: () => void;
  onShareRoutePost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'likedByMe' | 'comments'>) => void;
}

export const RunView: React.FC<RunViewProps> = ({
  state,
  t,
  initialSubTab = 'coach',
  onAddRun,
  onDeleteRun,
  onDeleteRoute,
  onRegeneratePlan,
  onCompleteCoachWorkout,
  onToggleVoiceCoach,
  onShareRoutePost,
}) => {
  const lang = state.language;
  const isDark = state.settings.theme === 'dark';
  const [subTab, setSubTab] = useState<'coach' | 'tracker' | 'routes'>(initialSubTab);

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  // Coach state
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [showAssessment, setShowAssessment] = useState(false);
  const [activeCoachWorkout, setActiveCoachWorkout] = useState<CoachWorkout | null>(null);
  const [feedbackModalWorkout, setFeedbackModalWorkout] = useState<CoachWorkout | null>(null);

  const [aMaxDist, setAMaxDist] = useState(state.coachPlan.assessment.currentMaxDistanceKm);
  const [aPaceSec, setAPaceSec] = useState(state.coachPlan.assessment.currentPaceSecPerKm);
  const [aDays, setADays] = useState<3 | 4 | 5>(state.coachPlan.assessment.daysPerWeek);
  const [aExp, setAExp] = useState<CoachAssessment['experience']>(state.coachPlan.assessment.experience);
  const [aRaceDate, setARaceDate] = useState(state.coachPlan.assessment.targetRaceDate);

  const [fbFatigue, setFbFatigue] = useState(3);
  const [fbDiff, setFbDiff] = useState(3);
  const [fbPain, setFbPain] = useState(false);
  const [fbPainArea, setFbPainArea] = useState<RunFeedback['painArea']>('knee');
  const [fbNotes, setFbNotes] = useState('');

  // Real GPS Live Tracker state (never simulated)
  const [isTracking, setIsTracking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [autoPaused, setAutoPaused] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [liveDistKm, setLiveDistKm] = useState(0);
  const [liveSpeedKmh, setLiveSpeedKmh] = useState(0);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number | null>(null);
  const [gpsPoints, setGpsPoints] = useState<GpsPoint[]>([]);
  const [splits, setSplits] = useState<KmSplit[]>([]);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'waiting' | 'active' | 'unsupported'>('idle');
  const watchIdRef = useRef<number | null>(null);
  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const lastMoveTimeRef = useRef<number>(Date.now());
  const lastSplitKmRef = useRef<number>(0);
  const lastSplitElapsedRef = useRef<number>(0);
  const elapsedRef = useRef<number>(0);

  useEffect(() => {
    elapsedRef.current = elapsedSec;
  }, [elapsedSec]);

  // Manual run modal (clearly labeled for indoor/treadmill)
  const [showManualModal, setShowManualModal] = useState(false);
  const [mDist, setMDist] = useState('5.0');
  const [mMin, setMMin] = useState('32');
  const [mType, setMType] = useState<RunWorkoutType>('easy');
  const [mTitle, setMTitle] = useState('');
  const [mError, setMError] = useState('');

  // Selected distance plan card (now includes 15K)
  const [activePlanCard, setActivePlanCard] = useState<'5k' | '10k' | '15k' | 'half'>('10k');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [sharedRouteId, setSharedRouteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isTracking || isPaused || autoPaused) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTracking, isPaused, autoPaused]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const stopWatcher = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  const startLiveRun = () => {
    setIsTracking(true);
    setIsPaused(false);
    setAutoPaused(false);
    setElapsedSec(0);
    setLiveDistKm(0);
    setLiveSpeedKmh(0);
    setMaxSpeedKmh(0);
    setGpsAccuracyM(null);
    setGpsPoints([]);
    setSplits([]);
    lastCoordsRef.current = null;
    lastMoveTimeRef.current = Date.now();
    lastSplitKmRef.current = 0;
    lastSplitElapsedRef.current = 0;

    if (state.settings.voiceCoachEnabled) {
      speakCoachAnnouncement(
        lang === 'ar' ? 'بدأ تتبع الجري المباشر. بالتوفيق!' : lang === 'fr' ? 'Suivi GPS démarré. Bon run !' : 'Live GPS tracking started. Have a great run!',
        lang
      );
    }

    if ('geolocation' in navigator) {
      setGpsStatus('waiting');
      try {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const { latitude, longitude, speed, accuracy } = pos.coords;
            setGpsStatus('active');
            setGpsAccuracyM(Math.round(accuracy || 0));

            const speedMps = typeof speed === 'number' && speed >= 0 ? speed : null;
            const speedKmh = speedMps !== null ? Number((speedMps * 3.6).toFixed(1)) : 0;
            if (speedMps !== null) {
              setLiveSpeedKmh(speedKmh);
              setMaxSpeedKmh((prev) => Math.max(prev, speedKmh));
            }

            // Auto-pause detection when speed stays below 0.3 m/s for > 6s
            if (state.settings.autoPauseGps && speedMps !== null) {
              if (speedMps < 0.3) {
                if (Date.now() - lastMoveTimeRef.current > 6000) {
                  setAutoPaused(true);
                }
              } else {
                lastMoveTimeRef.current = Date.now();
                setAutoPaused(false);
              }
            }

            const newPt: GpsPoint = {
              lat: latitude,
              lng: longitude,
              timestamp: pos.timestamp,
              speedMps,
            };

            if (lastCoordsRef.current) {
              const delta = haversineDistanceKm(
                lastCoordsRef.current.lat,
                lastCoordsRef.current.lon,
                latitude,
                longitude
              );
              if (delta > 0.004 && delta < 0.5) {
                lastMoveTimeRef.current = Date.now();
                setAutoPaused(false);
                setGpsPoints((pts) => [...pts, newPt]);
                setLiveDistKm((d) => {
                  const nextDist = Number((d + delta).toFixed(3));
                  const completedKm = Math.floor(nextDist);
                  if (completedKm > lastSplitKmRef.current) {
                    const splitDur = Math.max(1, elapsedRef.current - lastSplitElapsedRef.current);
                    lastSplitKmRef.current = completedKm;
                    lastSplitElapsedRef.current = elapsedRef.current;
                    setSplits((prev) => [
                      ...prev,
                      { km: completedKm, durationSec: splitDur, paceSecPerKm: splitDur },
                    ]);
                    if (state.settings.voiceCoachEnabled) {
                      speakCoachAnnouncement(
                        lang === 'ar'
                          ? `أكملت الكيلومتر ${completedKm}. وتيرتك ${formatPace(splitDur)}`
                          : lang === 'fr'
                          ? `Kilomètre ${completedKm} terminé. Allure ${formatPace(splitDur)}`
                          : `Kilometer ${completedKm} complete. Split pace ${formatPace(splitDur)}`,
                        lang
                      );
                    }
                  }
                  return nextDist;
                });
              }
            } else {
              setGpsPoints([newPt]);
            }
            lastCoordsRef.current = { lat: latitude, lon: longitude };
          },
          () => {
            setGpsStatus('unsupported');
          },
          { enableHighAccuracy: true, maximumAge: 2500, timeout: 12000 }
        );
      } catch {
        setGpsStatus('unsupported');
      }
    } else {
      setGpsStatus('unsupported');
    }
  };

  const finishAndSaveLiveRun = () => {
    stopWatcher();
    const safeDist = Math.max(0.1, Number(liveDistKm.toFixed(2)));
    const safeDur = Math.max(60, elapsedSec);
    const avgPace = Math.round(safeDur / safeDist);
    const routeName = `${safeDist.toFixed(2)} km · ${formatShortDate(getTodayISO(), lang)}`;

    onAddRun(
      {
        date: getTodayISO(),
        distanceKm: safeDist,
        durationSec: safeDur,
        type: safeDist >= 8 ? 'long' : 'easy',
        source: gpsPoints.length >= 2 ? 'gps' : 'manual',
        title: routeName,
        splits,
        maxSpeedKmh: maxSpeedKmh > 0 ? maxSpeedKmh : undefined,
      },
      undefined,
      undefined,
      gpsPoints.length >= 2
        ? {
            name: routeName,
            date: getTodayISO(),
            distanceKm: safeDist,
            durationSec: safeDur,
            avgPaceSecPerKm: avgPace,
            points: gpsPoints,
            splits,
          }
        : undefined
    );

    setIsTracking(false);
    setIsPaused(false);
    setAutoPaused(false);
    setElapsedSec(0);
    setLiveDistKm(0);
    setLiveSpeedKmh(0);
    setGpsPoints([]);
    setSplits([]);
    setGpsStatus('idle');
  };

  const discardLiveRun = () => {
    stopWatcher();
    setIsTracking(false);
    setIsPaused(false);
    setAutoPaused(false);
    setElapsedSec(0);
    setLiveDistKm(0);
    setLiveSpeedKmh(0);
    setGpsPoints([]);
    setSplits([]);
    setGpsStatus('idle');
  };

  const submitManualRun = (e: React.FormEvent) => {
    e.preventDefault();
    const d = parseFloat(mDist);
    const m = parseFloat(mMin);
    if (!Number.isFinite(d) || d <= 0 || d > 100 || !Number.isFinite(m) || m <= 0 || m > 600) {
      setMError(
        lang === 'ar'
          ? 'أدخل مسافة ومدة صحيحتين.'
          : lang === 'fr'
          ? 'Entrez une distance et durée valides.'
          : 'Please enter valid distance and duration.'
      );
      return;
    }
    setMError('');
    onAddRun({
      date: getTodayISO(),
      distanceKm: d,
      durationSec: Math.round(m * 60),
      type: mType,
      source: 'manual',
      title: mTitle.trim() || `${d.toFixed(1)} km`,
    });
    setShowManualModal(false);
    setMTitle('');
  };

  const handleGeneratePlan = (e: React.FormEvent) => {
    e.preventDefault();
    onRegeneratePlan({
      currentMaxDistanceKm: Math.max(1, Math.min(20, Number(aMaxDist) || 3)),
      currentPaceSecPerKm: Math.max(240, Math.min(600, Number(aPaceSec) || 400)),
      daysPerWeek: aDays,
      experience: aExp,
      targetRaceDate: aRaceDate,
    });
    setSelectedWeek(1);
    setShowAssessment(false);
  };

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackModalWorkout) return;
    onCompleteCoachWorkout(feedbackModalWorkout.id, {
      fatigue: fbFatigue,
      difficulty: fbDiff,
      hasPain: fbPain,
      painArea: fbPain ? fbPainArea : undefined,
      notes: fbNotes.trim() || undefined,
      submittedAt: new Date().toISOString(),
    });
    setFeedbackModalWorkout(null);
    setActiveCoachWorkout(null);
    setFbPain(false);
    setFbNotes('');
    setFbFatigue(3);
    setFbDiff(3);
  };

  const maxRunKm = useMemo(
    () => state.runs.reduce((max, r) => Math.max(max, r.distanceKm), 0),
    [state.runs]
  );
  const progress10kPct = Math.min(100, Math.round((maxRunKm / 10) * 100));
  const countdownDays = daysUntil(state.coachPlan.assessment.targetRaceDate);
  const estimated10kSec = useMemo(() => {
    const candidate = state.runs.find((r) => r.distanceKm >= 3) ?? state.runs[0];
    if (!candidate) return null;
    return estimate10KFinishSec(candidate.distanceKm, candidate.durationSec);
  }, [state.runs]);

  const weekOptions = useMemo(
    () => Array.from({ length: state.coachPlan.assessment.planWeeks }, (_, i) => i + 1),
    [state.coachPlan.assessment.planWeeks]
  );
  const weekWorkouts = useMemo(
    () => state.coachPlan.workouts.filter((w) => w.week === selectedWeek),
    [state.coachPlan.workouts, selectedWeek]
  );

  const records = useMemo(() => {
    const bestForMinDist = (minKm: number) => {
      const eligible = state.runs.filter((r) => r.distanceKm >= minKm);
      if (eligible.length === 0) return null;
      return eligible.reduce((best, r) => (r.avgPaceSecPerKm < best.avgPaceSecPerKm ? r : best));
    };
    return {
      r1: bestForMinDist(1),
      r3: bestForMinDist(3),
      r5: bestForMinDist(5),
      r7: bestForMinDist(7),
      r10: bestForMinDist(10),
      longest: state.runs.reduce<RunSession | null>(
        (best, r) => (!best || r.distanceKm > best.distanceKm ? r : best),
        null
      ),
    };
  }, [state.runs]);

  const weeklyChart = useMemo(() => {
    return [...state.runs]
      .slice(0, 7)
      .reverse()
      .map((r) => ({
        date: formatShortDate(r.date, lang),
        km: r.distanceKm,
      }));
  }, [state.runs, lang]);

  const totalWeeklyKm = state.runs.reduce((sum, r) => sum + r.distanceKm, 0);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const comparedRuns = compareIds
    .map((id) => state.runs.find((r) => r.id === id))
    .filter((x): x is RunSession => Boolean(x));

  const livePace = liveDistKm > 0.05 && elapsedSec > 0 ? elapsedSec / liveDistKm : 0;
  const trackColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,14,18,0.10)';

  const handleShareRoute = (route: SavedRoute) => {
    onShareRoutePost({
      authorId: state.profile.id,
      authorName: state.profile.name,
      authorColor: state.profile.avatarColor || '#A3FF12',
      type: 'route',
      title: route.name,
      summary: `${route.distanceKm.toFixed(2)} km GPS route recorded in ${formatDuration(route.durationSec)}.`,
      metrics: `${route.distanceKm.toFixed(2)} km · ${formatPace(route.avgPaceSecPerKm)} ${t.common.perKm}`,
      routeId: route.id,
    });
    setSharedRouteId(route.id);
    window.setTimeout(() => setSharedRouteId(null), 2500);
  };

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header & 3-tab Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{t.run.title}</h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.run.coachSub}</p>
        </div>
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 shrink-0">
          {(
            [
              { id: 'coach', label: t.run.tabCoach },
              { id: 'tracker', label: t.run.tabTracker },
              { id: 'routes', label: t.run.tabRoutes },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`min-h-[38px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors whitespace-nowrap cursor-pointer ${
                subTab === item.id
                  ? 'bg-[#A3FF12] text-[#07080A]'
                  : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* 10K COACH TAB */}
      {subTab === 'coach' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="theme-card rounded-2xl p-5 flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.run.readiness}</p>
                <p className="text-4xl font-extrabold font-athletic tabular-nums text-[#4D7C0F] dark:text-[#A3FF12] leading-none">
                  {state.coachPlan.readinessScore}%
                </p>
                <p className="text-xs text-slate-700 dark:text-white/75">
                  {t.run.fitnessLevel}: {getLevelLabel(state.coachPlan.assessment.fitnessLevel, lang)}
                </p>
              </div>
              <RingProgress percent={state.coachPlan.readinessScore} size={80} strokeWidth={7} trackColor={trackColor}>
                <Trophy className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
              </RingProgress>
            </div>

            <div className="theme-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-[#8E98A4]">
                <span>{t.run.progressTo10k}</span>
                <span className="tabular-nums text-slate-900 dark:text-white font-semibold">{progress10kPct}%</span>
              </div>
              <div>
                <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {maxRunKm.toFixed(1)} / 10.0 <span className="text-sm font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.km}</span>
                </p>
                <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-white/8 overflow-hidden mt-3">
                  <div className="h-full bg-[#A3FF12] rounded-full transition-all duration-500" style={{ width: `${progress10kPct}%` }} />
                </div>
                {estimated10kSec && (
                  <p className="text-xs font-semibold text-[#4D7C0F] dark:text-[#A3FF12] mt-2 tabular-nums">
                    {t.run.est10kTime}: {formatDuration(estimated10kSec)}
                  </p>
                )}
              </div>
            </div>

            <div className="theme-card rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-[#8E98A4] inline-flex items-center gap-1.5">
                  <Flag className="w-3.5 h-3.5" />
                  {t.run.raceCountdown}
                </span>
                <button
                  type="button"
                  onClick={() => setShowAssessment(true)}
                  className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {t.run.editAssessment}
                </button>
              </div>
              <div>
                <p className="text-4xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-none">
                  {countdownDays} <span className="text-sm font-sans font-medium text-slate-500 dark:text-[#8E98A4]">{t.run.daysLeft}</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-white/60 mt-2 tabular-nums">
                  {state.coachPlan.assessment.planWeeks} {t.common.weeks} · {state.coachPlan.assessment.daysPerWeek} {t.common.days}/{t.common.week}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {state.coachPlan.lastWarning && (
              <div className="lg:col-span-2 rounded-2xl bg-amber-500/10 border border-amber-500/30 p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mb-1">{t.run.safetyWarning}</p>
                  <p className="text-sm text-amber-900 dark:text-amber-100/90 leading-relaxed">{state.coachPlan.lastWarning[lang]}</p>
                </div>
              </div>
            )}

            <div className="theme-card rounded-2xl p-5 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{t.run.smartAdvice}</p>
                <p className="text-sm text-slate-700 dark:text-white/85 leading-relaxed">{state.coachPlan.lastAdvice?.[lang]}</p>
              </div>
            </div>

            <div className="theme-card rounded-2xl p-5 flex items-start gap-3">
              <HeartPulse className="w-5 h-5 text-sky-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-xs font-bold text-sky-600 dark:text-sky-400">{t.run.recoveryNote}</p>
                <p className="text-sm text-slate-700 dark:text-white/85 leading-relaxed">{state.coachPlan.recoveryRecommendation?.[lang]}</p>
              </div>
            </div>
          </div>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.achievements10k}</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[3, 5, 7, 10, 15].map((milestone) => {
                const unlocked = state.coachPlan.unlockedMilestones.includes(milestone);
                return (
                  <div
                    key={milestone}
                    className={`rounded-2xl p-4 border flex items-center gap-3 ${
                      unlocked
                        ? 'bg-[#A3FF12]/10 border-[#A3FF12]/50'
                        : 'theme-card opacity-65'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        unlocked ? 'bg-[#A3FF12] text-[#07080A]' : 'bg-slate-200 dark:bg-white/6 text-slate-500 dark:text-[#8E98A4]'
                      }`}
                    >
                      {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-tight">
                        {milestone}K
                      </p>
                      <p className="text-xs text-slate-500 dark:text-[#8E98A4] truncate">
                        {unlocked ? t.run.unlocked : t.run.locked}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.selectWeek}</h2>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {weekOptions.map((wk) => (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => setSelectedWeek(wk)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      selectedWeek === wk
                        ? 'bg-[#A3FF12] text-[#07080A]'
                        : 'theme-card text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.common.week} {wk}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {weekWorkouts.map((w) => {
                const isRest = w.type === 'rest';
                return (
                  <div
                    key={w.id}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                      w.completed ? 'bg-[#A3FF12]/10 border-[#A3FF12]/40' : 'theme-card'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-500 dark:text-[#8E98A4] font-medium">
                          {t.run.workoutTypes[w.type]} · {t.common.week} {w.week}
                        </span>
                        {w.completed && (
                          <span className="inline-flex items-center gap-1 text-[#4D7C0F] dark:text-[#A3FF12] font-bold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {t.common.completed}
                          </span>
                        )}
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">{w.title[lang]}</h3>
                      <p className="text-sm text-slate-600 dark:text-[#8E98A4] leading-relaxed">{w.description[lang]}</p>
                      {w.adjustedReason && (
                        <p className="text-xs text-amber-600 dark:text-amber-300 font-medium">{w.adjustedReason[lang]}</p>
                      )}
                    </div>

                    {!isRest && (
                      <div className="pt-3 border-t border-black/8 dark:border-white/8 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-white/75 tabular-nums">
                          <span>{w.targetDistanceKm.toFixed(1)} {t.common.km}</span>
                          <span>·</span>
                          <span>{formatPace(w.targetPaceMinSec)}–{formatPace(w.targetPaceMaxSec)} {t.common.perKm}</span>
                          <span>·</span>
                          <span>{w.estimatedMinutes} {t.common.min}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveCoachWorkout(w)}
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-slate-900 dark:bg-white/10 text-white text-xs font-bold hover:bg-[#A3FF12] hover:text-[#07080A] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {w.completed ? t.common.edit : t.common.start}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* LIVE GPS TRACKER TAB */}
      {subTab === 'tracker' && (
        <div className="space-y-6">
          <section className="theme-card rounded-3xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
                  {t.run.gpsTracker}
                </h2>
                <p className="text-xs text-slate-600 dark:text-[#8E98A4] mt-1">
                  {gpsStatus === 'unsupported'
                    ? t.run.gpsUnsupported
                    : autoPaused
                    ? t.run.gpsAutoPaused
                    : gpsStatus === 'waiting'
                    ? t.run.gpsWaiting
                    : gpsStatus === 'active'
                    ? `${t.run.gpsTracking}${gpsAccuracyM ? ` · ±${gpsAccuracyM}m` : ''}`
                    : t.run.gpsReady}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onToggleVoiceCoach}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    state.settings.voiceCoachEnabled
                      ? 'bg-[#A3FF12]/15 border-[#A3FF12]/40 text-[#3E6A00] dark:text-[#A3FF12]'
                      : 'border-black/10 dark:border-white/10 text-slate-500 dark:text-[#8E98A4]'
                  }`}
                >
                  {state.settings.voiceCoachEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                  <span className="hidden sm:inline">
                    {state.settings.voiceCoachEnabled ? t.run.voiceOn : t.run.voiceOff}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowManualModal(true)}
                  className="min-h-[38px] px-3.5 rounded-xl border border-black/10 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/10 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  {t.run.logManualRun}
                </button>
              </div>
            </div>

            {/* Interactive Google Maps Live Route */}
            <LiveRunMap
              points={gpsPoints}
              theme={state.settings.theme}
              lang={lang}
              isLive={isTracking}
              heightClass="h-72 sm:h-80"
            />

            {/* Live Metrics */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 py-1">
              <div>
                <p className="text-xs text-slate-500 dark:text-[#8E98A4] mb-1">{t.run.distance}</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-athletic tabular-nums text-[#4D7C0F] dark:text-[#A3FF12]">
                  {liveDistKm.toFixed(2)} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.km}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#8E98A4] mb-1">{t.run.time}</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {formatDuration(elapsedSec)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#8E98A4] mb-1">{t.run.avgPace}</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {livePace > 0 ? formatPace(livePace) : '0:00'} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.perKm}</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#8E98A4] mb-1">{t.run.speed}</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {liveSpeedKmh.toFixed(1)} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">km/h</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-[#8E98A4] mb-1">{t.run.calories}</p>
                <p className="text-3xl sm:text-4xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {estimateRunCalories(liveDistKm, state.profile.weightKg)} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.kcal}</span>
                </p>
              </div>
            </div>

            {splits.length > 0 && (
              <div className="rounded-2xl bg-slate-100 dark:bg-[#161A1F] p-4 space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-white/80">{t.run.splits}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs tabular-nums">
                  {splits.map((sp) => (
                    <div key={sp.km} className="rounded-lg bg-white dark:bg-[#0B0E12] px-3 py-2 flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">KM {sp.km}</span>
                      <span className="text-[#4D7C0F] dark:text-[#A3FF12] font-bold">{formatPace(sp.paceSecPerKm)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {!isTracking ? (
                <button
                  type="button"
                  onClick={startLiveRun}
                  className="min-h-[48px] px-7 py-3 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm hover:bg-[#B6FF3B] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {t.home.startRun}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPaused((p) => !p);
                      setAutoPaused(false);
                    }}
                    className="min-h-[44px] px-5 rounded-xl bg-slate-900 dark:bg-white/10 text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                    {isPaused ? t.common.resume : t.common.pause}
                  </button>
                  <button
                    type="button"
                    onClick={finishAndSaveLiveRun}
                    className="min-h-[44px] px-5 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm hover:bg-[#B6FF3B] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    {t.run.saveRun}
                  </button>
                  <button
                    type="button"
                    onClick={discardLiveRun}
                    className="min-h-[44px] px-4 rounded-xl text-slate-500 dark:text-[#8E98A4] hover:text-rose-500 text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t.run.discardRun}
                  </button>
                </>
              )}
            </div>
          </section>

          {/* 5K / 10K / 15K / Half-Marathon Plans */}
          <section className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.trainingPlans}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {RUNNING_DISTANCE_PLANS.map((plan) => (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setActivePlanCard(plan.id)}
                  className={`text-start rounded-2xl p-5 border transition-colors cursor-pointer space-y-3 ${
                    activePlanCard === plan.id ? 'bg-[#A3FF12]/10 border-[#A3FF12]/50' : 'theme-card'
                  }`}
                >
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{plan.title[lang]}</h3>
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] mt-1">{plan.focus[lang]}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-white/75 tabular-nums">
                    <span>{plan.weeks} {t.common.weeks}</span>
                    <span>·</span>
                    <span>{plan.sessionsPerWeek}x/{t.common.week}</span>
                    <span>·</span>
                    <span>{plan.peakKm} {t.common.km}</span>
                  </div>
                  {activePlanCard === plan.id && (
                    <div className="pt-3 border-t border-black/10 dark:border-white/10 space-y-1.5">
                      {plan.sampleWeek.map((row, idx) => (
                        <div key={idx} className="flex items-center justify-between text-xs gap-2">
                          <span className="text-slate-500 dark:text-[#8E98A4]">{row.label[lang]}</span>
                          <span className="text-slate-900 dark:text-white font-medium text-end">{row.detail[lang]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </button>
              ))}
            </div>
          </section>

          {/* PRs & Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="theme-card rounded-2xl p-5 space-y-4">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.personalRecords}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: t.run.best1k, val: records.r1 ? `${formatPace(records.r1.avgPaceSecPerKm)} ${t.common.perKm}` : '—' },
                  { label: t.run.best3k, val: records.r3 ? `${formatPace(records.r3.avgPaceSecPerKm)} ${t.common.perKm}` : '—' },
                  { label: t.run.best5k, val: records.r5 ? `${formatPace(records.r5.avgPaceSecPerKm)} ${t.common.perKm}` : '—' },
                  { label: t.run.best7k, val: records.r7 ? `${formatPace(records.r7.avgPaceSecPerKm)} ${t.common.perKm}` : '—' },
                  { label: t.run.best10k, val: records.r10 ? `${formatPace(records.r10.avgPaceSecPerKm)} ${t.common.perKm}` : '—' },
                  { label: t.run.longestRun, val: records.longest ? `${records.longest.distanceKm.toFixed(1)} ${t.common.km}` : '—' },
                ].map((rec) => (
                  <div key={rec.label} className="rounded-xl bg-slate-100 dark:bg-white/[0.03] border border-black/5 dark:border-white/6 p-3.5">
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{rec.label}</p>
                    <p className="text-lg font-bold font-athletic tabular-nums text-slate-900 dark:text-white mt-1">{rec.val}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="theme-card rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.weeklyStats}</h2>
                <span className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] tabular-nums font-bold">
                  {totalWeeklyKm.toFixed(1)} {t.common.km} · {state.runs.length} {t.run.runsCount}
                </span>
              </div>
              <div className="h-[190px] w-full" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyChart} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
                    <XAxis dataKey="date" tick={{ fill: isDark ? '#8E98A4' : '#5A6572', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: isDark ? '#8E98A4' : '#5A6572', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#161A1F' : '#FFFFFF',
                        border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="km" fill="#A3FF12" radius={[6, 6, 2, 2]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          {comparedRuns.length === 2 && (
            <section className="rounded-2xl bg-[#A3FF12]/10 border border-[#A3FF12]/40 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#3F6A00] dark:text-[#A3FF12]">{t.run.compareRuns}</h3>
                <button type="button" onClick={() => setCompareIds([])} className="text-xs text-slate-600 dark:text-white/70 cursor-pointer">
                  {t.common.close}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm tabular-nums">
                {comparedRuns.map((r) => (
                  <div key={r.id} className="rounded-xl bg-white/80 dark:bg-black/30 border border-black/10 dark:border-white/10 p-3.5 space-y-1">
                    <p className="font-bold text-slate-900 dark:text-white">{r.title || formatShortDate(r.date, lang)}</p>
                    <p className="text-xs text-slate-600 dark:text-white/70">
                      {r.distanceKm.toFixed(2)} {t.common.km} · {formatDuration(r.durationSec)} · {formatPace(r.avgPaceSecPerKm)} {t.common.perKm}
                    </p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-slate-800 dark:text-white/85 tabular-nums">
                {(() => {
                  const [a, b] = comparedRuns;
                  const distDiff = Math.abs(a.distanceKm - b.distanceKm).toFixed(2);
                  const paceDiff = Math.abs(a.avgPaceSecPerKm - b.avgPaceSecPerKm);
                  const faster = a.avgPaceSecPerKm <= b.avgPaceSecPerKm ? a : b;
                  const longer = a.distanceKm >= b.distanceKm ? a : b;
                  return `${faster.title || formatShortDate(faster.date, lang)} ${t.run.fasterBy} ${paceDiff}${t.common.sec}/km · ${longer.title || formatShortDate(longer.date, lang)} ${t.run.longerBy} ${distDiff} ${t.common.km}`;
                })()}
              </p>
            </section>
          )}

          <section className="theme-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.runHistory}</h2>
              <span className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.run.compareHint}</span>
            </div>
            {state.runs.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-[#8E98A4] py-8 text-center">{t.run.noRuns}</p>
            ) : (
              <div className="divide-y divide-black/8 dark:divide-white/6">
                {state.runs.map((r) => (
                  <div key={r.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={compareIds.includes(r.id)}
                        onChange={() => toggleCompare(r.id)}
                        className="w-4 h-4 accent-[#A3FF12] cursor-pointer shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{r.title || t.run.workoutTypes[r.type]}</p>
                        <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                          {formatShortDate(r.date, lang)} · {t.run.workoutTypes[r.type]} · {r.source.toUpperCase()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs sm:text-sm tabular-nums">
                      <span className="font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{r.distanceKm.toFixed(2)} {t.common.km}</span>
                      <span className="text-slate-700 dark:text-white/80">{formatDuration(r.durationSec)}</span>
                      <span className="text-slate-700 dark:text-white/80">{formatPace(r.avgPaceSecPerKm)} {t.common.perKm}</span>
                      <button
                        type="button"
                        onClick={() => onDeleteRun(r.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SAVED ROUTES TAB */}
      {subTab === 'routes' && (
        <div className="space-y-4">
          {state.savedRoutes.length === 0 ? (
            <div className="theme-card rounded-2xl p-10 text-center space-y-2">
              <Route className="w-10 h-10 mx-auto text-slate-400 dark:text-[#8E98A4] opacity-50" />
              <p className="text-sm font-semibold text-slate-700 dark:text-white/80">{t.run.noRoutes}</p>
              <button
                type="button"
                onClick={() => setSubTab('tracker')}
                className="mt-2 min-h-[40px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-xs cursor-pointer"
              >
                {t.home.startRun}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {state.savedRoutes.map((route) => (
                <div key={route.id} className="theme-card rounded-2xl p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{route.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                        {formatShortDate(route.date, lang)} · {route.distanceKm.toFixed(2)} km · {formatPace(route.avgPaceSecPerKm)} {t.common.perKm}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareRoute(route)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-[#A3FF12]/15 text-[#3E6A00] dark:text-[#A3FF12] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        <span>{sharedRouteId === route.id ? '✓' : t.run.shareRoute}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRoute(route.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                        aria-label={t.common.delete}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <LiveRunMap
                    points={route.points}
                    theme={state.settings.theme}
                    lang={lang}
                    hideStartEnd={state.settings.hideStartEndLocation}
                    heightClass="h-52"
                  />
                  {selectedRoute?.id === route.id && route.splits.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 text-xs tabular-nums">
                      {route.splits.map((s) => (
                        <div key={s.km} className="rounded-lg bg-slate-100 dark:bg-[#161A1F] px-2.5 py-1.5 flex justify-between">
                          <span>KM {s.km}</span>
                          <span className="font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{formatPace(s.paceSecPerKm)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {route.splits.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedRoute(selectedRoute?.id === route.id ? null : route)}
                      className="text-xs font-semibold text-[#4D7C0F] dark:text-[#A3FF12] cursor-pointer"
                    >
                      {t.run.splits} ({route.splits.length})
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Assessment Modal */}
      {showAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form onSubmit={handleGeneratePlan} className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-5 max-h-[90vh] overflow-y-auto animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.assessmentTitle}</h3>
              <button type="button" onClick={() => setShowAssessment(false)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.maxDistQ}</span>
                <input type="number" step="0.5" min="1" max="20" value={aMaxDist} onChange={(e) => setAMaxDist(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white tabular-nums" required />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.paceQ} ({formatPace(aPaceSec)} {t.common.perKm})</span>
                <input type="number" min="240" max="600" value={aPaceSec} onChange={(e) => setAPaceSec(Number(e.target.value))} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white tabular-nums" required />
              </label>
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.daysPerWeekQ}</span>
                <div className="grid grid-cols-3 gap-2">
                  {([3, 4, 5] as const).map((d) => (
                    <button key={d} type="button" onClick={() => setADays(d)} className={`min-h-[44px] rounded-xl text-sm font-bold border cursor-pointer ${aDays === d ? 'bg-[#A3FF12] text-[#07080A] border-[#A3FF12]' : 'bg-slate-100 dark:bg-[#07080A] text-slate-900 dark:text-white border-black/10 dark:border-white/12'}`}>
                      {d} {t.common.days}
                    </button>
                  ))}
                </div>
              </div>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.experienceQ}</span>
                <select value={aExp} onChange={(e) => setAExp(e.target.value as CoachAssessment['experience'])} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white">
                  <option value="new">{t.run.expNew}</option>
                  <option value="returning">{t.run.expReturning}</option>
                  <option value="regular">{t.run.expRegular}</option>
                </select>
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.raceDateQ}</span>
                <input type="date" value={aRaceDate} onChange={(e) => setARaceDate(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" required />
              </label>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={() => setShowAssessment(false)} className="min-h-[44px] px-4 rounded-xl text-sm text-slate-500 dark:text-[#8E98A4] cursor-pointer">{t.common.cancel}</button>
              <button type="submit" className="min-h-[44px] px-6 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.run.generatePlan}</button>
            </div>
          </form>
        </div>
      )}

      {/* Coach Workout Detail Modal */}
      {activeCoachWorkout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-5 max-h-[90vh] overflow-y-auto animate-pop-in">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">
                  {t.run.workoutTypes[activeCoachWorkout.type]} · {t.common.week} {activeCoachWorkout.week}
                </p>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">{activeCoachWorkout.title[lang]}</h3>
              </div>
              <button type="button" onClick={() => setActiveCoachWorkout(null)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-slate-700 dark:text-white/80 leading-relaxed">{activeCoachWorkout.description[lang]}</p>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-100 dark:bg-[#07080A] p-3">
                <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.run.distance}</p>
                <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">{activeCoachWorkout.targetDistanceKm.toFixed(1)} {t.common.km}</p>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-[#07080A] p-3">
                <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.run.targetPace}</p>
                <p className="text-lg font-bold tabular-nums text-[#4D7C0F] dark:text-[#A3FF12] mt-0.5">{formatPace(activeCoachWorkout.targetPaceMinSec)}</p>
              </div>
              <div className="rounded-xl bg-slate-100 dark:bg-[#07080A] p-3">
                <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.run.estDuration}</p>
                <p className="text-lg font-bold tabular-nums text-slate-900 dark:text-white mt-0.5">{activeCoachWorkout.estimatedMinutes} {t.common.min}</p>
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><Timer className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />{t.run.warmup}</h4>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-white/75 list-disc list-inside">{activeCoachWorkout.warmup.map((item, idx) => <li key={idx}>{item[lang]}</li>)}</ul>
            </div>
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-sky-500" />{t.run.cooldown}</h4>
              <ul className="space-y-1 text-sm text-slate-600 dark:text-white/75 list-disc list-inside">{activeCoachWorkout.cooldown.map((item, idx) => <li key={idx}>{item[lang]}</li>)}</ul>
            </div>
            <button type="button" onClick={() => setFeedbackModalWorkout(activeCoachWorkout)} className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.run.markDoneFeedback}</button>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackModalWorkout && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleFeedbackSubmit} className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-5 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.feedbackTitle}</h3>
              <button type="button" onClick={() => setFeedbackModalWorkout(null)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700 dark:text-white/80 block">{t.run.fatigueLabel}: <strong className="text-[#4D7C0F] dark:text-[#A3FF12] tabular-nums">{fbFatigue}</strong></label>
              <input type="range" min="1" max="5" value={fbFatigue} onChange={(e) => setFbFatigue(Number(e.target.value))} className="w-full accent-[#A3FF12]" />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700 dark:text-white/80 block">{t.run.difficultyLabel}: <strong className="text-[#4D7C0F] dark:text-[#A3FF12] tabular-nums">{fbDiff}</strong></label>
              <input type="range" min="1" max="5" value={fbDiff} onChange={(e) => setFbDiff(Number(e.target.value))} className="w-full accent-[#A3FF12]" />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.painQuestion}</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => setFbPain(false)} className={`min-h-[42px] rounded-xl text-sm font-semibold border cursor-pointer ${!fbPain ? 'bg-[#A3FF12] text-[#07080A] border-[#A3FF12]' : 'bg-slate-100 dark:bg-[#07080A] text-slate-900 dark:text-white border-black/10 dark:border-white/12'}`}>{t.run.no}</button>
                <button type="button" onClick={() => setFbPain(true)} className={`min-h-[42px] rounded-xl text-sm font-semibold border cursor-pointer ${fbPain ? 'bg-amber-400 text-[#07080A] border-amber-400' : 'bg-slate-100 dark:bg-[#07080A] text-slate-900 dark:text-white border-black/10 dark:border-white/12'}`}>{t.run.yes}</button>
              </div>
            </div>
            {fbPain && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.painArea}</span>
                <select value={fbPainArea} onChange={(e) => setFbPainArea(e.target.value as RunFeedback['painArea'])} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white">
                  <option value="knee">Knee</option><option value="shin">Shin</option><option value="ankle">Ankle</option><option value="hamstring">Hamstring</option><option value="hip">Hip</option><option value="foot">Foot</option><option value="other">Other</option>
                </select>
              </label>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-700 dark:text-white/80">{t.run.painNotes}</span>
              <input type="text" value={fbNotes} onChange={(e) => setFbNotes(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" />
            </label>
            <button type="submit" className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.run.submitFeedback}</button>
          </form>
        </div>
      )}

      {/* Manual Run Modal */}
      {showManualModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form onSubmit={submitManualRun} className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.run.logManualRun}</h3>
              <button type="button" onClick={() => setShowManualModal(false)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-slate-700 dark:text-white/80">{t.run.distance} ({t.common.km})</span>
              <input type="number" step="0.1" min="0.2" max="100" value={mDist} onChange={(e) => setMDist(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white tabular-nums" required />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-700 dark:text-white/80">{t.run.time} ({t.common.min})</span>
              <input type="number" step="1" min="2" max="600" value={mMin} onChange={(e) => setMMin(e.target.value)} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white tabular-nums" required />
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-700 dark:text-white/80">{t.gym.programs}</span>
              <select value={mType} onChange={(e) => setMType(e.target.value as RunWorkoutType)} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white">
                <option value="easy">{t.run.workoutTypes.easy}</option><option value="long">{t.run.workoutTypes.long}</option><option value="interval">{t.run.workoutTypes.interval}</option><option value="tempo">{t.run.workoutTypes.tempo}</option><option value="recovery">{t.run.workoutTypes.recovery}</option><option value="race">{t.run.workoutTypes.race}</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-xs text-slate-700 dark:text-white/80">{t.gym.customName}</span>
              <input type="text" value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="5K Evening Run" className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" />
            </label>
            {mError && <p className="text-xs text-rose-500">{mError}</p>}
            <button type="submit" className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.run.saveRun}</button>
          </form>
        </div>
      )}
    </div>
  );
};
