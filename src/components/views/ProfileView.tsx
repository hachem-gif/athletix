import React, { useRef, useState } from 'react';
import {
  Download,
  Globe,
  LogOut,
  Moon,
  RotateCcw,
  Save,
  Shield,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import {
  AthletixState,
  ExperienceLevel,
  FitnessGoal,
  Gender,
  Language,
  ProfileVisibility,
  UserProfile,
  UserSettings,
} from '../../types';
import { Translations } from '../../i18n/translations';
import { formatDuration, formatPace, formatShortDate } from '../../utils/calculations';
import { PWAInstallButton } from '../ui/PWAInstallButton';

interface ProfileViewProps {
  state: AthletixState;
  t: Translations;
  onUpdateProfile: (updates: Partial<UserProfile>) => void;
  onUpdateSettings: (updates: Partial<UserSettings>) => void;
  onSetLanguage: (lang: Language) => void;
  onCreateAccount: (name: string, email: string, password: string) => { ok: boolean; error?: string };
  onSignIn: (email: string, password: string) => boolean;
  onSignOut: () => void;
  onExportData: () => void;
  onImportData: (jsonText: string) => boolean;
  onResetData: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  t,
  onUpdateProfile,
  onUpdateSettings,
  onSetLanguage,
  onCreateAccount,
  onSignIn,
  onSignOut,
  onExportData,
  onImportData,
  onResetData,
}) => {
  const lang = state.language;
  const [subTab, setSubTab] = useState<'profile' | 'settings'>('profile');

  const [name, setName] = useState(state.profile.name);
  const [bio, setBio] = useState(state.profile.bio || '');
  const [age, setAge] = useState(String(state.profile.age));
  const [heightCm, setHeightCm] = useState(String(state.profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(state.profile.weightKg));
  const [targetWeightKg, setTargetWeightKg] = useState(String(state.profile.targetWeightKg));
  const [gender, setGender] = useState<Gender>(state.profile.gender);
  const [goal, setGoal] = useState<FitnessGoal>(state.profile.goal);
  const [experience, setExperience] = useState<ExperienceLevel>(state.profile.experience);
  const [stepGoal, setStepGoal] = useState(String(state.profile.dailyStepGoal));
  const [waterGoal, setWaterGoal] = useState(String(state.profile.dailyWaterGoalMl));
  const [savedNotice, setSavedNotice] = useState('');
  const [importNotice, setImportNotice] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [authMode, setAuthMode] = useState<'signup' | 'signin'>('signup');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authStatus, setAuthStatus] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || state.profile.name,
      bio: bio.trim(),
      age: Math.max(12, Math.min(100, Number(age) || 25)),
      heightCm: Math.max(110, Math.min(240, Number(heightCm) || 175)),
      weightKg: Math.max(30, Math.min(250, Number(weightKg) || 75)),
      targetWeightKg: Math.max(30, Math.min(250, Number(targetWeightKg) || 72)),
      gender,
      goal,
      experience,
      dailyStepGoal: Math.max(1000, Math.min(50000, Number(stepGoal) || 10000)),
      dailyWaterGoalMl: Math.max(1000, Math.min(8000, Number(waterGoal) || 3000)),
    });
    setSavedNotice(t.profile.savedMessage);
    window.setTimeout(() => setSavedNotice(''), 3000);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (authMode === 'signup') {
      const res = onCreateAccount(authName, authEmail, authPassword);
      if (res.ok) {
        setAuthStatus(t.profile.accountCreated);
        setName(authName.trim());
        setAuthPassword('');
      } else {
        setAuthStatus(t.profile.invalidCredentials);
      }
    } else {
      const ok = onSignIn(authEmail, authPassword);
      setAuthStatus(ok ? t.profile.savedMessage : t.profile.invalidCredentials);
      if (ok) setAuthPassword('');
    }
    window.setTimeout(() => setAuthStatus(''), 3500);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportData(String(reader.result || ''));
      setImportNotice(ok ? t.profile.importSuccess : t.profile.importError);
      window.setTimeout(() => setImportNotice(''), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const inputCls = 'w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white';

  return (
    <div className="space-y-6 animate-view-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{t.profile.title}</h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.profile.subtitle}</p>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('profile')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold cursor-pointer ${subTab === 'profile' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-600 dark:text-[#8E98A4]'}`}
          >
            {t.profile.personalInfo}
          </button>
          <button
            type="button"
            onClick={() => setSubTab('settings')}
            className={`min-h-[38px] px-4 rounded-lg text-xs font-bold cursor-pointer ${subTab === 'settings' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-600 dark:text-[#8E98A4]'}`}
          >
            {t.profile.settingsTab}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-[#8E98A4] theme-card rounded-xl px-4 py-2.5">
        {t.common.localStorageNotice}
      </p>

      {subTab === 'profile' ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={handleSaveProfile} className="lg:col-span-2 theme-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <User className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
                  {t.profile.personalInfo}
                </h2>
                {savedNotice && <span className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{savedNotice}</span>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.name}</span>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} required />
                </label>
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.bio}</span>
                  <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} className={`${inputCls} py-2.5 resize-none`} />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.age}</span>
                  <input type="number" min="12" max="100" value={age} onChange={(e) => setAge(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.gender}</span>
                  <select value={gender} onChange={(e) => setGender(e.target.value as Gender)} className={inputCls}>
                    <option value="male">{t.profile.male}</option>
                    <option value="female">{t.profile.female}</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.height}</span>
                  <input type="number" min="110" max="240" value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.weight}</span>
                  <input type="number" step="0.1" min="30" max="250" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.targetWeight}</span>
                  <input type="number" step="0.1" min="30" max="250" value={targetWeightKg} onChange={(e) => setTargetWeightKg(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.goal}</span>
                  <select value={goal} onChange={(e) => setGoal(e.target.value as FitnessGoal)} className={inputCls}>
                    <option value="run_10k">{t.profile.goals.run_10k}</option>
                    <option value="muscle_gain">{t.profile.goals.muscle_gain}</option>
                    <option value="fat_loss">{t.profile.goals.fat_loss}</option>
                    <option value="endurance">{t.profile.goals.endurance}</option>
                    <option value="general">{t.profile.goals.general}</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.experience}</span>
                  <select value={experience} onChange={(e) => setExperience(e.target.value as ExperienceLevel)} className={inputCls}>
                    <option value="beginner">{t.profile.experiences.beginner}</option>
                    <option value="intermediate">{t.profile.experiences.intermediate}</option>
                    <option value="advanced">{t.profile.experiences.advanced}</option>
                  </select>
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.stepGoal}</span>
                  <input type="number" min="1000" max="50000" step="500" value={stepGoal} onChange={(e) => setStepGoal(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs text-slate-600 dark:text-white/80">{t.profile.waterGoal}</span>
                  <input type="number" min="1000" max="8000" step="250" value={waterGoal} onChange={(e) => setWaterGoal(e.target.value)} className={`${inputCls} tabular-nums`} required />
                </label>
              </div>

              <button type="submit" className="min-h-[46px] px-6 rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm inline-flex items-center gap-2 cursor-pointer">
                <Save className="w-4 h-4" />
                {t.common.save}
              </button>
            </form>

            <div className="space-y-4">
              <div className="theme-card rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t.profile.accountSection}</h2>
                {state.currentUserId && (
                  <div className="rounded-xl bg-[#A3FF12]/10 border border-[#A3FF12]/35 p-3.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-[#4D7C0F] dark:text-[#A3FF12]">{t.profile.signedInAs}</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{state.profile.email}</p>
                    </div>
                    <button type="button" onClick={onSignOut} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer" aria-label={t.profile.signOut}>
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/8 dark:border-white/8">
                  <button type="button" onClick={() => setAuthMode('signup')} className={`min-h-[34px] rounded-lg text-xs font-bold cursor-pointer ${authMode === 'signup' ? 'bg-white dark:bg-white/12 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[#8E98A4]'}`}>{t.profile.createAccount}</button>
                  <button type="button" onClick={() => setAuthMode('signin')} className={`min-h-[34px] rounded-lg text-xs font-bold cursor-pointer ${authMode === 'signin' ? 'bg-white dark:bg-white/12 text-slate-900 dark:text-white' : 'text-slate-500 dark:text-[#8E98A4]'}`}>{t.profile.signIn}</button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3">
                  {authMode === 'signup' && <input type="text" value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder={t.profile.name} className={inputCls} required />}
                  <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder={t.profile.email} className={inputCls} required />
                  <input type="password" minLength={4} value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder={t.profile.password} className={inputCls} required />
                  {authStatus && <p className="text-xs font-semibold text-[#4D7C0F] dark:text-[#A3FF12]">{authStatus}</p>}
                  <button type="submit" className="w-full min-h-[42px] rounded-xl bg-slate-900 dark:bg-white/10 text-white text-sm font-bold cursor-pointer">
                    {authMode === 'signup' ? t.profile.createAccount : t.profile.signIn}
                  </button>
                </form>
              </div>
            </div>
          </div>

          <section className="theme-card rounded-2xl p-5 space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.profile.historyTitle}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{t.gym.title}</h3>
                <div className="divide-y divide-black/6 dark:divide-white/6">
                  {state.completedWorkouts.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] py-3">{t.common.noData}</p>
                  ) : (
                    state.completedWorkouts.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-2.5 flex items-center justify-between text-xs tabular-nums">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{w.title}</p>
                          <p className="text-slate-500 dark:text-[#8E98A4]">{formatShortDate(w.date, lang)}</p>
                        </div>
                        <span className="text-slate-700 dark:text-white/80">{w.durationMin} {t.common.min} · {w.calories} {t.common.kcal}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-bold text-sky-500">{t.run.runHistory}</h3>
                <div className="divide-y divide-black/6 dark:divide-white/6">
                  {state.runs.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] py-3">{t.common.noData}</p>
                  ) : (
                    state.runs.slice(0, 6).map((r) => (
                      <div key={r.id} className="py-2.5 flex items-center justify-between text-xs tabular-nums">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-white">{r.title || t.run.workoutTypes[r.type]}</p>
                          <p className="text-slate-500 dark:text-[#8E98A4]">{formatShortDate(r.date, lang)}</p>
                        </div>
                        <span className="text-slate-700 dark:text-white/80">{r.distanceKm.toFixed(1)} {t.common.km} · {formatDuration(r.durationSec)} · {formatPace(r.avgPaceSecPerKm)}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="theme-card rounded-2xl p-6 space-y-5">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
              {t.profile.privacyTitle}
            </h2>

            {/* Theme toggle */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-black/8 dark:border-white/8">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                {state.settings.theme === 'dark' ? t.common.darkMode : t.common.lightMode}
              </span>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/8 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${state.settings.theme === 'light' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-500 dark:text-[#8E98A4]'}`}
                >
                  <Sun className="w-3.5 h-3.5" /> {t.common.lightMode}
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${state.settings.theme === 'dark' ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-500 dark:text-[#8E98A4]'}`}
                >
                  <Moon className="w-3.5 h-3.5" /> {t.common.darkMode}
                </button>
              </div>
            </div>

            {/* Language */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-black/8 dark:border-white/8">
              <span className="text-sm font-semibold text-slate-900 dark:text-white inline-flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
                {t.profile.language}
              </span>
              <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/8 dark:border-white/10">
                {([{ code: 'ar', label: 'العربية' }, { code: 'en', label: 'EN' }, { code: 'fr', label: 'FR' }] as { code: Language; label: string }[]).map((l) => (
                  <button key={l.code} type="button" onClick={() => onSetLanguage(l.code)} className={`min-h-[34px] px-3 rounded-lg text-xs font-bold cursor-pointer ${lang === l.code ? 'bg-[#A3FF12] text-[#07080A]' : 'text-slate-500 dark:text-[#8E98A4]'}`}>
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visibility */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-black/8 dark:border-white/8">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">{t.profile.visibility}</span>
              <select
                value={state.settings.profileVisibility}
                onChange={(e) => onUpdateSettings({ profileVisibility: e.target.value as ProfileVisibility })}
                className="min-h-[38px] rounded-lg bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="public">{t.profile.public}</option>
                <option value="friends">{t.profile.friends}</option>
                <option value="private">{t.profile.private}</option>
              </select>
            </div>

            {/* Toggle controls */}
            {(
              [
                { key: 'voiceCoachEnabled', label: t.profile.voiceCoach },
                { key: 'autoPauseGps', label: t.profile.autoPause },
                { key: 'shareRoutesPublicly', label: t.profile.shareRoutes },
                { key: 'hideStartEndLocation', label: t.profile.hideStartEnd },
              ] as const
            ).map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-4 py-1.5 cursor-pointer">
                <span className="text-sm text-slate-800 dark:text-white/90">{item.label}</span>
                <input
                  type="checkbox"
                  checked={state.settings[item.key]}
                  onChange={(e) => onUpdateSettings({ [item.key]: e.target.checked })}
                  className="w-5 h-5 accent-[#A3FF12] cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Backup & PWA Install */}
          <div className="theme-card rounded-2xl p-6 space-y-4 h-fit">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.profile.exportData.split(' ')[0]} & PWA</h2>
            <PWAInstallButton lang={lang} />
            <button
              type="button"
              onClick={onExportData}
              className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {t.profile.exportData}
            </button>
            <input ref={fileInputRef} type="file" accept="application/json" onChange={handleFileImport} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              {t.profile.importData}
            </button>
            {importNotice && <p className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12]">{importNotice}</p>}
            <button
              type="button"
              onClick={onResetData}
              className="w-full min-h-[44px] rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {t.profile.resetData}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
