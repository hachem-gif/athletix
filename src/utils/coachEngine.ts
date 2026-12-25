import {
  CoachAssessment,
  CoachPlan,
  CoachWorkout,
  LocalizedText,
  RunFeedback,
  RunSession,
  RunWorkoutType,
} from '../types';
import { getDateOffsetISO } from './calculations';

const WARMUP_STANDARD: LocalizedText[] = [
  {
    ar: 'مشي سريع لمدة 3 دقائق لرفع نبض القلب',
    en: '3 min brisk walk to raise heart rate',
    fr: '3 min de marche rapide pour monter le rythme cardiaque',
  },
  {
    ar: 'تدوير الكاحلين والركبتين والوركين (10 مرات لكل جهة)',
    en: 'Ankle, knee & hip mobility circles (10 each side)',
    fr: 'Rotations des chevilles, genoux et hanches (10 par côté)',
  },
  {
    ar: 'رفعات ركبة خفيفة وركل المؤخرة لمدة دقيقة واحدة',
    en: '1 min light high-knees & butt kicks',
    fr: '1 min de montées de genoux et talons-fesses légers',
  },
];

const COOLDOWN_STANDARD: LocalizedText[] = [
  {
    ar: 'مشي هادئ لمدة 3 دقائق لتهدئة التنفس',
    en: '3 min easy walk to lower heart rate',
    fr: '3 min de marche lente pour récupérer',
  },
  {
    ar: 'إطالة عضلات السمانة والفخذ الأمامي والخلفي (30 ثانية لكل عضلة)',
    en: 'Calf, quad & hamstring stretches (30s each)',
    fr: 'Étirements mollets, quadriceps et ischio-jambiers (30s)',
  },
  {
    ar: 'شرب الماء خلال 15 دقيقة وتناول وجبة غنية بالبروتين والكربوهيدرات',
    en: 'Hydrate within 15 min & refuel with carbs + protein',
    fr: 'Hydratez-vous dans les 15 min et prenez glucides + protéines',
  },
];

export function evaluateFitnessLevel(
  maxDist: number,
  paceSec: number,
  experience: CoachAssessment['experience']
): { level: CoachAssessment['fitnessLevel']; weeks: number } {
  if (maxDist >= 8 && paceSec <= 390 && experience === 'regular') {
    return { level: 'ready', weeks: 8 };
  }
  if (maxDist >= 5 && experience !== 'new') {
    return { level: 'intermediate', weeks: 8 };
  }
  if (maxDist >= 3 || experience === 'returning') {
    return { level: 'developing', weeks: 10 };
  }
  return { level: 'beginner', weeks: 12 };
}

function getWorkoutCopy(type: RunWorkoutType, distKm: number, week: number): { title: LocalizedText; desc: LocalizedText } {
  switch (type) {
    case 'easy':
      return {
        title: { ar: `جري خفيف — ${distKm.toFixed(1)} كم`, en: `Easy Run — ${distKm.toFixed(1)} km`, fr: `Footing facile — ${distKm.toFixed(1)} km` },
        desc: { ar: 'وتيرة مريحة تسمح بالتحدث أثناء الجري لبناء الأساس الهوائي.', en: 'Conversational pace to build your aerobic engine safely.', fr: 'Allure confortable permettant de parler pour bâtir votre endurance.' },
      };
    case 'long':
      return {
        title: { ar: `جري طويل — ${distKm.toFixed(1)} كم`, en: `Long Run — ${distKm.toFixed(1)} km`, fr: `Sortie longue — ${distKm.toFixed(1)} km` },
        desc: { ar: 'الجلسة الأهم هذا الأسبوع لتطوير التحمل نحو مسافة 10 كم.', en: 'Key weekly endurance session progressing toward the 10K distance.', fr: 'Séance clé d’endurance pour progresser vers les 10 km.' },
      };
    case 'interval':
      return {
        title: { ar: `تدريب متقطع (Intervals) — ${distKm.toFixed(1)} كم`, en: `Interval Session — ${distKm.toFixed(1)} km`, fr: `Fractionné — ${distKm.toFixed(1)} km` },
        desc: {
          ar: `مجموعات ${Math.min(7, 3 + Math.floor(week / 2))} × 400م بوتيرة أسرع مع راحة مشي 90 ثانية.`,
          en: `${Math.min(7, 3 + Math.floor(week / 2))} × 400m faster repeats with 90s walk recovery.`,
          fr: `${Math.min(7, 3 + Math.floor(week / 2))} × 400m rapides avec 90s de récupération marchée.`,
        },
      };
    case 'recovery':
      return {
        title: { ar: `جري استشفائي — ${distKm.toFixed(1)} كم`, en: `Recovery Run — ${distKm.toFixed(1)} km`, fr: `Footing de récupération — ${distKm.toFixed(1)} km` },
        desc: { ar: 'حركة بطيئة جداً لتنشيط الدورة الدموية وتخفيف إجهاد العضلات.', en: 'Very gentle jog to promote blood flow and shake out fatigue.', fr: 'Course très lente pour stimuler la circulation et récupérer.' },
      };
    case 'tempo':
      return {
        title: { ar: `جري بوتيرة ثابتة (Tempo) — ${distKm.toFixed(1)} كم`, en: `Tempo Run — ${distKm.toFixed(1)} km`, fr: `Allure tempo — ${distKm.toFixed(1)} km` },
        desc: { ar: 'ثبات على سرعة متوسطة-عالية لتطوير كفاءة القلب والتحمل.', en: 'Steady, comfortably hard effort to lift your sustainable race pace.', fr: 'Effort soutenu mais contrôlé pour améliorer votre allure de course.' },
      };
    case 'race':
      return {
        title: { ar: 'يوم السباق الكبير: تحدي 10 كم!', en: 'Race Day: Your 10K Challenge!', fr: 'Jour de course : Défi 10 km !' },
        desc: { ar: 'ابدأ بهدوء في أول كيلومترين، حافظ على تنفسك، واستمتع بتحقيق هدفك.', en: 'Start controlled for the first 2 km, stay relaxed, and finish strong.', fr: 'Partez prudemment sur les 2 premiers km, gardez votre rythme et profitez !' },
      };
    default:
      return {
        title: { ar: 'يوم راحة واستشفاء', en: 'Rest & Recovery Day', fr: 'Jour de repos' },
        desc: { ar: 'النوم الجيد والإطالات الخفيفة اليوم يسرّعان تطور لياقتك.', en: 'Prioritize sleep, hydration, and light mobility work today.', fr: 'Privilégiez le sommeil, l’hydratation et la mobilité légère.' },
      };
  }
}

export function generate10KCoachPlan(
  input: Omit<CoachAssessment, 'assessedAt' | 'fitnessLevel' | 'planWeeks'>,
  existingRuns: RunSession[] = []
): CoachPlan {
  const { level, weeks } = evaluateFitnessLevel(input.currentMaxDistanceKm, input.currentPaceSecPerKm, input.experience);
  const assessment: CoachAssessment = {
    ...input,
    assessedAt: getDateOffsetISO(0),
    fitnessLevel: level,
    planWeeks: weeks,
    targetRaceDate: input.targetRaceDate || getDateOffsetISO(weeks * 7),
  };

  const basePace = Math.max(255, Math.min(540, input.currentPaceSecPerKm || 410));
  const startLong = Math.max(2.0, Math.min(7.5, input.currentMaxDistanceKm || 3.0));
  const workouts: CoachWorkout[] = [];

  for (let w = 1; w <= weeks; w++) {
    const progressRatio = weeks === 1 ? 1 : (w - 1) / (weeks - 1);
    const isTaper = w === weeks;
    const isRecoveryWeek = w % 4 === 0 && !isTaper;
    const factor = isRecoveryWeek ? 0.85 : 1.0;

    const longDist = isTaper
      ? 10.0
      : Number(Math.min(10.0, (startLong + (10.0 - startLong) * Math.min(1, progressRatio * 1.1)) * factor).toFixed(1));
    const easyDist = Number(Math.max(2.0, Math.min(5.5, longDist * 0.56)).toFixed(1));
    const intervalDist = Number(Math.max(2.5, Math.min(5.2, longDist * 0.52)).toFixed(1));
    const recoveryDist = Number(Math.max(2.0, Math.min(4.0, longDist * 0.42)).toFixed(1));

    const daySchedule: { day: number; type: RunWorkoutType; dist: number; paceMultMin: number; paceMultMax: number }[] = [];

    if (isTaper) {
      daySchedule.push(
        { day: 1, type: 'easy', dist: 3.5, paceMultMin: 1.05, paceMultMax: 1.15 },
        { day: 3, type: 'recovery', dist: 2.5, paceMultMin: 1.1, paceMultMax: 1.2 },
        { day: 5, type: 'rest', dist: 0, paceMultMin: 1, paceMultMax: 1 },
        { day: 7, type: 'race', dist: 10.0, paceMultMin: 0.96, paceMultMax: 1.04 }
      );
    } else if (input.daysPerWeek === 3) {
      daySchedule.push(
        { day: 1, type: 'easy', dist: easyDist, paceMultMin: 1.04, paceMultMax: 1.14 },
        { day: 2, type: 'rest', dist: 0, paceMultMin: 1, paceMultMax: 1 },
        { day: 4, type: w % 2 === 0 ? 'interval' : 'tempo', dist: intervalDist, paceMultMin: 0.9, paceMultMax: 0.98 },
        { day: 6, type: 'long', dist: longDist, paceMultMin: 1.06, paceMultMax: 1.18 },
        { day: 7, type: 'rest', dist: 0, paceMultMin: 1, paceMultMax: 1 }
      );
    } else if (input.daysPerWeek === 4) {
      daySchedule.push(
        { day: 1, type: 'easy', dist: easyDist, paceMultMin: 1.04, paceMultMax: 1.14 },
        { day: 3, type: w % 2 === 0 ? 'tempo' : 'interval', dist: intervalDist, paceMultMin: 0.9, paceMultMax: 0.98 },
        { day: 4, type: 'rest', dist: 0, paceMultMin: 1, paceMultMax: 1 },
        { day: 5, type: 'recovery', dist: recoveryDist, paceMultMin: 1.1, paceMultMax: 1.22 },
        { day: 7, type: 'long', dist: longDist, paceMultMin: 1.06, paceMultMax: 1.18 }
      );
    } else {
      daySchedule.push(
        { day: 1, type: 'easy', dist: easyDist, paceMultMin: 1.04, paceMultMax: 1.14 },
        { day: 2, type: 'interval', dist: intervalDist, paceMultMin: 0.89, paceMultMax: 0.97 },
        { day: 3, type: 'recovery', dist: recoveryDist, paceMultMin: 1.12, paceMultMax: 1.22 },
        { day: 4, type: 'rest', dist: 0, paceMultMin: 1, paceMultMax: 1 },
        { day: 5, type: 'tempo', dist: easyDist, paceMultMin: 0.94, paceMultMax: 1.02 },
        { day: 7, type: 'long', dist: longDist, paceMultMin: 1.06, paceMultMax: 1.18 }
      );
    }

    for (const s of daySchedule) {
      const copy = getWorkoutCopy(s.type, s.dist, w);
      const paceMin = Math.round(basePace * s.paceMultMin);
      const paceMax = Math.round(basePace * s.paceMultMax);
      const avgPace = (paceMin + paceMax) / 2;
      workouts.push({
        id: `coach-w${w}-d${s.day}`,
        week: w,
        dayOfWeek: s.day,
        type: s.type,
        title: copy.title,
        description: copy.desc,
        targetDistanceKm: s.dist,
        targetPaceMinSec: paceMin,
        targetPaceMaxSec: paceMax,
        estimatedMinutes: s.dist > 0 ? Math.max(15, Math.round((s.dist * avgPace) / 60)) : 0,
        warmup: s.dist > 0 ? WARMUP_STANDARD : [],
        cooldown: s.dist > 0 ? COOLDOWN_STANDARD : [],
        completed: false,
      });
    }
  }

  const maxRunKm = existingRuns.reduce((max, r) => Math.max(max, r.distanceKm), input.currentMaxDistanceKm);
  const milestones = [3, 5, 7, 10, 15].filter((m) => maxRunKm >= m);
  const readiness = computeReadinessScore(maxRunKm, existingRuns.length, 0);

  return {
    assessment,
    workouts,
    readinessScore: readiness,
    unlockedMilestones: milestones,
    celebrated10K: maxRunKm >= 10,
    mileageAdjustmentFactor: 1.0,
    lastAdvice: {
      ar: `تم إنشاء خطة ذكية لمدة ${weeks} أسبوعاً بناءً على مستواك (${getLevelLabel(level, 'ar')}). ابدأ بالأسبوع الأول والتزم بوتيرة الجري الخفيف.`,
      en: `Your progressive ${weeks}-week plan is ready for your ${getLevelLabel(level, 'en')} level. Start Week 1 and keep easy days truly easy.`,
      fr: `Votre plan progressif de ${weeks} semaines est prêt (niveau ${getLevelLabel(level, 'fr')}). Commencez en douceur sur la semaine 1.`,
    },
    recoveryRecommendation: {
      ar: 'احرص على النوم 7-8 ساعات ليلة الجري الطويل ولا ترفع المسافة الأسبوعية بأكثر من 10%.',
      en: 'Aim for 7–8 hours of sleep before long runs and keep weekly distance jumps within 10%.',
      fr: 'Visez 7 à 8 h de sommeil avant les sorties longues et respectez la règle des 10%.',
    },
    lastWarning: null,
  };
}

export function getLevelLabel(level: CoachAssessment['fitnessLevel'], lang: 'ar' | 'en' | 'fr'): string {
  const map: Record<CoachAssessment['fitnessLevel'], LocalizedText> = {
    beginner: { ar: 'مبتدئ', en: 'Beginner', fr: 'Débutant' },
    developing: { ar: 'قيد التطور', en: 'Developing', fr: 'En progression' },
    intermediate: { ar: 'متوسط', en: 'Intermediate', fr: 'Intermédiaire' },
    ready: { ar: 'جاهز لسباق 10 كم', en: '10K Ready', fr: 'Prêt pour 10 km' },
  };
  return map[level][lang];
}

export function computeReadinessScore(maxDistanceKm: number, runCount: number, completedCoachCount: number): number {
  const distScore = Math.min(60, (maxDistanceKm / 10) * 60);
  const consistencyScore = Math.min(25, runCount * 2.5);
  const planScore = Math.min(15, completedCoachCount * 2);
  return Math.min(100, Math.round(distScore + consistencyScore + planScore));
}

export function adaptCoachPlanAfterFeedback(plan: CoachPlan, completedWorkoutId: string, feedback: RunFeedback): CoachPlan {
  const target = plan.workouts.find((w) => w.id === completedWorkoutId);
  const nextWeek = target ? target.week + 1 : 2;
  let factor = plan.mileageAdjustmentFactor;
  let warning: LocalizedText | null = null;
  let advice: LocalizedText;
  let recovery: LocalizedText;

  if (feedback.hasPain) {
    factor = Math.max(0.7, Number((factor * 0.82).toFixed(2)));
    warning = {
      ar: 'تم رصد ألم بعد الجلسة! تم خفض شدة ومسافة الأسبوع القادم بنسبة 18% لحمايتك من الإصابة.',
      en: 'Post-run pain reported. Next week’s volume was reduced by 18% to protect you from injury.',
      fr: 'Douleur signalée. Le volume de la semaine prochaine est réduit de 18% par sécurité.',
    };
    advice = {
      ar: 'توقف عن الجري المتقطع مؤقتاً واستبدل الجلسة القادمة بمشي خفيف أو يوم راحة إضافي إذا استمر الألم.',
      en: 'Pause interval work temporarily and swap your next run for an easy walk or rest day if pain persists.',
      fr: 'Mettez en pause le fractionné et privilégiez le repos si la douleur persiste.',
    };
    recovery = {
      ar: 'استخدم الثلج لمدة 15 دقيقة على موضع الألم، وتجنب المنحدرات والسرعات العالية.',
      en: 'Apply ice for 15 min on the sore area and avoid hills or speedwork until pain-free.',
      fr: 'Appliquez de la glace pendant 15 min et évitez les côtes jusqu’à disparition de la douleur.',
    };
  } else if (feedback.fatigue >= 4 || feedback.difficulty >= 4) {
    factor = Math.max(0.8, Number((factor * 0.9).toFixed(2)));
    warning = {
      ar: 'مستوى الإرهاق مرتفع. عدّل المدرب وتيرة الجري القادم لتكون أبطأ وأكثر راحة.',
      en: 'High fatigue detected. Your upcoming target pace and distance have been eased slightly.',
      fr: 'Fatigue élevée détectée. Vos prochaines séances sont légèrement allégées.',
    };
    advice = {
      ar: 'الالتزام بالاستمرارية أهم من السرعة. استمع لجسمك خلال الأسبوع القادم.',
      en: 'Consistency beats speed. Focus on relaxed breathing and steady effort next week.',
      fr: 'La régularité prime sur la vitesse. Gardez un effort souple la semaine prochaine.',
    };
    recovery = {
      ar: 'خذ يوم راحة كاملاً غداً، ركز على التمدد اللطيف وشرب +500 مل ماء إضافي.',
      en: 'Take a full rest day tomorrow, stretch lightly, and add +500 ml of extra hydration.',
      fr: 'Prenez un jour de repos complet demain avec étirements doux et +500 ml d’eau.',
    };
  } else if (feedback.fatigue <= 2 && feedback.difficulty <= 2) {
    factor = Math.min(1.08, Number((factor * 1.04).toFixed(2)));
    advice = {
      ar: 'أداء ممتاز واستجابة رائعة! سنرفع الحجم التدريبي تدريجياً وبأمان بنسبة 4% في الأسبوع القادم.',
      en: 'Strong recovery! Your next week scales gently upward by 4% while staying within safe limits.',
      fr: 'Excellente forme ! Votre volume augmente doucement de 4% la semaine prochaine.',
    };
    recovery = {
      ar: 'استمر على روتين الإطالات بعد الجري والنوم المنتظم للحفاظ على هذا التقدم.',
      en: 'Keep up your post-run stretches and solid sleep to sustain this momentum.',
      fr: 'Continuez vos étirements après la course et un bon sommeil.',
    };
  } else {
    advice = {
      ar: 'جلسة متوازنة ومثالية! استمر على نفس الخطة المجدولة للوصول إلى 10 كم بثقة.',
      en: 'Well-balanced effort! Stay right on track with your scheduled progression to 10K.',
      fr: 'Séance équilibrée ! Poursuivez sereinement le plan prévu vers les 10 km.',
    };
    recovery = {
      ar: 'حافظ على الترطيب الجيد وتناول وجبة استشفاء متوازنة خلال ساعة من الجري.',
      en: 'Stay hydrated and eat a balanced recovery meal within an hour of finishing.',
      fr: 'Restez hydraté et prenez un repas équilibré dans l’heure qui suit.',
    };
  }

  const updatedWorkouts = plan.workouts.map((w) => {
    if (w.id === completedWorkoutId) {
      return { ...w, completed: true };
    }
    if (!w.completed && w.week === nextWeek && w.type !== 'rest' && w.type !== 'race') {
      const scaled = Number(Math.max(1.5, Math.min(10.0, w.targetDistanceKm * (factor / plan.mileageAdjustmentFactor))).toFixed(1));
      const paceBump = feedback.hasPain ? 20 : feedback.fatigue >= 4 ? 12 : feedback.fatigue <= 2 ? -5 : 0;
      const newMin = Math.max(240, w.targetPaceMinSec + paceBump);
      const newMax = Math.max(newMin + 20, w.targetPaceMaxSec + paceBump);
      const adjustedReason: LocalizedText = feedback.hasPain
        ? { ar: 'مخفضة بسبب الألم المبلّغ عنه', en: 'Reduced due to reported pain', fr: 'Réduite suite à une douleur' }
        : feedback.fatigue >= 4
        ? { ar: 'مخففة بسبب الإرهاق', en: 'Eased due to fatigue', fr: 'Allégée suite à la fatigue' }
        : { ar: 'محدثة حسب تقدمك', en: 'Adjusted for your progress', fr: 'Ajustée selon vos progrès' };

      return {
        ...w,
        targetDistanceKm: scaled,
        targetPaceMinSec: newMin,
        targetPaceMaxSec: newMax,
        estimatedMinutes: Math.max(12, Math.round((scaled * ((newMin + newMax) / 2)) / 60)),
        adjustedReason,
      };
    }
    return w;
  });

  return {
    ...plan,
    workouts: updatedWorkouts,
    mileageAdjustmentFactor: factor,
    lastWarning: warning,
    lastAdvice: advice,
    recoveryRecommendation: recovery,
  };
}

export function checkTenPercentRuleWarning(runs: RunSession[]): LocalizedText | null {
  const now = new Date();
  const msDay = 86400000;
  let last7 = 0;
  let prev7 = 0;

  for (const r of runs) {
    const diffDays = (now.getTime() - new Date(r.date + 'T12:00:00').getTime()) / msDay;
    if (diffDays >= 0 && diffDays < 7) last7 += r.distanceKm;
    else if (diffDays >= 7 && diffDays < 14) prev7 += r.distanceKm;
  }

  if (prev7 >= 4 && last7 > prev7 * 1.15) {
    const pct = Math.round(((last7 - prev7) / prev7) * 100);
    return {
      ar: `تنبيه قاعدة الـ 10%: مسافتك الأسبوعية ارتفعت بنسبة +${pct}% مقارنة بالأسبوع الماضي. تجنب زيادة المسافة بسرعة للوقاية من الإصابات.`,
      en: `10% Rule Alert: Your weekly distance jumped +${pct}% over last week. Keep increases gradual to stay injury-free.`,
      fr: `Alerte règle des 10% : votre volume a augmenté de +${pct}% cette semaine. Progressez graduellement pour éviter les blessures.`,
    };
  }
  return null;
}

export interface DistancePlanSummary {
  id: '5k' | '10k' | '15k' | 'half';
  title: LocalizedText;
  weeks: number;
  sessionsPerWeek: number;
  peakKm: number;
  focus: LocalizedText;
  sampleWeek: { label: LocalizedText; detail: LocalizedText }[];
}

export const RUNNING_DISTANCE_PLANS: DistancePlanSummary[] = [
  {
    id: '5k',
    title: { ar: 'خطة 5 كم للمبتدئين', en: '5K Starter Plan', fr: 'Plan 5 km Débutant' },
    weeks: 6,
    sessionsPerWeek: 3,
    peakKm: 18,
    focus: { ar: 'بناء عادة الجري المستمر دون توقف', en: 'Build continuous running rhythm', fr: 'Construire une course continue' },
    sampleWeek: [
      { label: { ar: 'الإثنين', en: 'Mon', fr: 'Lun' }, detail: { ar: 'جري خفيف 2.5 كم', en: 'Easy 2.5 km', fr: 'Facile 2.5 km' } },
      { label: { ar: 'الأربعاء', en: 'Wed', fr: 'Mer' }, detail: { ar: 'فواصل 4 × 300م', en: '4 × 300m intervals', fr: '4 × 300m fractionné' } },
      { label: { ar: 'السبت', en: 'Sat', fr: 'Sam' }, detail: { ar: 'جري طويل 4.0 كم', en: 'Long run 4.0 km', fr: 'Sortie longue 4.0 km' } },
    ],
  },
  {
    id: '10k',
    title: { ar: 'خطة 10 كم الذكية (المدرب)', en: 'Smart 10K Plan (Coach)', fr: 'Plan 10 km Intelligent' },
    weeks: 10,
    sessionsPerWeek: 4,
    peakKm: 32,
    focus: { ar: 'تقدم آمن متكيف مع مستوى الإرهاق', en: 'Adaptive progression with recovery', fr: 'Progression adaptative sécurisée' },
    sampleWeek: [
      { label: { ar: 'الإثنين', en: 'Mon', fr: 'Lun' }, detail: { ar: 'جري خفيف 4.0 كم', en: 'Easy 4.0 km', fr: 'Facile 4.0 km' } },
      { label: { ar: 'الأربعاء', en: 'Wed', fr: 'Mer' }, detail: { ar: 'تيمبو أو فواصل 4.5 كم', en: 'Tempo/Intervals 4.5 km', fr: 'Tempo/Fractionné 4.5 km' } },
      { label: { ar: 'الجمعة', en: 'Fri', fr: 'Ven' }, detail: { ar: 'استشفائي 3.0 كم', en: 'Recovery 3.0 km', fr: 'Récupération 3.0 km' } },
      { label: { ar: 'الأحد', en: 'Sun', fr: 'Dim' }, detail: { ar: 'جري طويل 7.5 كم', en: 'Long run 7.5 km', fr: 'Sortie longue 7.5 km' } },
    ],
  },
  {
    id: '15k',
    title: { ar: 'خطة 15 كم للتحمل المتقدم', en: '15K Endurance Plan', fr: 'Plan Endurance 15 km' },
    weeks: 10,
    sessionsPerWeek: 4,
    peakKm: 40,
    focus: { ar: 'رفع التحمل العضلي والسرعة المستدامة', en: 'Stamina & sustained threshold pace', fr: 'Endurance et seuil de course' },
    sampleWeek: [
      { label: { ar: 'الإثنين', en: 'Mon', fr: 'Lun' }, detail: { ar: 'جري خفيف 5.0 كم', en: 'Easy 5.0 km', fr: 'Facile 5.0 km' } },
      { label: { ar: 'الأربعاء', en: 'Wed', fr: 'Mer' }, detail: { ar: 'تيمبو 6.5 كم', en: 'Tempo 6.5 km', fr: 'Tempo 6.5 km' } },
      { label: { ar: 'الجمعة', en: 'Fri', fr: 'Ven' }, detail: { ar: 'استشفائي 4.0 كم', en: 'Recovery 4.0 km', fr: 'Récupération 4.0 km' } },
      { label: { ar: 'الأحد', en: 'Sun', fr: 'Dim' }, detail: { ar: 'جري طويل 12.0 كم', en: 'Long run 12.0 km', fr: 'Sortie longue 12.0 km' } },
    ],
  },
  {
    id: 'half',
    title: { ar: 'نصف الماراثون (21.1 كم)', en: 'Half-Marathon (21.1K)', fr: 'Semi-Marathon (21.1 km)' },
    weeks: 12,
    sessionsPerWeek: 4,
    peakKm: 48,
    focus: { ar: 'التحمل العالي وإدارة الوتيرة والتغذية', en: 'Endurance, pacing & fueling', fr: 'Endurance, allure et nutrition' },
    sampleWeek: [
      { label: { ar: 'الإثنين', en: 'Mon', fr: 'Lun' }, detail: { ar: 'جري خفيف 6.0 كم', en: 'Easy 6.0 km', fr: 'Facile 6.0 km' } },
      { label: { ar: 'الأربعاء', en: 'Wed', fr: 'Mer' }, detail: { ar: 'تيمبو 8.0 كم', en: 'Tempo 8.0 km', fr: 'Tempo 8.0 km' } },
      { label: { ar: 'الجمعة', en: 'Fri', fr: 'Ven' }, detail: { ar: 'استشفائي 5.0 كم', en: 'Recovery 5.0 km', fr: 'Récupération 5.0 km' } },
      { label: { ar: 'الأحد', en: 'Sun', fr: 'Dim' }, detail: { ar: 'جري طويل 16.0 كم', en: 'Long run 16.0 km', fr: 'Sortie longue 16.0 km' } },
    ],
  },
];
