import { ActivityDay, NutritionPlanMode, UserProfile } from '../types';

export function getTodayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDateOffsetISO(daysOffset: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function daysUntil(targetISO: string): number {
  const today = new Date(getTodayISO() + 'T00:00:00');
  const target = new Date(targetISO + 'T00:00:00');
  const diffMs = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function formatPace(secPerKm: number): string {
  if (!Number.isFinite(secPerKm) || secPerKm <= 0) return '0:00';
  const rounded = Math.round(secPerKm);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function estimateRunCalories(distanceKm: number, weightKg: number): number {
  if (distanceKm <= 0) return 0;
  return Math.round(distanceKm * Math.max(40, weightKg) * 1.036);
}

/** Riegel formula to estimate 10K finish time in seconds from any recent run */
export function estimate10KFinishSec(distanceKm: number, durationSec: number): number | null {
  if (distanceKm < 1.5 || durationSec < 300) return null;
  const est = durationSec * Math.pow(10 / distanceKm, 1.06);
  return Math.round(est);
}

export function estimate1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg);
  return Math.round(weightKg * (1 + reps / 30));
}

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function getLevelFromXP(xp: number): { level: number; currentLevelXp: number; nextLevelXp: number; progressPct: number } {
  const levelSize = 500;
  const level = Math.max(1, Math.floor(xp / levelSize) + 1);
  const currentLevelXp = xp % levelSize;
  return {
    level,
    currentLevelXp,
    nextLevelXp: levelSize,
    progressPct: Math.min(100, Math.round((currentLevelXp / levelSize) * 100)),
  };
}

export function computeDailyStreak(activityByDate: Record<string, ActivityDay>): number {
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const iso = getDateOffsetISO(-i);
    const day = activityByDate[iso];
    const active = day && (day.workoutMinutes >= 15 || day.runningKm > 0 || day.steps >= 4000);
    if (active) streak++;
    else if (i > 0) break; // Allow today to still be in progress
  }
  return streak;
}

export interface MacroTargets {
  bmr: number;
  tdee: number;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
}

export function calculateNutritionTargets(
  profile: UserProfile,
  activityMultiplier: number = 1.55,
  modeOverride?: NutritionPlanMode
): MacroTargets {
  const weight = Math.max(35, profile.weightKg || 75);
  const height = Math.max(120, profile.heightCm || 175);
  const age = Math.max(14, profile.age || 28);
  const bmr =
    profile.gender === 'female'
      ? Math.round(10 * weight + 6.25 * height - 5 * age - 161)
      : Math.round(10 * weight + 6.25 * height - 5 * age + 5);

  const tdee = Math.round(bmr * activityMultiplier);
  const mode = modeOverride ?? profile.nutritionMode;

  let calories = tdee;
  let proteinFactor = 1.8;
  let fatShare = 0.25;

  if (mode === 'cut') {
    calories = Math.max(1350, tdee - 450);
    proteinFactor = 2.0;
    fatShare = 0.25;
  } else if (mode === 'bulk') {
    calories = tdee + 350;
    proteinFactor = 1.85;
    fatShare = 0.23;
  }

  const proteinG = Math.round(weight * proteinFactor);
  const fatG = Math.round((calories * fatShare) / 9);
  const remainingCals = Math.max(200, calories - proteinG * 4 - fatG * 9);
  const carbsG = Math.round(remainingCals / 4);

  return { bmr, tdee, calories, proteinG, carbsG, fatG };
}

export function playTimerBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Ignore blocked audio
  }
}

export function speakCoachAnnouncement(text: string, lang: 'ar' | 'en' | 'fr'): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'ar' ? 'ar-SA' : lang === 'fr' ? 'fr-FR' : 'en-US';
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors
  }
}

export function hashPasswordLocal(raw: string): string {
  let hash = 5381;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 33) ^ raw.charCodeAt(i);
  }
  return `loc_${(hash >>> 0).toString(16)}`;
}

export function formatShortDate(iso: string, lang: 'ar' | 'en' | 'fr'): string {
  try {
    const d = new Date(iso + (iso.length <= 10 ? 'T12:00:00' : ''));
    return d.toLocaleDateString(lang === 'ar' ? 'ar-SA' : lang === 'fr' ? 'fr-FR' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}
