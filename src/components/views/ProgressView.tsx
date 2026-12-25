import React, { useMemo, useState } from 'react';
import { Award, Lock, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AthletixState } from '../../types';
import { Translations } from '../../i18n/translations';
import { formatShortDate, getDateOffsetISO } from '../../utils/calculations';

interface ProgressViewProps {
  state: AthletixState;
  t: Translations;
  onLogWeight: (weightKg: number) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ state, t, onLogWeight }) => {
  const lang = state.language;
  const isDark = state.settings.theme === 'dark';
  const [range, setRange] = useState<'weekly' | 'monthly'>('weekly');
  const [newWeight, setNewWeight] = useState(String(state.profile.weightKg));
  const [showWeightInput, setShowWeightInput] = useState(false);

  const weightChartData = useMemo(() => {
    const items = range === 'weekly' ? state.weightHistory.slice(-7) : state.weightHistory.slice(-30);
    return items.map((w) => ({
      date: formatShortDate(w.date, lang),
      weight: w.weightKg,
    }));
  }, [state.weightHistory, range, lang]);

  const weightDelta = useMemo(() => {
    if (state.weightHistory.length < 2) return 0;
    const first = state.weightHistory[0].weightKg;
    const last = state.weightHistory[state.weightHistory.length - 1].weightKg;
    return Number((last - first).toFixed(1));
  }, [state.weightHistory]);

  const runPerformanceData = useMemo(() => {
    const ordered = [...state.runs].sort((a, b) => a.date.localeCompare(b.date));
    const slice = range === 'weekly' ? ordered.slice(-6) : ordered.slice(-14);
    return slice.map((r) => ({
      date: formatShortDate(r.date, lang),
      paceMin: Number((r.avgPaceSecPerKm / 60).toFixed(2)),
      km: r.distanceKm,
    }));
  }, [state.runs, range, lang]);

  const activityChartData = useMemo(() => {
    const days = range === 'weekly' ? 7 : 14;
    return Array.from({ length: days }, (_, i) => {
      const iso = getDateOffsetISO(i - (days - 1));
      const d = state.activityByDate[iso];
      return {
        date: formatShortDate(iso, lang),
        calories: d?.activeCalories ?? 0,
        minutes: d?.workoutMinutes ?? 0,
        runningKm: d?.runningKm ?? 0,
      };
    });
  }, [state.activityByDate, range, lang]);

  const trainingVolumeData = useMemo(() => {
    return [...state.completedWorkouts]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(range === 'weekly' ? -7 : -14)
      .map((w) => ({
        date: formatShortDate(w.date, lang),
        volume: w.totalVolumeKg ?? 0,
      }));
  }, [state.completedWorkouts, range, lang]);

  const avgDailyCalories = useMemo(() => {
    const vals = activityChartData.map((d) => d.calories).filter((v) => v > 0);
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [activityChartData]);

  const activeDaysCount = useMemo(
    () => activityChartData.filter((d) => d.minutes > 0 || d.calories > 150).length,
    [activityChartData]
  );

  const handleSaveWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(newWeight);
    if (Number.isFinite(num) && num >= 30 && num <= 250) {
      onLogWeight(num);
      setShowWeightInput(false);
    }
  };

  const gridStroke = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(11,14,18,0.07)';
  const axisColor = isDark ? '#8E98A4' : '#5A6572';
  const tooltipStyle = {
    backgroundColor: isDark ? '#161A1F' : '#FFFFFF',
    border: isDark ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.1)',
    borderRadius: '10px',
    fontSize: '12px',
    color: isDark ? '#F4F6F8' : '#0B0E12',
  };

  return (
    <div className="space-y-6 animate-view-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{t.progress.title}</h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.progress.subtitle}</p>
        </div>
        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setRange('weekly')}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              range === 'weekly' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-600 dark:text-[#8E98A4]'
            }`}
          >
            {t.common.weekly}
          </button>
          <button
            type="button"
            onClick={() => setRange('monthly')}
            className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              range === 'monthly' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-600 dark:text-[#8E98A4]'
            }`}
          >
            {t.common.monthly}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="theme-card rounded-2xl p-5 space-y-1">
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.progress.currentWeight}</p>
          <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
            {state.profile.weightKg.toFixed(1)} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.kg}</span>
          </p>
          <p className={`text-xs inline-flex items-center gap-1 tabular-nums font-semibold ${weightDelta <= 0 ? 'text-[#4D7C0F] dark:text-[#A3FF12]' : 'text-amber-500'}`}>
            {weightDelta <= 0 ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
            {weightDelta > 0 ? `+${weightDelta}` : weightDelta} {t.common.kg}
          </p>
        </div>

        <div className="theme-card rounded-2xl p-5 space-y-1">
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.progress.totalWorkouts}</p>
          <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
            {state.completedWorkouts.length + state.runs.length}
          </p>
          <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
            {state.runs.length} {t.run.runsCount} · {state.completedWorkouts.length} Gym
          </p>
        </div>

        <div className="theme-card rounded-2xl p-5 space-y-1">
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.progress.avgDailyCalories}</p>
          <p className="text-3xl font-extrabold font-athletic tabular-nums text-amber-500">{avgDailyCalories}</p>
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.common.kcal}</p>
        </div>

        <div className="theme-card rounded-2xl p-5 space-y-1">
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.progress.activeStreak}</p>
          <p className="text-3xl font-extrabold font-athletic tabular-nums text-sky-500">{activeDaysCount}</p>
          <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.common.days}</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="theme-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.weightEvolution}</h2>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">{t.progress.targetWeight}: {state.profile.targetWeightKg} {t.common.kg}</p>
            </div>
            <button type="button" onClick={() => setShowWeightInput((v) => !v)} className="min-h-[36px] px-3 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap">
              <Plus className="w-3.5 h-3.5" />
              {t.progress.logWeight}
            </button>
          </div>
          {showWeightInput && (
            <form onSubmit={handleSaveWeight} className="flex items-center gap-2">
              <input type="number" step="0.1" min="30" max="250" value={newWeight} onChange={(e) => setNewWeight(e.target.value)} className="flex-1 min-h-[40px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white tabular-nums" required />
              <button type="submit" className="min-h-[40px] px-4 rounded-xl bg-slate-900 dark:bg-white/12 text-white text-xs font-bold cursor-pointer">{t.common.save}</button>
            </form>
          )}
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A3FF12" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#A3FF12" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area type="monotone" dataKey="weight" stroke="#84CC16" strokeWidth={2.5} fill="url(#weightGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="theme-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.runningPerformance}</h2>
            <span className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.progress.avgPaceChart}</span>
          </div>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={runPerformanceData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="paceMin" stroke="#38BDF8" strokeWidth={2.5} dot={{ r: 4, fill: '#38BDF8' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="theme-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.run.distance} ({range === 'weekly' ? t.common.weekly : t.common.monthly})</h2>
            <span className="text-xs text-slate-500 dark:text-[#8E98A4]">km</span>
          </div>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="runningKm" fill="#A3FF12" radius={[6, 6, 2, 2]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="theme-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.trainingVolume}</h2>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trainingVolumeData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="volume" fill="#8B5CF6" radius={[6, 6, 2, 2]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="theme-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.caloriesBurned}</h2>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="calories" fill="#F59E0B" radius={[6, 6, 2, 2]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="theme-card rounded-2xl p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.workoutConsistency}</h2>
          <div className="h-[220px] w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid stroke={gridStroke} vertical={false} />
                <XAxis dataKey="date" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="minutes" fill="#22C55E" radius={[6, 6, 2, 2]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Achievements & Medals */}
      <section className="theme-card rounded-2xl p-5 space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.progress.milestonesTitle}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[3, 5, 7, 10, 15].map((m) => {
            const unlocked = state.coachPlan.unlockedMilestones.includes(m);
            return (
              <div
                key={m}
                className={`rounded-xl p-4 border flex items-center gap-3 ${
                  unlocked ? 'bg-[#A3FF12]/10 border-[#A3FF12]/45' : 'bg-slate-100 dark:bg-white/[0.02] border-black/5 dark:border-white/8 opacity-60'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${unlocked ? 'bg-[#A3FF12] text-[#07080A]' : 'bg-slate-200 dark:bg-white/6 text-slate-500 dark:text-[#8E98A4]'}`}>
                  {unlocked ? <Award className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="font-bold font-athletic text-lg text-slate-900 dark:text-white tabular-nums">{m}K</p>
                  <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{unlocked ? t.run.unlocked : t.run.locked}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
