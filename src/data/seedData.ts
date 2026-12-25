import {
  ActivityDay,
  AppNotification,
  AthletixState,
  ChallengeItem,
  CommunityAthlete,
  CommunityPost,
  CompletedWorkout,
  DayScheduleKey,
  Exercise,
  ExercisePR,
  FoodItem,
  LocalizedText,
  LoggedMeal,
  RunningGroup,
  RunSession,
  UserProfile,
  UserSettings,
  WeightEntry,
  WorkoutProgram,
} from '../types';
import { ASSETS } from '../constants/assets';
import { getDateOffsetISO, getTodayISO, hashPasswordLocal } from '../utils/calculations';
import { generate10KCoachPlan } from '../utils/coachEngine';

export const MOTIVATION_QUOTES: LocalizedText[] = [
  {
    ar: 'الانضباط اليوم يصنع البطل الذي ستصبح عليه بعد 10 كيلومترات.',
    en: 'Discipline today builds the athlete you become at kilometer ten.',
    fr: 'La discipline d’aujourd’hui forge l’athlète que vous serez au 10e kilomètre.',
  },
  {
    ar: 'ليس مهماً مدى سرعتك الآن، المهم أن خطوتك اليوم أبعد من الأمس.',
    en: 'Your pace matters far less than showing up and moving forward today.',
    fr: 'Votre allure compte moins que le fait d’avancer un peu plus loin chaque jour.',
  },
  {
    ar: 'الجسم القوي يُبنى في التمرين، لكن التطور الحقيقي يحدث أثناء الراحة والتغذية.',
    en: 'Strength is built in training; real adaptation happens in recovery and fuel.',
    fr: 'La force se forge à l’entraînement ; la vraie progression naît dans la récupération.',
  },
  {
    ar: 'كل جلسة صعبة تكملها ترفع ثقتك وتقربك من أفضل نسخة منك.',
    en: 'Every hard session you finish elevates your confidence and raises your ceiling.',
    fr: 'Chaque séance difficile terminée renforce votre confiance et vos limites.',
  },
  {
    ar: 'استمر بهدوء، التزم بالخطة، واجعل النتائج تتحدث عنك.',
    en: 'Stay patient, trust the progression, and let consistency speak loudly.',
    fr: 'Restez patient, suivez le plan et laissez votre constance parler.',
  },
];

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'dark',
  voiceCoachEnabled: true,
  autoPauseGps: true,
  notificationsEnabled: true,
  profileVisibility: 'public',
  shareRoutesPublicly: true,
  hideStartEndLocation: true,
};

export const EXERCISES: Exercise[] = [
  {
    id: 'ex-db-bench',
    name: { ar: 'ضغط الصدر بالدمبل', en: 'Dumbbell Bench Press', fr: 'Développé couché haltères' },
    muscleGroup: 'chest',
    equipment: { ar: 'دمبل + مقعد', en: 'Dumbbells & Bench', fr: 'Haltères & Banc' },
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 75,
    caloriesPerSet: 14,
    imageUrl: ASSETS.chestBench,
    motionType: 'press',
    instructions: [
      { ar: 'استلقِ على المقعد وثبت قدميك جيداً على الأرض.', en: 'Lie flat with feet planted firmly on the floor.', fr: 'Allongez-vous avec les pieds bien ancrés au sol.' },
      { ar: 'أنزل الدمبل ببطء بمحاذاة الصدر مع الحفاظ على زاوية 45 درجة للمرفقين.', en: 'Lower dumbbells slowly to chest level at a 45° elbow angle.', fr: 'Descendez lentement les haltères à hauteur de poitrine à 45°.' },
      { ar: 'ادفع للأعلى بقوة مع شد عضلات الصدر دون قفل المرفقين.', en: 'Press up powerfully while squeezing your chest.', fr: 'Poussez vers le haut en contractant les pectoraux.' },
    ],
  },
  {
    id: 'ex-incline-press',
    name: { ar: 'ضغط صدر مائل بالدمبل', en: 'Incline Dumbbell Press', fr: 'Développé incliné haltères' },
    muscleGroup: 'chest',
    equipment: { ar: 'دمبل + مقعد مائل', en: 'Dumbbells & Incline Bench', fr: 'Haltères & Banc incliné' },
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSec: 75,
    caloriesPerSet: 13,
    imageUrl: ASSETS.chestBench,
    motionType: 'press',
    instructions: [
      { ar: 'اضبط المقعد على زاوية 30 درجة لتركيز أفضل على أعلى الصدر.', en: 'Set the bench at 30° for optimal upper chest focus.', fr: 'Réglez le banc à 30° pour cibler le haut des pectoraux.' },
      { ar: 'ادفع للأعلى بتحكم وتنفس منتظم مع إبقاء الكتفين للخلف.', en: 'Press up under control keeping shoulders retracted.', fr: 'Poussez de façon contrôlée en gardant les épaules fixées.' },
    ],
  },
  {
    id: 'ex-pushup',
    name: { ar: 'تمارين الضغط الكلاسيكية', en: 'Athletic Push-Ups', fr: 'Pompes athlétiques' },
    muscleGroup: 'chest',
    equipment: { ar: 'وزن الجسم', en: 'Bodyweight', fr: 'Poids du corps' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 60,
    caloriesPerSet: 11,
    imageUrl: ASSETS.chestBench,
    motionType: 'press',
    instructions: [
      { ar: 'حافظ على استقامة الجسم من الرأس حتى الكعبين.', en: 'Keep a straight rigid line from head to heels.', fr: 'Gardez le corps aligné de la tête aux talons.' },
      { ar: 'أنزل صدرك حتى يقترب من الأرض ثم ادفع للأعلى بثبات.', en: 'Lower chest just above the floor, then press smoothly up.', fr: 'Descendez la poitrine près du sol puis remontez.' },
    ],
  },
  {
    id: 'ex-bb-row',
    name: { ar: 'تجديف الظهر بالبار', en: 'Barbell Bent-Over Row', fr: 'Rowing barre buste penché' },
    muscleGroup: 'back',
    equipment: { ar: 'بار حديد', en: 'Barbell', fr: 'Barre' },
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '8-10',
    defaultRestSec: 90,
    caloriesPerSet: 16,
    imageUrl: ASSETS.backPull,
    motionType: 'pull',
    instructions: [
      { ar: 'اثنِ ركبتيك قليلاً ومِل بظهر مستقيم نحو الأمام.', en: 'Hinge at the hips with a flat neutral spine.', fr: 'Penchez le buste avec le dos parfaitement droit.' },
      { ar: 'اسحب البار نحو أسفل الصدر مع عصر لوحي الكتف.', en: 'Pull the bar to your lower ribs, squeezing shoulder blades.', fr: 'Tirez la barre vers le bas des côtes en serrant les omoplates.' },
    ],
  },
  {
    id: 'ex-pullup',
    name: { ar: 'العقلة / السحب العلوي', en: 'Pull-Ups / Lat Pulldown', fr: 'Tractions / Tirage vertical' },
    muscleGroup: 'back',
    equipment: { ar: 'عقلة أو جهاز سحب', en: 'Pull-Up Bar / Cable', fr: 'Barre ou poulie' },
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '8-12',
    defaultRestSec: 90,
    caloriesPerSet: 15,
    imageUrl: ASSETS.backPull,
    motionType: 'pull',
    instructions: [
      { ar: 'امسك بقبضة أوسع من الكتفين وأسحب صدرك نحو الأعلى.', en: 'Grip slightly wider than shoulders and drive elbows down.', fr: 'Saisissez plus large que les épaules et tirez les coudes vers le bas.' },
      { ar: 'تحكم بالنزول الكامل لمدى حركي مثالي.', en: 'Lower under full control to maximize back stretch.', fr: 'Contrôlez la descente pour un étirement complet.' },
    ],
  },
  {
    id: 'ex-face-pull',
    name: { ar: 'سحب الحبل للوجه والأكتاف الخلفية', en: 'Cable Face Pull', fr: 'Face pull poulie' },
    muscleGroup: 'shoulders',
    equipment: { ar: 'كابل + حبل', en: 'Cable & Rope', fr: 'Poulie & Corde' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '15',
    defaultRestSec: 45,
    caloriesPerSet: 8,
    imageUrl: ASSETS.backPull,
    motionType: 'pull',
    instructions: [
      { ar: 'اسحب الحبل نحو جبهتك مع تدوير الكتفين للخارج لتقوية وضع الجسم.', en: 'Pull rope toward forehead with external rotation for shoulder health.', fr: 'Tirez la corde vers le front avec rotation externe.' },
    ],
  },
  {
    id: 'ex-ohp',
    name: { ar: 'ضغط الأكتاف بالدمبل واقفاً', en: 'Standing Dumbbell Shoulder Press', fr: 'Développé militaire haltères' },
    muscleGroup: 'shoulders',
    equipment: { ar: 'دمبل', en: 'Dumbbells', fr: 'Haltères' },
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '10',
    defaultRestSec: 75,
    caloriesPerSet: 13,
    imageUrl: ASSETS.shouldersArms,
    motionType: 'press',
    instructions: [
      { ar: 'شد عضلات البطن والأرداف لحماية أسفل الظهر.', en: 'Brace your core and glutes before pressing overhead.', fr: 'Gainez les abdos et fessiers avant de pousser.' },
      { ar: 'ارفع الدمبل عمودياً فوق الكتفين ثم أنزلهما ببطء.', en: 'Press vertically overhead and lower smoothly to ear level.', fr: 'Poussez verticalement et redescendez aux épaules.' },
    ],
  },
  {
    id: 'ex-lat-raise',
    name: { ar: 'رفرفة جانبية للأكتاف', en: 'Dumbbell Lateral Raise', fr: 'Élévations latérales' },
    muscleGroup: 'shoulders',
    equipment: { ar: 'دمبل خفيف', en: 'Light Dumbbells', fr: 'Haltères légers' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12-15',
    defaultRestSec: 45,
    caloriesPerSet: 9,
    imageUrl: ASSETS.shouldersArms,
    motionType: 'press',
    instructions: [
      { ar: 'ارفع الذراعين جانباً حتى مستوى الكتف مع ثني طفيف بالمرفق.', en: 'Lift arms out to shoulder height with soft elbows.', fr: 'Levez les bras sur les côtés à hauteur d’épaules.' },
    ],
  },
  {
    id: 'ex-bicep-curl',
    name: { ar: 'ثني الذراعين (بايسبس)', en: 'Alternating Dumbbell Curl', fr: 'Curl biceps alterné' },
    muscleGroup: 'arms',
    equipment: { ar: 'دمبل', en: 'Dumbbells', fr: 'Haltères' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 45,
    caloriesPerSet: 9,
    imageUrl: ASSETS.shouldersArms,
    motionType: 'pull',
    instructions: [
      { ar: 'ثبت مرفقيك بجانب جسمك وارفع الوزن دون تأرجح.', en: 'Pin elbows to your sides and curl with zero body swing.', fr: 'Gardez les coudes fixes et montez sans élan.' },
    ],
  },
  {
    id: 'ex-tricep-dip',
    name: { ar: 'ترايسبس مد خلفي بالدمبل', en: 'Overhead Tricep Extension', fr: 'Extension triceps' },
    muscleGroup: 'arms',
    equipment: { ar: 'دمبل أو مقعد', en: 'Dumbbell / Bench', fr: 'Haltère / Banc' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 50,
    caloriesPerSet: 9,
    imageUrl: ASSETS.shouldersArms,
    motionType: 'press',
    instructions: [
      { ar: 'أنزل الدمبل خلف الرأس ببطء ثم مد المرفقين بالكامل.', en: 'Lower smoothly behind head and extend arms tall.', fr: 'Descendez derrière la tête et tendez les bras.' },
    ],
  },
  {
    id: 'ex-squat',
    name: { ar: 'سكوات خلفي بالبار', en: 'Barbell Back Squat', fr: 'Squat arrière barre' },
    muscleGroup: 'legs',
    equipment: { ar: 'بار + راك', en: 'Barbell & Rack', fr: 'Barre & Rack' },
    difficulty: 'intermediate',
    defaultSets: 4,
    defaultReps: '8',
    defaultRestSec: 120,
    caloriesPerSet: 22,
    imageUrl: ASSETS.legsSquat,
    motionType: 'squat',
    instructions: [
      { ar: 'ضع البار بثبات على أعلى الظهر وباعد بين القدمين بعرض الكتفين.', en: 'Set bar solidly across upper traps, feet shoulder-width.', fr: 'Placez la barre sur les trapèzes, pieds largeur épaules.' },
      { ar: 'اهبط ببطء مع إبقاء الصدر مرفوعاً حتى يصبح الفخذ موازياً للأرض.', en: 'Sit deep with chest tall until thighs reach parallel.', fr: 'Descendez jusqu’à la parallèle en gardant le buste fier.' },
    ],
  },
  {
    id: 'ex-rdl',
    name: { ar: 'رفعة ميتة رومانية (RDL)', en: 'Romanian Deadlift (RDL)', fr: 'Soulevé de terre roumain' },
    muscleGroup: 'legs',
    equipment: { ar: 'بار أو دمبل', en: 'Barbell / Dumbbells', fr: 'Barre / Haltères' },
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '10',
    defaultRestSec: 90,
    caloriesPerSet: 18,
    imageUrl: ASSETS.legsSquat,
    motionType: 'squat',
    instructions: [
      { ar: 'ادفع الورك للخلف مع إبقاء الظهر مستقيماً والوزن قريباً من الساقين.', en: 'Push hips back keeping spine flat and bar close to shins.', fr: 'Poussez les hanches vers l’arrière avec le dos droit.' },
    ],
  },
  {
    id: 'ex-hip-thrust',
    name: { ar: 'دفع الورك بالبار (Hip Thrust)', en: 'Barbell Hip Thrust', fr: 'Hip thrust barre' },
    muscleGroup: 'legs',
    equipment: { ar: 'بار + مقعد', en: 'Barbell & Bench', fr: 'Barre & Banc' },
    difficulty: 'intermediate',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 75,
    caloriesPerSet: 15,
    imageUrl: ASSETS.legsSquat,
    motionType: 'squat',
    instructions: [
      { ar: 'ارفع الوركين للأعلى بعصر قوي للأرداف وثبّت ثانيتين في القمة.', en: 'Drive hips tall squeezing glutes for a 1-second hold at the top.', fr: 'Montez les hanches en serrant les fessiers 1 seconde en haut.' },
    ],
  },
  {
    id: 'ex-lunge',
    name: { ar: 'طعن أمامي للأرجل (Lunges)', en: 'Walking Dumbbell Lunges', fr: 'Fentes marchées' },
    muscleGroup: 'legs',
    equipment: { ar: 'دمبل أو وزن الجسم', en: 'Dumbbells / Bodyweight', fr: 'Haltères / Poids corps' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '12',
    defaultRestSec: 60,
    caloriesPerSet: 15,
    imageUrl: ASSETS.legsSquat,
    motionType: 'squat',
    instructions: [
      { ar: 'تقدم بخطوة متوازنة وانزل بالركبة الخلفية نحو الأرض.', en: 'Step forward tall and lower back knee gently down.', fr: 'Avancez et descendez le genou arrière vers le sol.' },
    ],
  },
  {
    id: 'ex-plank',
    name: { ar: 'بلانك ثابت للبطن', en: 'Forearm Core Plank', fr: 'Gainage planche' },
    muscleGroup: 'abs',
    equipment: { ar: 'سجادة تمرين', en: 'Mat', fr: 'Tapis' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '45s',
    defaultRestSec: 45,
    caloriesPerSet: 8,
    motionType: 'core',
    instructions: [
      { ar: 'شد عضلات البطن والأرداف وحافظ على استقامة الظهر طوال المدة.', en: 'Brace abs and glutes tightly with a flat back.', fr: 'Contractez abdos et fessiers avec le dos droit.' },
    ],
  },
  {
    id: 'ex-mountain',
    name: { ar: 'تسلق الجبل (HIIT)', en: 'Mountain Climbers', fr: 'Mountain Climbers' },
    muscleGroup: 'abs',
    equipment: { ar: 'وزن الجسم', en: 'Bodyweight', fr: 'Poids du corps' },
    difficulty: 'beginner',
    defaultSets: 3,
    defaultReps: '30s',
    defaultRestSec: 30,
    caloriesPerSet: 14,
    motionType: 'cardio',
    instructions: [
      { ar: 'بدّل سحب الركبتين نحو الصدر بوتيرة سريعة وثابتة.', en: 'Drive knees swiftly toward your chest while holding plank.', fr: 'Ramenez rapidement les genoux vers la poitrine en planche.' },
    ],
  },
];

export const BUILTIN_PROGRAMS: WorkoutProgram[] = [
  {
    id: 'prog-muscle-upper',
    title: { ar: 'قوة وبناء الجزء العلوي', en: 'Upper Body Hypertrophy', fr: 'Hypertrophie Haut du Corps' },
    subtitle: { ar: 'صدر، ظهر، أكتاف وذراعان بحجم تدريبي متوازن.', en: 'Chest, back, shoulders & arms structured for lean mass.', fr: 'Pectoraux, dos, épaules et bras pour prendre du volume.' },
    category: 'muscle',
    durationMin: 48,
    estimatedCalories: 360,
    difficulty: 'intermediate',
    imageUrl: ASSETS.chestBench,
    exercises: [
      { exerciseId: 'ex-db-bench', sets: 4, reps: '10', restSec: 75, targetWeightKg: 24 },
      { exerciseId: 'ex-bb-row', sets: 4, reps: '10', restSec: 90, targetWeightKg: 50 },
      { exerciseId: 'ex-ohp', sets: 3, reps: '10', restSec: 75, targetWeightKg: 16 },
      { exerciseId: 'ex-bicep-curl', sets: 3, reps: '12', restSec: 45, targetWeightKg: 12 },
      { exerciseId: 'ex-tricep-dip', sets: 3, reps: '12', restSec: 45, targetWeightKg: 14 },
    ],
  },
  {
    id: 'prog-legs-power',
    title: { ar: 'قوة الأرجل للعدّائين', en: 'Runner’s Leg Power', fr: 'Puissance Jambes Coureur' },
    subtitle: { ar: 'تقوية الفخذين والعضلات الداعمة لتحسين سرعتك وتفادي الإصابات.', en: 'Build resilient quads, glutes & core stability for 10K.', fr: 'Renforcez jambes et gainage pour protéger vos genoux.' },
    category: 'muscle',
    durationMin: 42,
    estimatedCalories: 350,
    difficulty: 'intermediate',
    imageUrl: ASSETS.legsSquat,
    exercises: [
      { exerciseId: 'ex-squat', sets: 4, reps: '8', restSec: 120, targetWeightKg: 60 },
      { exerciseId: 'ex-rdl', sets: 3, reps: '10', restSec: 90, targetWeightKg: 45 },
      { exerciseId: 'ex-lunge', sets: 3, reps: '12', restSec: 60, targetWeightKg: 14 },
      { exerciseId: 'ex-plank', sets: 3, reps: '45s', restSec: 45 },
    ],
  },
  {
    id: 'prog-fat-loss-hiit',
    title: { ar: 'حرق الدهون عالي الكثافة', en: 'Athletic Fat-Loss Circuit', fr: 'Circuit Brûle-Graisses' },
    subtitle: { ar: 'جولات سريعة ترفع معدل الحرق وتطور اللياقة القلبية.', en: 'Fast-paced metabolic rounds to torch calories fast.', fr: 'Enchaînement intense pour brûler un maximum de calories.' },
    category: 'fat_loss',
    durationMin: 30,
    estimatedCalories: 310,
    difficulty: 'beginner',
    imageUrl: ASSETS.shouldersArms,
    exercises: [
      { exerciseId: 'ex-pushup', sets: 3, reps: '15', restSec: 45 },
      { exerciseId: 'ex-lunge', sets: 3, reps: '14', restSec: 45 },
      { exerciseId: 'ex-mountain', sets: 4, reps: '30s', restSec: 30 },
      { exerciseId: 'ex-plank', sets: 3, reps: '45s', restSec: 45 },
    ],
  },
  {
    id: 'prog-full-body',
    title: { ar: 'تمرين الجسم الكامل المتوازن', en: 'Complete Full-Body Strength', fr: 'Full Body Complet' },
    subtitle: { ar: 'خيار مثالي 3 مرات أسبوعياً لبناء القوة والتناسق.', en: 'Balanced 3x/week session covering every major muscle group.', fr: 'Séance équilibrée 3x/semaine pour tout le corps.' },
    category: 'full_body',
    durationMin: 45,
    estimatedCalories: 380,
    difficulty: 'intermediate',
    imageUrl: ASSETS.backPull,
    exercises: [
      { exerciseId: 'ex-squat', sets: 3, reps: '8', restSec: 90, targetWeightKg: 55 },
      { exerciseId: 'ex-incline-press', sets: 3, reps: '10', restSec: 75, targetWeightKg: 20 },
      { exerciseId: 'ex-pullup', sets: 3, reps: '10', restSec: 75 },
      { exerciseId: 'ex-face-pull', sets: 3, reps: '15', restSec: 45, targetWeightKg: 14 },
      { exerciseId: 'ex-plank', sets: 3, reps: '45s', restSec: 45 },
    ],
  },
];

export const FOOD_DATABASE: FoodItem[] = [
  { id: 'f-chicken', name: { ar: 'صدر دجاج مشوي', en: 'Grilled Chicken Breast', fr: 'Blanc de poulet grillé' }, servingLabel: { ar: '150 غ', en: '150g', fr: '150g' }, calories: 248, protein: 46, carbs: 0, fat: 5, category: 'protein', barcode: '619400001001' },
  { id: 'f-eggs', name: { ar: 'بيض مسلوق (بيضتان)', en: 'Boiled Eggs (2 large)', fr: 'Œufs durs (2)' }, servingLabel: { ar: 'حبتان', en: '2 eggs', fr: '2 œufs' }, calories: 155, protein: 13, carbs: 1, fat: 11, category: 'protein', barcode: '619400001002' },
  { id: 'f-salmon', name: { ar: 'سلمون مشوي', en: 'Grilled Salmon', fr: 'Saumon grillé' }, servingLabel: { ar: '150 غ', en: '150g', fr: '150g' }, calories: 312, protein: 34, carbs: 0, fat: 19, category: 'protein' },
  { id: 'f-tuna', name: { ar: 'تونة بالماء', en: 'Tuna in Water', fr: 'Thon au naturel' }, servingLabel: { ar: 'علبة 120غ', en: '120g can', fr: '120g' }, calories: 132, protein: 29, carbs: 0, fat: 1, category: 'protein', barcode: '3017620421001' },
  { id: 'f-yogurt', name: { ar: 'زبادي يوناني خالي الدسم', en: 'Greek Yogurt (0%)', fr: 'Yaourt grec 0%' }, servingLabel: { ar: '170 غ', en: '170g', fr: '170g' }, calories: 100, protein: 17, carbs: 6, fat: 0, category: 'protein', barcode: '3017620422003' },
  { id: 'f-whey', name: { ar: 'مخفوق واي بروتين', en: 'Whey Protein Shake', fr: 'Shaker Whey' }, servingLabel: { ar: 'سكوب 30غ', en: '1 scoop', fr: '1 dose' }, calories: 120, protein: 24, carbs: 3, fat: 1, category: 'protein', barcode: '506024560001' },
  { id: 'f-oats', name: { ar: 'شوفان كامل', en: 'Rolled Oats', fr: "Flocons d'avoine" }, servingLabel: { ar: '60 غ', en: '60g', fr: '60g' }, calories: 230, protein: 8, carbs: 40, fat: 4, category: 'carbs', barcode: '400840020101' },
  { id: 'f-rice', name: { ar: 'أرز بسمتي مطبوخ', en: 'Cooked Basmati Rice', fr: 'Riz basmati cuit' }, servingLabel: { ar: '180 غ', en: '180g', fr: '180g' }, calories: 234, protein: 5, carbs: 50, fat: 1, category: 'carbs' },
  { id: 'f-sweet-potato', name: { ar: 'بطاطا حلوة مشوية', en: 'Baked Sweet Potato', fr: 'Patate douce' }, servingLabel: { ar: '200 غ', en: '200g', fr: '200g' }, calories: 180, protein: 4, carbs: 41, fat: 0, category: 'carbs' },
  { id: 'f-couscous', name: { ar: 'كسكس مطبوخ', en: 'Cooked Couscous', fr: 'Couscous cuit' }, servingLabel: { ar: '160 غ', en: '160g', fr: '160g' }, calories: 176, protein: 6, carbs: 36, fat: 0, category: 'carbs' },
  { id: 'f-quinoa', name: { ar: 'كينوا مطبوخة', en: 'Cooked Quinoa', fr: 'Quinoa cuit' }, servingLabel: { ar: '160 غ', en: '160g', fr: '160g' }, calories: 192, protein: 7, carbs: 34, fat: 3, category: 'carbs' },
  { id: 'f-ful', name: { ar: 'فول مدمس بالليمون', en: 'Fava Beans (Ful)', fr: 'Fèves (Foul)' }, servingLabel: { ar: '200 غ', en: '200g', fr: '200g' }, calories: 220, protein: 15, carbs: 34, fat: 2, category: 'meal' },
  { id: 'f-hummus', name: { ar: 'حمص بالطحينة', en: 'Hummus', fr: 'Houmous' }, servingLabel: { ar: '60 غ', en: '60g', fr: '60g' }, calories: 105, protein: 5, carbs: 9, fat: 6, category: 'fats' },
  { id: 'f-dates', name: { ar: 'تمر (3 حبات)', en: 'Medjool Dates (3)', fr: 'Dattes (3)' }, servingLabel: { ar: '3 حبات', en: '3 dates', fr: '3 dattes' }, calories: 200, protein: 1, carbs: 54, fat: 0, category: 'fruit_veg' },
  { id: 'f-banana', name: { ar: 'موزة متوسطة', en: 'Medium Banana', fr: 'Banane moyenne' }, servingLabel: { ar: 'حبة', en: '1 banana', fr: '1 banane' }, calories: 105, protein: 1, carbs: 27, fat: 0, category: 'fruit_veg' },
  { id: 'f-avocado', name: { ar: 'أفوكادو (نصف حبة)', en: 'Avocado (Half)', fr: 'Avocat (demi)' }, servingLabel: { ar: '80 غ', en: '80g', fr: '80g' }, calories: 130, protein: 2, carbs: 7, fat: 12, category: 'fats' },
  { id: 'f-almonds', name: { ar: 'لوز نيء', en: 'Raw Almonds', fr: 'Amandes crues' }, servingLabel: { ar: '30 غ', en: '30g', fr: '30g' }, calories: 175, protein: 6, carbs: 6, fat: 15, category: 'fats' },
  { id: 'f-olive', name: { ar: 'زيت زيتون بكر (ملعقة)', en: 'Olive Oil (1 tbsp)', fr: "Huile d'olive (1 càs)" }, servingLabel: { ar: '14 غ', en: '1 tbsp', fr: '1 càs' }, calories: 119, protein: 0, carbs: 0, fat: 14, category: 'fats' },
];

export const DEFAULT_WEEKLY_SCHEDULE: Record<DayScheduleKey, string | null> = {
  mon: 'prog-muscle-upper',
  tue: null,
  wed: 'prog-legs-power',
  thu: null,
  fri: 'prog-fat-loss-hiit',
  sat: 'prog-full-body',
  sun: null,
};

export const SEED_ATHLETES: CommunityAthlete[] = [
  { id: 'ath-1', name: 'ياسمين بنعلي', handle: '@yasmine.run', avatarColor: '#38BDF8', city: 'Casablanca', level: 8, xp: 3720, weeklyKm: 34.2, workoutsThisMonth: 18, isFollowing: true },
  { id: 'ath-2', name: 'كريم حداد', handle: '@karim_fit', avatarColor: '#F59E0B', city: 'Dubai', level: 11, xp: 5210, weeklyKm: 28.5, workoutsThisMonth: 22, isFollowing: true },
  { id: 'ath-3', name: 'Nadia Ben', handle: '@nadia.10k', avatarColor: '#EC4899', city: 'Paris', level: 6, xp: 2890, weeklyKm: 21.8, workoutsThisMonth: 14, isFollowing: false },
  { id: 'ath-4', name: 'عمر السليمان', handle: '@omar_apex', avatarColor: '#8B5CF6', city: 'Riyadh', level: 9, xp: 4310, weeklyKm: 41.0, workoutsThisMonth: 19, isFollowing: false },
  { id: 'ath-5', name: 'Lucas Meyer', handle: '@lucas.tempo', avatarColor: '#22C55E', city: 'Lyon', level: 7, xp: 3340, weeklyKm: 25.4, workoutsThisMonth: 15, isFollowing: false },
];

export const SEED_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    authorId: 'ath-1',
    authorName: 'ياسمين بنعلي',
    authorColor: '#38BDF8',
    type: 'run',
    title: 'Morning 8K Negative Splits',
    summary: 'Kept the first 4 km easy and pushed down to 5:35/km for the final stretch along the corniche.',
    metrics: '8.0 km · 46:12 · 5:46 /km',
    createdAt: getDateOffsetISO(-1),
    likes: 14,
    likedByMe: false,
    comments: [
      { id: 'cm-1', authorName: 'كريم حداد', text: 'Strong pacing finish!', createdAt: getDateOffsetISO(-1) },
    ],
  },
  {
    id: 'post-2',
    authorId: 'ath-2',
    authorName: 'كريم حداد',
    authorColor: '#F59E0B',
    type: 'workout',
    title: 'Upper Body Progressive Overload',
    summary: 'Hit a new personal record on dumbbell bench press today — 4 clean sets.',
    metrics: '52 min · 390 kcal · New PR',
    createdAt: getDateOffsetISO(-2),
    likes: 21,
    likedByMe: true,
    comments: [],
  },
];

export const SEED_GROUPS: RunningGroup[] = [
  { id: 'grp-1', name: '10K Sub-55 Club', city: 'Global', description: 'Structured interval and long-run accountability for 10K runners.', memberCount: 412, joined: true, weeklyGoalKm: 25 },
  { id: 'grp-2', name: 'Maghreb Dawn Runners', city: 'Casablanca / Tunis / Algiers', description: 'Early morning community runs and weekend long-run check-ins.', memberCount: 289, joined: false, weeklyGoalKm: 20 },
  { id: 'grp-3', name: 'Hybrid Strength & Run', city: 'Global', description: 'Balancing hypertrophy lifting with half-marathon endurance.', memberCount: 194, joined: false, weeklyGoalKm: 18 },
];

export const SEED_CHALLENGES: ChallengeItem[] = [
  {
    id: 'ch-wk-km',
    title: { ar: 'تحدي 15 كم هذا الأسبوع', en: 'Weekly 15K Run Challenge', fr: 'Défi 15 km cette semaine' },
    description: { ar: 'اجمع 15 كم من الجري المسجل خلال هذا الأسبوع.', en: 'Log 15 total kilometers of running this week.', fr: 'Cumulez 15 km de course cette semaine.' },
    period: 'weekly',
    metric: 'km',
    target: 15,
    xpReward: 250,
    joined: true,
  },
  {
    id: 'ch-wk-gym',
    title: { ar: '3 جلسات قوة أسبوعياً', en: '3 Strength Sessions Weekly', fr: '3 séances de force / semaine' },
    description: { ar: 'أكمل 3 تمارين في النادي أو المنزل.', en: 'Complete 3 gym or bodyweight workouts.', fr: 'Terminez 3 séances de renforcement.' },
    period: 'weekly',
    metric: 'workouts',
    target: 3,
    xpReward: 200,
    joined: true,
  },
  {
    id: 'ch-mo-km',
    title: { ar: 'ماراثون الشهر (60 كم)', en: 'Monthly 60K Distance Goal', fr: 'Objectif mensuel 60 km' },
    description: { ar: 'وصل إلى 60 كم إجمالياً لتحصد ميدالية الشهر.', en: 'Reach 60 total km to claim the monthly medal.', fr: 'Atteignez 60 km pour la médaille mensuelle.' },
    period: 'monthly',
    metric: 'km',
    target: 60,
    xpReward: 600,
    joined: false,
  },
  {
    id: 'ch-mo-xp',
    title: { ar: 'صعود القمة: 2000 XP', en: 'Peak Momentum: 2000 XP', fr: 'Élan maximal : 2000 XP' },
    description: { ar: 'اجمع نقاط الخبرة من الجري والتمارين والالتزام اليومي.', en: 'Earn XP through workouts, runs, and streaks.', fr: 'Gagnez de l’XP via vos séances et séries.' },
    period: 'monthly',
    metric: 'xp',
    target: 2000,
    xpReward: 400,
    joined: true,
  },
];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'ATHLETIX Coach',
    body: 'Your Week 1 10K training schedule is ready with warm-up and recovery guidance.',
    category: 'coach',
    createdAt: getTodayISO(),
    read: false,
  },
  {
    id: 'notif-2',
    title: '5K Milestone Unlocked',
    body: 'You unlocked the 5K Running Badge and earned +150 XP!',
    category: 'achievement',
    createdAt: getDateOffsetISO(-3),
    read: false,
  },
];

export function createInitialState(): AthletixState {
  const today = getTodayISO();
  const demoProfile: UserProfile = {
    id: 'user-demo-1',
    name: 'طارق المنصوري',
    email: 'athlete@athletix.app',
    bio: 'Hybrid runner training for a strong sub-58 10K while building lean muscle.',
    avatarColor: '#A3FF12',
    age: 28,
    heightCm: 178,
    weightKg: 76.4,
    targetWeightKg: 73.0,
    gender: 'male',
    goal: 'run_10k',
    experience: 'intermediate',
    dailyStepGoal: 10000,
    dailyWaterGoalMl: 3000,
    nutritionMode: 'cut',
    createdAt: getDateOffsetISO(-35),
  };

  const runs: RunSession[] = [
    { id: 'run-seed-1', date: getDateOffsetISO(-18), distanceKm: 3.1, durationSec: 1255, avgPaceSecPerKm: 405, calories: 245, type: 'easy', source: 'coach', title: '3.1 km Easy Base' },
    { id: 'run-seed-2', date: getDateOffsetISO(-14), distanceKm: 4.0, durationSec: 1590, avgPaceSecPerKm: 398, calories: 318, type: 'easy', source: 'gps', title: '4.0 km Morning Park' },
    { id: 'run-seed-3', date: getDateOffsetISO(-10), distanceKm: 5.0, durationSec: 1935, avgPaceSecPerKm: 387, calories: 396, type: 'long', source: 'coach', title: '5.0 km First Milestone' },
    { id: 'run-seed-4', date: getDateOffsetISO(-6), distanceKm: 4.5, durationSec: 1680, avgPaceSecPerKm: 373, calories: 356, type: 'interval', source: 'coach', title: '4.5 km Intervals' },
    { id: 'run-seed-5', date: getDateOffsetISO(-3), distanceKm: 6.2, durationSec: 2360, avgPaceSecPerKm: 381, calories: 492, type: 'long', source: 'gps', title: '6.2 km Corniche Loop' },
    { id: 'run-seed-6', date: getDateOffsetISO(-1), distanceKm: 3.8, durationSec: 1410, avgPaceSecPerKm: 371, calories: 301, type: 'tempo', source: 'gps', title: '3.8 km Evening Tempo' },
  ];

  const activityByDate: Record<string, ActivityDay> = {};
  const seedPattern = [
    { offset: -6, steps: 9240, cal: 540, min: 48, km: 4.5 },
    { offset: -5, steps: 6810, cal: 310, min: 25, km: 0 },
    { offset: -4, steps: 10420, cal: 590, min: 52, km: 0 },
    { offset: -3, steps: 12840, cal: 760, min: 65, km: 6.2 },
    { offset: -2, steps: 8190, cal: 410, min: 40, km: 0 },
    { offset: -1, steps: 11210, cal: 635, min: 50, km: 3.8 },
    { offset: 0, steps: 7420, cal: 485, min: 42, km: 0 },
  ];
  for (const row of seedPattern) {
    const d = getDateOffsetISO(row.offset);
    activityByDate[d] = {
      date: d,
      steps: row.steps,
      activeCalories: row.cal,
      workoutMinutes: row.min,
      runningKm: row.km,
    };
  }

  const weightHistory: WeightEntry[] = [
    { id: 'w-1', date: getDateOffsetISO(-28), weightKg: 78.6 },
    { id: 'w-2', date: getDateOffsetISO(-21), weightKg: 78.0 },
    { id: 'w-3', date: getDateOffsetISO(-14), weightKg: 77.5 },
    { id: 'w-4', date: getDateOffsetISO(-7), weightKg: 76.9 },
    { id: 'w-5', date: today, weightKg: 76.4 },
  ];

  const completedWorkouts: CompletedWorkout[] = [
    { id: 'cw-1', date: getDateOffsetISO(-5), programId: 'prog-fat-loss-hiit', title: 'Athletic Fat-Loss Circuit', durationMin: 30, calories: 310, completedSets: 13, totalSets: 13, totalVolumeKg: 0 },
    { id: 'cw-2', date: getDateOffsetISO(-4), programId: 'prog-muscle-upper', title: 'Upper Body Hypertrophy', durationMin: 48, calories: 360, completedSets: 17, totalSets: 17, totalVolumeKg: 3840 },
    { id: 'cw-3', date: getDateOffsetISO(-2), programId: 'prog-legs-power', title: "Runner's Leg Power", durationMin: 40, calories: 340, completedSets: 10, totalSets: 10, totalVolumeKg: 4200 },
  ];

  const exercisePRs: Record<string, ExercisePR> = {
    'ex-db-bench': { exerciseId: 'ex-db-bench', maxWeightKg: 24, bestReps: 10, estimated1RM: 32, date: getDateOffsetISO(-4) },
    'ex-squat': { exerciseId: 'ex-squat', maxWeightKg: 65, bestReps: 8, estimated1RM: 82, date: getDateOffsetISO(-2) },
    'ex-bb-row': { exerciseId: 'ex-bb-row', maxWeightKg: 50, bestReps: 10, estimated1RM: 67, date: getDateOffsetISO(-4) },
  };

  const loggedMeals: LoggedMeal[] = [
    { id: 'm-1', date: today, slot: 'breakfast', foodId: 'f-oats', name: 'شوفان كامل', servings: 1, calories: 230, protein: 8, carbs: 40, fat: 4 },
    { id: 'm-2', date: today, slot: 'breakfast', foodId: 'f-eggs', name: 'بيض مسلوق (بيضتان)', servings: 1, calories: 155, protein: 13, carbs: 1, fat: 11 },
    { id: 'm-3', date: today, slot: 'lunch', foodId: 'f-chicken', name: 'صدر دجاج مشوي', servings: 1.3, calories: 322, protein: 60, carbs: 0, fat: 7 },
    { id: 'm-4', date: today, slot: 'lunch', foodId: 'f-quinoa', name: 'كينوا مطبوخة', servings: 1, calories: 192, protein: 7, carbs: 34, fat: 3 },
    { id: 'm-5', date: today, slot: 'lunch', foodId: 'f-avocado', name: 'أفوكادو (نصف حبة)', servings: 1, calories: 130, protein: 2, carbs: 7, fat: 12 },
    { id: 'm-6', date: today, slot: 'snack', foodId: 'f-banana', name: 'موزة متوسطة', servings: 1, calories: 105, protein: 1, carbs: 27, fat: 0 },
    { id: 'm-7', date: today, slot: 'snack', foodId: 'f-whey', name: 'مخفوق واي بروتين', servings: 1, calories: 120, protein: 24, carbs: 3, fat: 1 },
  ];

  const coachPlan = generate10KCoachPlan(
    {
      currentMaxDistanceKm: 6.2,
      currentPaceSecPerKm: 385,
      daysPerWeek: 4,
      experience: 'returning',
      targetRaceDate: getDateOffsetISO(48),
    },
    runs
  );
  coachPlan.workouts = coachPlan.workouts.map((w, idx) =>
    idx < 2 ? { ...w, completed: true } : w
  );

  return {
    version: 2,
    language: 'ar',
    settings: DEFAULT_SETTINGS,
    currentUserId: demoProfile.id,
    accounts: [{ profile: demoProfile, passwordHash: hashPasswordLocal('athletix123') }],
    profile: demoProfile,
    activityByDate,
    weightHistory,
    runs,
    savedRoutes: [],
    coachPlan,
    aiMessages: [],
    aiAnalysis: null,
    customWorkouts: [],
    completedWorkouts,
    favoriteWorkoutIds: ['prog-legs-power', 'prog-muscle-upper'],
    exercisePRs,
    weeklySchedule: DEFAULT_WEEKLY_SCHEDULE,
    customFoods: [],
    loggedMeals,
    waterByDate: { [today]: 1750 },
    athletes: SEED_ATHLETES,
    posts: SEED_POSTS,
    groups: SEED_GROUPS,
    challenges: SEED_CHALLENGES,
    notifications: SEED_NOTIFICATIONS,
    gamification: {
      xp: 1840,
      badges: ['badge-3k', 'badge-5k', 'badge-first-lift'],
      dailyMissionsClaimed: [],
    },
    quoteIndex: 0,
  };
}
