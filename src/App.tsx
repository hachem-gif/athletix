import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  Dumbbell,
  Flame,
  Footprints,
  Home,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import { NavTab, WorkoutProgram } from './types';
import { TRANSLATIONS } from './i18n/translations';
import { BUILTIN_PROGRAMS, EXERCISES, FOOD_DATABASE } from './data/seedData';
import { useAthletixStore } from './hooks/useAthletixStore';
import { HomeView } from './components/views/HomeView';
import { CoachAIView } from './components/views/CoachAIView';
import { RunView } from './components/views/RunView';
import { GymView } from './components/views/GymView';
import { NutritionView } from './components/views/NutritionView';
import { CommunityView } from './components/views/CommunityView';
import { ProgressView } from './components/views/ProgressView';
import { ProfileView } from './components/views/ProfileView';
import { OfflineIndicator } from './components/ui/OfflineIndicator';
import { PWAInstallBanner, PWAInstallButton } from './components/ui/PWAInstallButton';

const ROUTE_PATHS: Record<NavTab, string> = {
  home: '/',
  ai: '/ai',
  run: '/run',
  gym: '/gym',
  nutrition: '/nutrition',
  community: '/community',
  progress: '/progress',
  profile: '/profile',
};

function parseRouteFromLocation(): { tab: NavTab; runSub: 'coach' | 'tracker' | 'routes' } {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  const view = params.get('view');
  const runSub: 'coach' | 'tracker' | 'routes' =
    view === 'tracker' || view === 'routes' || view === 'coach' ? view : 'coach';

  const matched = (Object.entries(ROUTE_PATHS) as [NavTab, string][]).find(
    ([, route]) => route === path
  );
  return { tab: matched ? matched[0] : 'home', runSub };
}

export default function App() {
  const store = useAthletixStore();
  const { state, show10KCelebration, dismissCelebration } = store;
  const t = TRANSLATIONS[state.language];
  const isRtl = state.language === 'ar';
  const lang = state.language;

  const initialRoute = useMemo(() => parseRouteFromLocation(), []);
  const [activeTab, setActiveTab] = useState<NavTab>(initialRoute.tab);
  const [runSubTab, setRunSubTab] = useState<'coach' | 'tracker' | 'routes'>(initialRoute.runSub);
  const [pendingProgram, setPendingProgram] = useState<WorkoutProgram | null>(null);

  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [installBannerDismissed, setInstallBannerDismissed] = useState(() => {
    try {
      return localStorage.getItem('athletix_install_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = parseRouteFromLocation();
      setActiveTab(next.tab);
      setRunSubTab(next.runSub);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const handleNavigate = (tab: NavTab, targetRunSub?: 'coach' | 'tracker' | 'routes') => {
    setActiveTab(tab);
    if (tab === 'run' && targetRunSub) {
      setRunSubTab(targetRunSub);
    }
    const nextUrl =
      tab === 'run' && targetRunSub && targetRunSub !== 'coach'
        ? `${ROUTE_PATHS[tab]}?view=${targetRunSub}`
        : ROUTE_PATHS[tab];
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.pushState({}, '', nextUrl);
    }
    setShowSearch(false);
    setShowNotifications(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartQuickProgram = (program: WorkoutProgram) => {
    setPendingProgram(program);
    handleNavigate('gym');
  };

  const handleDismissInstallBanner = () => {
    setInstallBannerDismissed(true);
    try {
      localStorage.setItem('athletix_install_banner_dismissed', '1');
    } catch {
      // Ignore storage quota errors
    }
  };

  const navItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'ai', label: t.nav.ai, icon: Sparkles },
    { id: 'run', label: t.nav.run, icon: Footprints },
    { id: 'gym', label: t.nav.gym, icon: Dumbbell },
    { id: 'nutrition', label: t.nav.nutrition, icon: Utensils },
    { id: 'community', label: t.nav.community, icon: Users },
    { id: 'progress', label: t.nav.progress, icon: BarChart3 },
  ];

  // Compact 5-item bottom bar for mobile; AI/Notifications/Search/Theme/Profile sit cleanly in top header
  const mobileNavItems: { id: NavTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'run', label: t.nav.run, icon: Footprints },
    { id: 'gym', label: t.nav.gym, icon: Dumbbell },
    { id: 'community', label: t.nav.community, icon: Users },
    { id: 'nutrition', label: t.nav.nutrition, icon: Utensils },
  ];

  const cycleLanguage = () => {
    const order: ('ar' | 'en' | 'fr')[] = ['ar', 'en', 'fr'];
    const idx = order.indexOf(state.language);
    store.setLanguage(order[(idx + 1) % order.length]);
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { workouts: [], exercises: [], foods: [], athletes: [], groups: [] };
    return {
      workouts: [...state.customWorkouts, ...BUILTIN_PROGRAMS].filter((p) =>
        p.title[lang].toLowerCase().includes(q)
      ).slice(0, 4),
      exercises: EXERCISES.filter((e) =>
        e.name.ar.toLowerCase().includes(q) || e.name.en.toLowerCase().includes(q) || e.name.fr.toLowerCase().includes(q)
      ).slice(0, 4),
      foods: [...state.customFoods, ...FOOD_DATABASE].filter((f) =>
        f.name.ar.toLowerCase().includes(q) || f.name.en.toLowerCase().includes(q) || f.name.fr.toLowerCase().includes(q)
      ).slice(0, 4),
      athletes: state.athletes.filter((a) => a.name.toLowerCase().includes(q) || a.city.toLowerCase().includes(q)).slice(0, 3),
      groups: state.groups.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [searchQuery, state.customWorkouts, state.customFoods, state.athletes, state.groups, lang]);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-dvh bg-[var(--app-bg)] text-[var(--app-ink)] flex transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-e border-black/8 dark:border-white/8 bg-white dark:bg-[#0A0C0F] sticky top-0 h-dvh p-5 justify-between">
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 text-start cursor-pointer whitespace-nowrap"
          >
            <div className="w-9 h-9 rounded-xl bg-[#A3FF12] flex items-center justify-center text-[#07080A]">
              <Activity className="w-5 h-5 stroke-[2.5]" />
            </div>
            <span className="font-athletic text-2xl font-extrabold tracking-wider text-slate-900 dark:text-white">
              {t.brand}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowSearch(true)}
            className="w-full min-h-[38px] px-3 rounded-xl border border-black/10 dark:border-white/10 bg-slate-100 dark:bg-[#14181E] text-xs text-slate-500 dark:text-[#8E98A4] flex items-center gap-2 hover:border-[#A3FF12] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{t.common.search}</span>
          </button>

          <nav className="space-y-1" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full min-h-[42px] px-3.5 rounded-xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#A3FF12] text-[#07080A]'
                      : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-black/8 dark:border-white/8">
          <PWAInstallButton lang={lang} />

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={store.toggleTheme}
              aria-label="Toggle theme"
              className="min-h-[36px] rounded-lg border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {state.settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              aria-label={t.common.notifications}
              className="relative min-h-[36px] rounded-lg border border-black/10 dark:border-white/10 flex items-center justify-center text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 w-4 h-4 rounded-full bg-[#A3FF12] text-[#07080A] text-[10px] font-black flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={cycleLanguage}
              className="min-h-[36px] rounded-lg border border-black/10 dark:border-white/10 text-xs font-bold text-slate-700 dark:text-white/80 cursor-pointer"
            >
              {state.language.toUpperCase()}
            </button>
          </div>

          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className={`w-full min-h-[46px] px-3 rounded-xl flex items-center gap-3 text-start transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-slate-200 dark:bg-white/12 text-slate-900 dark:text-white'
                : 'text-slate-600 dark:text-[#8E98A4] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <div className="w-8 h-8 rounded-full bg-[#A3FF12]/20 text-[#4D7C0F] dark:text-[#A3FF12] flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{state.profile.name}</p>
              <p className="text-[11px] text-slate-500 dark:text-[#8E98A4] truncate">{t.nav.profile}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mandatory Google Maps Demo Key Quota Banner */}
        {mapsQuotaExceeded && (
          <div className="sticky top-0 z-50 bg-amber-500 text-[#07080A] px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="truncate">
                Google Maps API quota exceeded. Check your quota details at{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noreferrer"
                  className="underline font-bold"
                >
                  Google Maps Platform Docs
                </a>
                .
              </span>
            </div>
            <button type="button" onClick={() => setMapsQuotaExceeded(false)} className="p-1 cursor-pointer shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Compact Mobile Top Header */}
        <header className="lg:hidden sticky top-0 z-30 h-14 px-3 bg-white/95 dark:bg-[#07080A]/90 backdrop-blur-md border-b border-black/8 dark:border-white/8 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-[#A3FF12] flex items-center justify-center text-[#07080A]">
              <Flame className="w-4 h-4 fill-current" />
            </span>
            <span className="font-athletic text-lg font-extrabold tracking-wider text-slate-900 dark:text-white">
              {t.brand}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleNavigate('ai')}
              aria-label={t.nav.ai}
              className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center cursor-pointer ${activeTab === 'ai' ? 'bg-[#A3FF12] text-[#07080A]' : 'bg-slate-100 dark:bg-white/10 text-[#4D7C0F] dark:text-[#A3FF12]'}`}
            >
              <Sparkles className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              aria-label={t.common.search}
              className="min-h-[36px] min-w-[36px] rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-white cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              aria-label={t.common.notifications}
              className="relative min-h-[36px] min-w-[36px] rounded-lg bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-white cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && <span className="absolute -top-0.5 -end-0.5 w-2.5 h-2.5 rounded-full bg-[#A3FF12]" />}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('progress')}
              aria-label={t.nav.progress}
              className={`min-h-[36px] min-w-[36px] rounded-lg flex items-center justify-center cursor-pointer ${activeTab === 'progress' ? 'bg-[#A3FF12] text-[#07080A]' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white'}`}
            >
              <BarChart3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('profile')}
              aria-label={t.nav.profile}
              className={`min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer ${activeTab === 'profile' ? 'bg-[#A3FF12] text-[#07080A]' : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-white'}`}
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8">
          <PWAInstallBanner
            lang={lang}
            dismissed={installBannerDismissed}
            onDismiss={handleDismissInstallBanner}
          />
          {activeTab === 'home' && (
            <HomeView
              state={state}
              t={t}
              onNavigate={handleNavigate}
              onAddSteps={store.addSteps}
              onCycleQuote={store.cycleQuote}
              onStartProgram={handleStartQuickProgram}
              onClaimMission={store.claimDailyMission}
            />
          )}
          {activeTab === 'ai' && (
            <CoachAIView
              state={state}
              t={t}
              onAppendMessage={store.appendAIMessage}
              onClearMessages={store.clearAIMessages}
              onSetAnalysis={store.setAIAnalysis}
              onSaveWorkout={store.addCustomWorkout}
            />
          )}
          {activeTab === 'run' && (
            <RunView
              state={state}
              t={t}
              initialSubTab={runSubTab}
              onAddRun={store.addRunSession}
              onDeleteRun={store.deleteRunSession}
              onDeleteRoute={store.deleteSavedRoute}
              onRegeneratePlan={store.regenerateCoachPlan}
              onCompleteCoachWorkout={store.completeCoachWorkout}
              onToggleVoiceCoach={() => store.updateSettings({ voiceCoachEnabled: !state.settings.voiceCoachEnabled })}
              onShareRoutePost={store.sharePost}
            />
          )}
          {activeTab === 'gym' && (
            <GymView
              state={state}
              t={t}
              externalActiveProgram={pendingProgram}
              onClearExternalProgram={() => setPendingProgram(null)}
              onAddCustomWorkout={store.addCustomWorkout}
              onDeleteCustomWorkout={store.deleteCustomWorkout}
              onToggleFavoriteWorkout={store.toggleFavoriteWorkout}
              onSetScheduleDay={store.setScheduleDay}
              onLogCompletedWorkout={store.logCompletedWorkout}
            />
          )}
          {activeTab === 'nutrition' && (
            <NutritionView
              state={state}
              t={t}
              onSetNutritionMode={store.setNutritionMode}
              onAddMeal={store.addLoggedMeal}
              onRemoveMeal={store.removeLoggedMeal}
              onAddCustomFood={store.addCustomFood}
              onAdjustWater={store.adjustWater}
            />
          )}
          {activeTab === 'community' && (
            <CommunityView
              state={state}
              t={t}
              onToggleFollow={store.toggleFollowAthlete}
              onSharePost={store.sharePost}
              onToggleLike={store.toggleLikePost}
              onAddComment={store.addCommentToPost}
              onToggleJoinGroup={store.toggleJoinGroup}
              onCreateGroup={store.createRunningGroup}
              onToggleJoinChallenge={store.toggleJoinChallenge}
            />
          )}
          {activeTab === 'progress' && (
            <ProgressView state={state} t={t} onLogWeight={store.logWeight} />
          )}
          {activeTab === 'profile' && (
            <ProfileView
              state={state}
              t={t}
              onUpdateProfile={store.updateProfile}
              onUpdateSettings={store.updateSettings}
              onSetLanguage={store.setLanguage}
              onCreateAccount={store.createAccount}
              onSignIn={store.signInAccount}
              onSignOut={store.signOutAccount}
              onExportData={store.exportDataJson}
              onImportData={store.importDataJson}
              onResetData={store.resetAllData}
            />
          )}
        </main>
      </div>

      {/* Fixed Mobile Bottom Nav */}
      <nav aria-label="Mobile bottom navigation" className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A0C0F]/95 backdrop-blur-md border-t border-black/10 dark:border-white/10 pb-safe">
        <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`min-h-[48px] flex flex-col items-center justify-center gap-1 cursor-pointer ${
                  isActive ? 'text-[#4D7C0F] dark:text-[#A3FF12]' : 'text-slate-500 dark:text-[#8E98A4]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.9} />
                <span className="text-[10px] font-semibold leading-none whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 pt-16">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-5 space-y-4 animate-pop-in">
            <div className="flex items-center gap-2 border-b border-black/10 dark:border-white/10 pb-3">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.common.search}
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white outline-none"
              />
              <button type="button" onClick={() => setShowSearch(false)} className="p-1 cursor-pointer"><X className="w-4 h-4 text-slate-500" /></button>
            </div>
            <div className="max-h-80 overflow-y-auto space-y-3 text-xs">
              {searchResults.workouts.length > 0 && (
                <div>
                  <p className="font-bold text-[#4D7C0F] dark:text-[#A3FF12] mb-1.5">{t.gym.programs}</p>
                  {searchResults.workouts.map((w) => (
                    <button key={w.id} type="button" onClick={() => handleStartQuickProgram(w)} className="w-full text-start px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-900 dark:text-white font-medium cursor-pointer">
                      {w.title[lang]}
                    </button>
                  ))}
                </div>
              )}
              {searchResults.exercises.length > 0 && (
                <div>
                  <p className="font-bold text-sky-500 mb-1.5">{t.gym.exercises}</p>
                  {searchResults.exercises.map((e) => (
                    <button key={e.id} type="button" onClick={() => handleNavigate('gym')} className="w-full text-start px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-900 dark:text-white font-medium cursor-pointer">
                      {e.name[lang]}
                    </button>
                  ))}
                </div>
              )}
              {searchResults.foods.length > 0 && (
                <div>
                  <p className="font-bold text-amber-500 mb-1.5">{t.nutrition.foodDatabase}</p>
                  {searchResults.foods.map((f) => (
                    <button key={f.id} type="button" onClick={() => handleNavigate('nutrition')} className="w-full text-start px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-900 dark:text-white font-medium cursor-pointer">
                      {f.name[lang]} · {f.calories} kcal
                    </button>
                  ))}
                </div>
              )}
              {(searchResults.athletes.length > 0 || searchResults.groups.length > 0) && (
                <div>
                  <p className="font-bold text-purple-500 mb-1.5">{t.nav.community}</p>
                  {searchResults.athletes.map((a) => (
                    <button key={a.id} type="button" onClick={() => handleNavigate('community')} className="w-full text-start px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-900 dark:text-white font-medium cursor-pointer">
                      {a.name} · {a.city}
                    </button>
                  ))}
                  {searchResults.groups.map((g) => (
                    <button key={g.id} type="button" onClick={() => handleNavigate('community')} className="w-full text-start px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/5 text-slate-900 dark:text-white font-medium cursor-pointer">
                      {g.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {showNotifications && (
        <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-sm bg-white dark:bg-[#0E1115] border-s border-black/10 dark:border-white/10 h-full p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{t.common.notifications}</h2>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button type="button" onClick={store.markAllNotificationsRead} className="text-xs font-bold text-[#4D7C0F] dark:text-[#A3FF12] cursor-pointer">
                    {t.common.markAllRead}
                  </button>
                )}
                <button type="button" onClick={() => setShowNotifications(false)} className="p-1 cursor-pointer">
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto space-y-2.5">
              {state.notifications.map((n) => (
                <div key={n.id} className={`rounded-2xl p-3.5 border ${n.read ? 'border-black/8 dark:border-white/8 opacity-75' : 'bg-[#A3FF12]/10 border-[#A3FF12]/40'}`}>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                  <p className="text-xs text-slate-600 dark:text-white/80 mt-1 leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 10K Celebration Modal */}
      {show10KCelebration && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#11180E] border border-[#A3FF12]/50 p-8 text-center space-y-5 animate-pop-in relative">
            <button type="button" onClick={dismissCelebration} className="absolute top-4 end-4 p-2 text-slate-500 dark:text-white/60 cursor-pointer" aria-label={t.common.close}>
              <X className="w-5 h-5" />
            </button>
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#A3FF12] text-[#07080A] flex items-center justify-center">
              <Award className="w-9 h-9" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t.run.celebrateTitle}</h2>
            <p className="text-sm text-slate-600 dark:text-white/80 leading-relaxed">{t.run.celebrateBody}</p>
            <button type="button" onClick={dismissCelebration} className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">
              {t.common.close}
            </button>
          </div>
        </div>
      )}

      <OfflineIndicator lang={lang} />
    </div>
  );
}
