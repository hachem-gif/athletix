import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Bot,
  Check,
  Dumbbell,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import {
  AIAnalysisResult,
  AIChatMessage,
  AthletixState,
  WorkoutProgram,
} from '../../types';
import { Translations } from '../../i18n/translations';
import { EXERCISES } from '../../data/seedData';
import { formatPace, getTodayISO } from '../../utils/calculations';

interface CoachAIViewProps {
  state: AthletixState;
  t: Translations;
  onAppendMessage: (msg: AIChatMessage) => void;
  onClearMessages: () => void;
  onSetAnalysis: (analysis: AIAnalysisResult) => void;
  onSaveWorkout: (workout: WorkoutProgram) => void;
}

type AITab = 'chat' | 'analysis' | 'plan';

interface GeneratedPlanPayload {
  title: string;
  subtitle: string;
  category: 'muscle' | 'fat_loss' | 'full_body' | 'custom';
  durationMin: number;
  estimatedCalories: number;
  coachingNote: string;
  exercises: { exerciseId: string; sets: number; reps: string; restSec: number }[];
}

export const CoachAIView: React.FC<CoachAIViewProps> = ({
  state,
  t,
  onAppendMessage,
  onClearMessages,
  onSetAnalysis,
  onSaveWorkout,
}) => {
  const lang = state.language;
  const [tab, setTab] = useState<AITab>('chat');
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const [planGoal, setPlanGoal] = useState(
    lang === 'ar'
      ? 'تقوية الأرجل والجذع للعدّائين نحو 10 كم'
      : lang === 'fr'
      ? 'Force jambes & gainage pour 10 km'
      : 'Leg strength & core resilience for 10K runners'
  );
  const [planDuration, setPlanDuration] = useState(40);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlanPayload | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const athleteContext = useMemo(() => {
    const today = getTodayISO();
    const todayAct = state.activityByDate[today];
    const recentRuns = state.runs.slice(0, 5);
    const totalWeeklyKm = state.runs.slice(0, 4).reduce((s, r) => s + r.distanceKm, 0);
    const avgPace =
      recentRuns.length > 0
        ? Math.round(recentRuns.reduce((s, r) => s + r.avgPaceSecPerKm, 0) / recentRuns.length)
        : state.coachPlan.assessment.currentPaceSecPerKm;
    const todayMeals = state.loggedMeals.filter((m) => m.date === today);
    const todayCalories = todayMeals.reduce((s, m) => s + m.calories, 0);

    return {
      name: state.profile.name,
      age: state.profile.age,
      weightKg: state.profile.weightKg,
      targetWeightKg: state.profile.targetWeightKg,
      goal: state.profile.goal,
      experience: state.profile.experience,
      nutritionMode: state.profile.nutritionMode,
      recentWeeklyKm: Number(totalWeeklyKm.toFixed(1)),
      avgPace: formatPace(avgPace),
      longestRunKm: state.runs.reduce((m, r) => Math.max(m, r.distanceKm), 0),
      completedWorkoutsCount: state.completedWorkouts.length,
      todaySteps: todayAct?.steps ?? 0,
      todayCaloriesLogged: Math.round(todayCalories),
      readiness10kScore: state.coachPlan.readinessScore,
      athleteXp: state.gamification.xp,
    };
  }, [state]);

  const sendMessage = async (textToSend?: string) => {
    const text = (textToSend ?? input).trim();
    if (!text || chatLoading) return;
    setChatError(null);
    setInput('');

    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      createdAt: new Date().toISOString(),
    };
    onAppendMessage(userMsg);
    setChatLoading(true);

    try {
      const history = [...state.aiMessages.slice(-8), userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const res = await fetch('/api/coach/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          context: athleteContext,
          history,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI service error');
      }
      onAppendMessage({
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: String(data.reply || ''),
        createdAt: new Date().toISOString(),
      });
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 60);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? err.message
          : lang === 'ar'
          ? 'تعذر الاتصال بالمدرب الذكي.'
          : 'Could not reach AI Coach.'
      );
    } finally {
      setChatLoading(false);
    }
  };

  const runAnalysis = async () => {
    setAnalysisError(null);
    setAnalysisLoading(true);
    try {
      const res = await fetch('/api/coach/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang, context: athleteContext }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Analysis failed');
      const a = data.analysis;
      onSetAnalysis({
        summary: a.summary || '',
        strengths: Array.isArray(a.strengths) ? a.strengths : [],
        improvements: Array.isArray(a.improvements) ? a.improvements : [],
        recoveryTips: Array.isArray(a.recoveryTips) ? a.recoveryTips : [],
        weeklyFocus: a.weeklyFocus || '',
        motivation: a.motivation || '',
        generatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setAnalysisError(err instanceof Error ? err.message : 'Analysis unavailable.');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const generatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setPlanError(null);
    setSavedNotice(false);
    setPlanLoading(true);
    try {
      const res = await fetch('/api/coach/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          focusGoal: planGoal,
          durationMin: planDuration,
          context: athleteContext,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Plan generation failed');
      setGeneratedPlan(data.plan as GeneratedPlanPayload);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Could not generate plan.');
    } finally {
      setPlanLoading(false);
    }
  };

  const saveGeneratedPlanToGym = () => {
    if (!generatedPlan) return;
    const validExercises = generatedPlan.exercises
      .filter((ex) => EXERCISES.some((e) => e.id === ex.exerciseId))
      .map((ex) => ({
        exerciseId: ex.exerciseId,
        sets: Math.max(1, Math.min(8, Number(ex.sets) || 3)),
        reps: String(ex.reps || '10'),
        restSec: Math.max(15, Math.min(240, Number(ex.restSec) || 60)),
      }));
    if (validExercises.length === 0) return;

    const workout: WorkoutProgram = {
      id: `ai-prog-${Date.now()}`,
      title: { ar: generatedPlan.title, en: generatedPlan.title, fr: generatedPlan.title },
      subtitle: {
        ar: generatedPlan.subtitle,
        en: generatedPlan.subtitle,
        fr: generatedPlan.subtitle,
      },
      category: 'custom',
      durationMin: generatedPlan.durationMin || planDuration,
      estimatedCalories: generatedPlan.estimatedCalories || 320,
      difficulty: state.profile.experience,
      isCustom: true,
      exercises: validExercises,
    };
    onSaveWorkout(workout);
    setSavedNotice(true);
  };

  return (
    <div className="space-y-6 animate-view-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] mb-1">
            <Sparkles className="w-4 h-4" />
            <span>ATHLETIX INTELLIGENCE</span>
          </div>
          <h1 className="font-athletic text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.ai.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.ai.subtitle}</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 rounded-xl p-1 shrink-0">
          {(
            [
              { id: 'chat', label: t.ai.tabChat, icon: Bot },
              { id: 'analysis', label: t.ai.tabAnalysis, icon: BarChart3 },
              { id: 'plan', label: t.ai.tabPlan, icon: Dumbbell },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#A3FF12] text-[#07080A]'
                    : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grounding context ribbon */}
      <div className="theme-card rounded-2xl px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-[#8E98A4] tabular-nums">
        <span>
          <strong className="text-slate-900 dark:text-white">{athleteContext.recentWeeklyKm} km</strong>{' '}
          {t.common.weekly}
        </span>
        <span>·</span>
        <span>
          <strong className="text-slate-900 dark:text-white">{athleteContext.avgPace}</strong>{' '}
          {t.common.perKm}
        </span>
        <span>·</span>
        <span>
          <strong className="text-slate-900 dark:text-white">{athleteContext.readiness10kScore}%</strong>{' '}
          {t.run.readiness}
        </span>
        <span>·</span>
        <span>
          <strong className="text-slate-900 dark:text-white">{athleteContext.weightKg} kg</strong>
        </span>
      </div>

      {/* CHAT TAB */}
      {tab === 'chat' && (
        <div className="theme-card rounded-2xl flex flex-col min-h-[480px] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-black/10 dark:border-white/8">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-white/80">
              <Bot className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
              <span>{t.ai.tabChat}</span>
            </div>
            {state.aiMessages.length > 0 && (
              <button
                type="button"
                onClick={onClearMessages}
                className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-[#8E98A4] hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{t.ai.clearChat}</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 max-h-[440px]">
            {state.aiMessages.length === 0 && (
              <div className="py-6 space-y-5">
                <div className="text-center space-y-2 max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-2xl bg-[#A3FF12]/15 text-[#4D7C0F] dark:text-[#A3FF12] flex items-center justify-center mx-auto">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {lang === 'ar'
                      ? `أهلاً ${state.profile.name}، كيف أساعدك في تدريبك اليوم؟`
                      : lang === 'fr'
                      ? `Bonjour ${state.profile.name}, comment puis-je optimiser votre séance ?`
                      : `Hey ${state.profile.name}, how can I help your training today?`}
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl mx-auto">
                  {t.ai.quickPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-start rounded-xl border border-black/10 dark:border-white/10 bg-slate-50 dark:bg-[#161A1F] hover:border-[#A3FF12] px-3.5 py-2.5 text-xs font-medium text-slate-800 dark:text-white/90 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {state.aiMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-[#A3FF12] text-[#07080A]'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-900 dark:text-[#A3FF12]'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#A3FF12]/15 border border-[#A3FF12]/35 text-slate-900 dark:text-white'
                      : 'bg-slate-100 dark:bg-[#161A1F] border border-black/5 dark:border-white/8 text-slate-800 dark:text-white/90'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#8E98A4] px-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#4D7C0F] dark:text-[#A3FF12]" />
                <span>{t.ai.analyzing}</span>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {chatError && (
            <div className="mx-4 mb-2 flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3.5 py-2.5 text-xs text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{chatError}</span>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 sm:p-4 border-t border-black/10 dark:border-white/8 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.ai.placeholder}
              maxLength={1500}
              className="flex-1 min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-4 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#8E98A4] focus:border-[#A3FF12] outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || chatLoading}
              className="min-h-[44px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.ai.send}</span>
            </button>
          </form>
        </div>
      )}

      {/* ANALYSIS TAB */}
      {tab === 'analysis' && (
        <div className="space-y-4">
          <div className="theme-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.ai.tabAnalysis}</h2>
              <p className="text-xs text-slate-600 dark:text-[#8E98A4] mt-0.5">
                {lang === 'ar'
                  ? 'يحلل المدرب الذكي سجل الجري، التمارين، التغذية وجاهزية 10 كم الحقيقية.'
                  : lang === 'fr'
                  ? 'Analyse IA de vos vraies courses, séances de force, nutrition et préparation 10K.'
                  : 'AI evaluation grounded in your real runs, gym sessions, nutrition, and 10K readiness.'}
              </p>
            </div>
            <button
              type="button"
              onClick={runAnalysis}
              disabled={analysisLoading}
              className="min-h-[44px] px-5 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
            >
              {analysisLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{analysisLoading ? t.ai.analyzing : t.ai.analyzeBtn}</span>
            </button>
          </div>

          {analysisError && (
            <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{analysisError}</span>
            </div>
          )}

          {state.aiAnalysis && (
            <div className="space-y-4">
              <div className="theme-card rounded-2xl p-5 space-y-3">
                <p className="text-sm leading-relaxed text-slate-800 dark:text-white/95 font-medium">
                  {state.aiAnalysis.summary}
                </p>
                {state.aiAnalysis.weeklyFocus && (
                  <div className="rounded-xl bg-[#A3FF12]/10 border border-[#A3FF12]/30 px-4 py-3">
                    <div className="text-[11px] font-bold text-[#4D7C0F] dark:text-[#A3FF12] uppercase tracking-wider mb-1">
                      {t.ai.weeklyFocus}
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      {state.aiAnalysis.weeklyFocus}
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="theme-card rounded-2xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-emerald-600 dark:text-[#A3FF12]">{t.ai.strengths}</h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-white/85 leading-relaxed list-disc list-inside">
                    {state.aiAnalysis.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="theme-card rounded-2xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-amber-600 dark:text-amber-400">{t.ai.improvements}</h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-white/85 leading-relaxed list-disc list-inside">
                    {state.aiAnalysis.improvements.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="theme-card rounded-2xl p-5 space-y-2.5">
                  <h3 className="text-sm font-bold text-sky-600 dark:text-sky-400">{t.ai.recoveryTips}</h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-white/85 leading-relaxed list-disc list-inside">
                    {state.aiAnalysis.recoveryTips.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {state.aiAnalysis.motivation && (
                <div className="theme-card rounded-2xl px-5 py-4 text-sm italic text-slate-700 dark:text-white/85 text-center">
                  “{state.aiAnalysis.motivation}”
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* PLAN BUILDER TAB */}
      {tab === 'plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
          <form onSubmit={generatePlan} className="theme-card rounded-2xl p-5 space-y-4 lg:col-span-2 h-fit">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.ai.tabPlan}</h2>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-[#8E98A4]">
                {t.ai.goalInputLabel}
              </label>
              <textarea
                value={planGoal}
                onChange={(e) => setPlanGoal(e.target.value)}
                rows={3}
                maxLength={250}
                className="w-full rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/10 dark:border-white/10 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#A3FF12] outline-none resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-600 dark:text-[#8E98A4] flex justify-between">
                <span>{t.ai.durationLabel}</span>
                <span className="tabular-nums font-bold text-slate-900 dark:text-white">{planDuration} min</span>
              </label>
              <input
                type="range"
                min={20}
                max={90}
                step={5}
                value={planDuration}
                onChange={(e) => setPlanDuration(Number(e.target.value))}
                className="w-full accent-[#A3FF12]"
              />
            </div>

            {planError && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-600 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{planError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={planLoading || !planGoal.trim()}
              className="w-full min-h-[44px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {planLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{planLoading ? t.ai.generating : t.ai.generateBtn}</span>
            </button>
          </form>

          <div className="theme-card rounded-2xl p-5 lg:col-span-3 min-h-[260px] flex flex-col justify-center">
            {!generatedPlan ? (
              <div className="text-center py-10 space-y-2 text-slate-500 dark:text-[#8E98A4]">
                <Dumbbell className="w-8 h-8 mx-auto opacity-40" />
                <p className="text-sm">
                  {lang === 'ar'
                    ? 'اختر هدفك والمدة لإنشاء روتين تمارين قابل للحفظ في قسم النادي.'
                    : lang === 'fr'
                    ? 'Choisissez votre objectif et durée pour générer une séance sauvegardable.'
                    : 'Choose a goal and duration to generate a structured routine you can save to Gym.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">{generatedPlan.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-[#8E98A4] mt-1">{generatedPlan.subtitle}</p>
                    <p className="text-xs font-semibold text-[#4D7C0F] dark:text-[#A3FF12] mt-2 tabular-nums">
                      {generatedPlan.durationMin} {t.common.min} · {generatedPlan.estimatedCalories} {t.common.kcal}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={saveGeneratedPlanToGym}
                    disabled={savedNotice}
                    className="min-h-[40px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-xs inline-flex items-center gap-1.5 disabled:opacity-75 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {savedNotice ? <Check className="w-4 h-4" /> : <Dumbbell className="w-4 h-4" />}
                    <span>{savedNotice ? t.ai.savedToGym : t.ai.saveToGym}</span>
                  </button>
                </div>

                {generatedPlan.coachingNote && (
                  <div className="rounded-xl bg-slate-100 dark:bg-[#161A1F] border border-black/5 dark:border-white/8 p-3 text-xs text-slate-700 dark:text-white/85">
                    {generatedPlan.coachingNote}
                  </div>
                )}

                <div className="divide-y divide-black/10 dark:divide-white/8">
                  {generatedPlan.exercises.map((cfg, idx) => {
                    const ex = EXERCISES.find((e) => e.id === cfg.exerciseId);
                    if (!ex) return null;
                    return (
                      <div key={`${cfg.exerciseId}-${idx}`} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {ex.name[lang]}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-[#8E98A4]">
                            {t.gym.muscles[ex.muscleGroup]} · {ex.equipment[lang]}
                          </div>
                        </div>
                        <div className="text-xs font-bold text-slate-700 dark:text-white/90 tabular-nums whitespace-nowrap shrink-0">
                          {cfg.sets} × {cfg.reps} · {cfg.restSec}s
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
