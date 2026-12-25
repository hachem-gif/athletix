import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  Droplets,
  Minus,
  Plus,
  ScanBarcode,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { AthletixState, FoodItem, LoggedMeal, MealSlot, NutritionPlanMode } from '../../types';
import { Translations } from '../../i18n/translations';
import { ASSETS } from '../../constants/assets';
import { FOOD_DATABASE } from '../../data/seedData';
import { calculateNutritionTargets, getTodayISO } from '../../utils/calculations';
import { RingProgress } from '../ui/RingProgress';
import { SafeImage } from '../ui/SafeImage';

interface NutritionViewProps {
  state: AthletixState;
  t: Translations;
  onSetNutritionMode: (mode: NutritionPlanMode) => void;
  onAddMeal: (meal: Omit<LoggedMeal, 'id'>) => void;
  onRemoveMeal: (id: string) => void;
  onAddCustomFood: (food: FoodItem) => void;
  onAdjustWater: (deltaMl: number) => void;
}

type BarcodeDetectorLike = {
  detect: (source: HTMLVideoElement) => Promise<{ rawValue?: string }[]>;
};

export const NutritionView: React.FC<NutritionViewProps> = ({
  state,
  t,
  onSetNutritionMode,
  onAddMeal,
  onRemoveMeal,
  onAddCustomFood,
  onAdjustWater,
}) => {
  const lang = state.language;
  const isDark = state.settings.theme === 'dark';
  const today = getTodayISO();
  const [activityMult, setActivityMult] = useState(1.55);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlotModal, setActiveSlotModal] = useState<MealSlot | null>(null);
  const [servingsMap, setServingsMap] = useState<Record<string, number>>({});

  // Custom Food Modal
  const [showCustomFood, setShowCustomFood] = useState(false);
  const [cfName, setCfName] = useState('');
  const [cfServing, setCfServing] = useState('100g');
  const [cfCal, setCfCal] = useState('200');
  const [cfProt, setCfProt] = useState('20');
  const [cfCarb, setCfCarb] = useState('15');
  const [cfFat, setCfFat] = useState('6');

  // Barcode Scanner Modal
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [barcodeError, setBarcodeError] = useState('');
  const [barcodeMatch, setBarcodeMatch] = useState<FoodItem | null>(null);
  const [barcodeSlot, setBarcodeSlot] = useState<MealSlot>('snack');
  const [scanningActive, setScanningActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((tr) => tr.stop());
      streamRef.current = null;
    }
    setScanningActive(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const allFoods = useMemo(() => [...state.customFoods, ...FOOD_DATABASE], [state.customFoods]);

  const lookupBarcode = (code: string) => {
    const clean = code.trim();
    if (!clean) return;
    const found = allFoods.find((f) => f.barcode === clean);
    if (found) {
      setBarcodeMatch(found);
      setBarcodeError('');
    } else {
      setBarcodeMatch(null);
      setBarcodeError(t.nutrition.barcodeNotFound);
    }
  };

  const startBarcodeCamera = async () => {
    setBarcodeError('');
    const BD = (window as unknown as { BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike }).BarcodeDetector;
    if (!navigator.mediaDevices?.getUserMedia || !BD) {
      setBarcodeError(t.nutrition.barcodeUnsupported);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanningActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      const detector = new BD({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'] });
      const tick = async () => {
        if (!videoRef.current || !streamRef.current) return;
        try {
          const results = await detector.detect(videoRef.current);
          if (results.length > 0 && results[0].rawValue) {
            const val = results[0].rawValue;
            setBarcodeInput(val);
            lookupBarcode(val);
            stopCamera();
            return;
          }
        } catch {
          // Ignore single-frame detection errors
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setBarcodeError(t.nutrition.barcodeUnsupported);
    }
  };

  const targets = useMemo(
    () => calculateNutritionTargets(state.profile, activityMult, state.profile.nutritionMode),
    [state.profile, activityMult]
  );

  const todayMeals = useMemo(() => state.loggedMeals.filter((m) => m.date === today), [state.loggedMeals, today]);

  const consumed = useMemo(
    () =>
      todayMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + m.calories,
          protein: acc.protein + m.protein,
          carbs: acc.carbs + m.carbs,
          fat: acc.fat + m.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      ),
    [todayMeals]
  );

  const calPct = Math.min(100, Math.round((consumed.calories / Math.max(1, targets.calories)) * 100));
  const remaining = Math.max(0, targets.calories - consumed.calories);
  const waterMl = state.waterByDate[today] ?? 0;
  const waterGoal = state.profile.dailyWaterGoalMl || 3000;
  const waterPct = Math.min(100, Math.round((waterMl / Math.max(500, waterGoal)) * 100));

  const filteredFoods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allFoods;
    return allFoods.filter(
      (f) =>
        f.name.ar.toLowerCase().includes(q) ||
        f.name.en.toLowerCase().includes(q) ||
        f.name.fr.toLowerCase().includes(q) ||
        (f.barcode && f.barcode.includes(q))
    );
  }, [allFoods, searchQuery]);

  const handleQuickAddFood = (food: FoodItem, slot: MealSlot) => {
    const servings = Math.max(0.5, servingsMap[food.id] ?? 1);
    onAddMeal({
      date: today,
      slot,
      foodId: food.id,
      name: food.name[lang],
      servings,
      calories: Math.round(food.calories * servings),
      protein: Math.round(food.protein * servings),
      carbs: Math.round(food.carbs * servings),
      fat: Math.round(food.fat * servings),
    });
    setActiveSlotModal(null);
  };

  const handleSaveCustomFood = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cfName.trim()) return;
    onAddCustomFood({
      id: `cf-${Date.now()}`,
      name: { ar: cfName.trim(), en: cfName.trim(), fr: cfName.trim() },
      servingLabel: { ar: cfServing, en: cfServing, fr: cfServing },
      calories: Math.max(0, Number(cfCal) || 0),
      protein: Math.max(0, Number(cfProt) || 0),
      carbs: Math.max(0, Number(cfCarb) || 0),
      fat: Math.max(0, Number(cfFat) || 0),
      category: 'meal',
      isCustom: true,
    });
    setShowCustomFood(false);
    setCfName('');
  };

  const slots: MealSlot[] = ['breakfast', 'lunch', 'dinner', 'snack'];
  const modes: NutritionPlanMode[] = ['cut', 'maintain', 'bulk'];
  const trackColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(11,14,18,0.10)';

  return (
    <div className="space-y-6 animate-view-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{t.nutrition.title}</h1>
          <p className="text-sm text-slate-600 dark:text-[#8E98A4] mt-1">{t.nutrition.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setBarcodeError('');
              setBarcodeMatch(null);
              setShowBarcodeModal(true);
            }}
            className="min-h-[40px] px-3.5 rounded-xl border border-black/10 dark:border-white/15 bg-white dark:bg-[#0F1215] text-slate-900 dark:text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ScanBarcode className="w-4 h-4 text-[#4D7C0F] dark:text-[#A3FF12]" />
            <span>{t.nutrition.scanBarcode}</span>
          </button>
          <div className="inline-flex items-center p-1 rounded-xl bg-white dark:bg-[#0F1215] border border-black/10 dark:border-white/10">
            {modes.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onSetNutritionMode(m)}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  state.profile.nutritionMode === m
                    ? 'bg-[#A3FF12] text-[#07080A]'
                    : 'text-slate-600 dark:text-[#8E98A4] hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {t.nutrition.planModes[m]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 theme-card rounded-2xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <RingProgress percent={calPct} size={112} strokeWidth={9} trackColor={trackColor}>
                <span className="text-2xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white leading-none">
                  {consumed.calories}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-[#8E98A4] mt-0.5">{t.common.kcal}</span>
              </RingProgress>
              <div className="space-y-1">
                <p className="text-xs text-slate-500 dark:text-[#8E98A4]">{t.nutrition.dailyCalories}</p>
                <p className="text-3xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                  {targets.calories} <span className="text-sm font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.kcal}</span>
                </p>
                <p className="text-xs text-[#4D7C0F] dark:text-[#A3FF12] font-bold tabular-nums">
                  {t.nutrition.remaining}: {remaining} {t.common.kcal}
                </p>
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
              <p>{t.nutrition.bmr}: <strong className="text-slate-900 dark:text-white">{targets.bmr}</strong> {t.common.kcal}</p>
              <p>{t.nutrition.tdee}: <strong className="text-slate-900 dark:text-white">{targets.tdee}</strong> {t.common.kcal}</p>
              <select
                aria-label={t.nutrition.activityLevel}
                value={activityMult}
                onChange={(e) => setActivityMult(Number(e.target.value))}
                className="mt-1 rounded-lg bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
              >
                <option value={1.375}>Light (1–3x/wk)</option>
                <option value={1.55}>Moderate (3–5x/wk)</option>
                <option value={1.725}>High (6–7x/wk)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: t.nutrition.protein, val: consumed.protein, target: targets.proteinG, color: '#A3FF12' },
              { label: t.nutrition.carbs, val: consumed.carbs, target: targets.carbsG, color: '#38BDF8' },
              { label: t.nutrition.fat, val: consumed.fat, target: targets.fatG, color: '#F59E0B' },
            ].map((macro) => {
              const pct = Math.min(100, Math.round((macro.val / Math.max(1, macro.target)) * 100));
              return (
                <div key={macro.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="font-bold text-slate-900 dark:text-white">{macro.label}</span>
                    <span className="text-slate-500 dark:text-[#8E98A4]">{macro.val} / {macro.target}g</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-white/8 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, backgroundColor: macro.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="theme-card rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Droplets className="w-4 h-4 text-sky-500" />
              {t.nutrition.waterTracker}
            </h2>
            <span className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">{waterPct}%</span>
          </div>

          <div className="flex items-center gap-4">
            <RingProgress percent={waterPct} size={82} strokeWidth={7} color="#38BDF8" trackColor={trackColor}>
              <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">{(waterMl / 1000).toFixed(2)}L</span>
            </RingProgress>
            <div>
              <p className="text-2xl font-extrabold font-athletic tabular-nums text-slate-900 dark:text-white">
                {waterMl} <span className="text-xs font-sans text-slate-500 dark:text-[#8E98A4]">{t.common.ml}</span>
              </p>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                {t.nutrition.waterGoal}: {waterGoal} {t.common.ml}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => onAdjustWater(-250)} className="min-h-[40px] rounded-xl bg-slate-200 dark:bg-white/6 hover:bg-slate-300 dark:hover:bg-white/10 text-slate-900 dark:text-white text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer tabular-nums">
              <Minus className="w-3.5 h-3.5" /> 250
            </button>
            <button type="button" onClick={() => onAdjustWater(250)} className="min-h-[40px] rounded-xl bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-bold cursor-pointer tabular-nums">
              +250 ml
            </button>
            <button type="button" onClick={() => onAdjustWater(500)} className="min-h-[40px] rounded-xl bg-sky-500 text-[#07080A] text-xs font-bold cursor-pointer tabular-nums">
              +500 ml
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {slots.map((slot) => {
            const slotMeals = todayMeals.filter((m) => m.slot === slot);
            const slotCals = slotMeals.reduce((sum, m) => sum + m.calories, 0);
            return (
              <div key={slot} className="theme-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{t.nutrition.slots[slot]}</h3>
                      <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">{slotCals} {t.common.kcal}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSlotModal(slot)}
                      className="min-h-[36px] px-3 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {t.common.add}
                    </button>
                  </div>

                  {slotMeals.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#8E98A4] py-4">{t.nutrition.emptySlot}</p>
                  ) : (
                    <div className="divide-y divide-black/6 dark:divide-white/6">
                      {slotMeals.map((m) => (
                        <div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{m.name}</p>
                            <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                              {m.calories} {t.common.kcal} · P:{m.protein}g · C:{m.carbs}g · F:{m.fat}g
                            </p>
                          </div>
                          <button type="button" onClick={() => onRemoveMeal(m.id)} className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer shrink-0" aria-label={t.common.delete}>
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="theme-card rounded-2xl overflow-hidden flex flex-col">
          <div className="relative h-56">
            <SafeImage src={ASSETS.nutritionBowl} alt={t.nutrition.foodDatabase} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </div>
          <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.nutrition.foodDatabase}</h3>
              <p className="text-xs text-slate-500 dark:text-[#8E98A4] leading-relaxed">
                {allFoods.length} items · {t.nutrition.protein}, {t.nutrition.carbs}, {t.nutrition.fat}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCustomFood(true)}
              className="w-full min-h-[44px] rounded-xl border border-black/10 dark:border-white/15 bg-slate-100 dark:bg-white/5 text-slate-900 dark:text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t.nutrition.createCustomFood}
            </button>
          </div>
        </div>
      </div>

      {/* Barcode Scanner Modal */}
      {showBarcodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ScanBarcode className="w-5 h-5 text-[#4D7C0F] dark:text-[#A3FF12]" />
                {t.nutrition.scanBarcode}
              </h3>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setShowBarcodeModal(false);
                }}
                className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {scanningActive ? (
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
                <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                <div className="absolute inset-x-8 top-1/2 h-0.5 bg-[#A3FF12] opacity-80" />
              </div>
            ) : (
              <button
                type="button"
                onClick={startBarcodeCamera}
                className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-white/10 text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                {lang === 'ar' ? 'تشغيل الكاميرا للمسح' : lang === 'fr' ? 'Ouvrir la caméra' : 'Start Camera Scanner'}
              </button>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                lookupBarcode(barcodeInput);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={barcodeInput}
                onChange={(e) => setBarcodeInput(e.target.value)}
                placeholder="e.g. 3017620421001"
                className="flex-1 min-h-[42px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white tabular-nums"
              />
              <button type="submit" className="min-h-[42px] px-4 rounded-xl bg-[#A3FF12] text-[#07080A] text-xs font-bold cursor-pointer">
                {t.common.search.replace('...', '')}
              </button>
            </form>

            {barcodeError && <p className="text-xs text-amber-600 dark:text-amber-300">{barcodeError}</p>}

            {barcodeMatch && (
              <div className="rounded-2xl bg-[#A3FF12]/10 border border-[#A3FF12]/40 p-4 space-y-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{barcodeMatch.name[lang]}</p>
                  <p className="text-xs text-slate-600 dark:text-[#8E98A4] tabular-nums">
                    {barcodeMatch.calories} kcal · P:{barcodeMatch.protein}g · C:{barcodeMatch.carbs}g · F:{barcodeMatch.fat}g
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={barcodeSlot}
                    onChange={(e) => setBarcodeSlot(e.target.value as MealSlot)}
                    className="flex-1 min-h-[38px] rounded-lg bg-white dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-2.5 text-xs text-slate-900 dark:text-white"
                  >
                    {slots.map((s) => <option key={s} value={s}>{t.nutrition.slots[s]}</option>)}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      handleQuickAddFood(barcodeMatch, barcodeSlot);
                      stopCamera();
                      setShowBarcodeModal(false);
                    }}
                    className="min-h-[38px] px-4 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold cursor-pointer"
                  >
                    {t.common.add}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Food Modal */}
      {activeSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4 max-h-[88vh] flex flex-col animate-pop-in">
            <div className="flex items-center justify-between shrink-0">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {t.nutrition.addFood} · {t.nutrition.slots[activeSlotModal]}
              </h3>
              <button type="button" onClick={() => setActiveSlotModal(null)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative shrink-0">
              <Search className="w-4 h-4 text-slate-400 dark:text-[#8E98A4] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.common.search}
                className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 ps-10 pe-3.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pe-1">
              {filteredFoods.map((food) => {
                const srv = servingsMap[food.id] ?? 1;
                return (
                  <div key={food.id} className="rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/5 dark:border-white/8 p-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{food.name[lang]}</p>
                      <p className="text-xs text-slate-500 dark:text-[#8E98A4] tabular-nums">
                        {food.servingLabel[lang]} · {Math.round(food.calories * srv)} {t.common.kcal} · P:{Math.round(food.protein * srv)}g
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="10"
                        value={srv}
                        onChange={(e) => setServingsMap((prev) => ({ ...prev, [food.id]: Math.max(0.5, Number(e.target.value) || 1) }))}
                        className="w-14 min-h-[36px] rounded-lg bg-white dark:bg-[#13171C] border border-black/10 dark:border-white/12 px-2 text-xs text-center text-slate-900 dark:text-white tabular-nums"
                      />
                      <button type="button" onClick={() => handleQuickAddFood(food, activeSlotModal)} className="min-h-[36px] px-3 rounded-lg bg-[#A3FF12] text-[#07080A] text-xs font-bold cursor-pointer">
                        {t.common.add}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Custom Food Modal */}
      {showCustomFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <form onSubmit={handleSaveCustomFood} className="w-full max-w-md rounded-3xl bg-white dark:bg-[#101317] border border-black/10 dark:border-white/12 p-6 space-y-4 animate-pop-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t.nutrition.createCustomFood}</h3>
              <button type="button" onClick={() => setShowCustomFood(false)} className="p-2 text-slate-500 dark:text-[#8E98A4] cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <input type="text" value={cfName} onChange={(e) => setCfName(e.target.value)} placeholder={t.nutrition.foodName} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" required />
            <input type="text" value={cfServing} onChange={(e) => setCfServing(e.target.value)} placeholder={t.nutrition.servingLabel} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3.5 text-sm text-slate-900 dark:text-white" required />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min="0" value={cfCal} onChange={(e) => setCfCal(e.target.value)} placeholder={t.common.kcal} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white tabular-nums" required />
              <input type="number" min="0" value={cfProt} onChange={(e) => setCfProt(e.target.value)} placeholder={`${t.nutrition.protein} (g)`} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white tabular-nums" required />
              <input type="number" min="0" value={cfCarb} onChange={(e) => setCfCarb(e.target.value)} placeholder={`${t.nutrition.carbs} (g)`} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white tabular-nums" required />
              <input type="number" min="0" value={cfFat} onChange={(e) => setCfFat(e.target.value)} placeholder={`${t.nutrition.fat} (g)`} className="w-full min-h-[44px] rounded-xl bg-slate-100 dark:bg-[#07080A] border border-black/10 dark:border-white/12 px-3 text-sm text-slate-900 dark:text-white tabular-nums" required />
            </div>
            <button type="submit" className="w-full min-h-[48px] rounded-xl bg-[#A3FF12] text-[#07080A] font-bold text-sm cursor-pointer">{t.common.save}</button>
          </form>
        </div>
      )}
    </div>
  );
};
