import { Language } from '../types';

export interface Translations {
  brand: string;
  nav: {
    home: string;
    ai: string;
    run: string;
    gym: string;
    nutrition: string;
    community: string;
    progress: string;
    profile: string;
  };
  common: {
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    add: string;
    start: string;
    finish: string;
    pause: string;
    resume: string;
    reset: string;
    all: string;
    search: string;
    km: string;
    min: string;
    sec: string;
    kcal: string;
    kg: string;
    cm: string;
    ml: string;
    days: string;
    week: string;
    weeks: string;
    monthly: string;
    weekly: string;
    today: string;
    completed: string;
    noData: string;
    perKm: string;
    localStorageNotice: string;
    confirm: string;
    level: string;
    xp: string;
    streak: string;
    favorites: string;
    notifications: string;
    markAllRead: string;
    darkMode: string;
    lightMode: string;
  };
  home: {
    greeting: string;
    dailySummary: string;
    steps: string;
    stepGoal: string;
    addSteps: string;
    caloriesBurned: string;
    workoutTime: string;
    weeklyActivity: string;
    dailyMotivation: string;
    nextQuote: string;
    quickWorkouts: string;
    todayCoachSession: string;
    openCoach: string;
    startRun: string;
    viewAll: string;
    dailyMissions: string;
    claim: string;
    claimed: string;
  };
  ai: {
    title: string;
    subtitle: string;
    tabChat: string;
    tabAnalysis: string;
    tabPlan: string;
    placeholder: string;
    send: string;
    clearChat: string;
    analyzeBtn: string;
    analyzing: string;
    generateBtn: string;
    generating: string;
    saveToGym: string;
    savedToGym: string;
    goalInputLabel: string;
    durationLabel: string;
    strengths: string;
    improvements: string;
    recoveryTips: string;
    weeklyFocus: string;
    quickPrompts: string[];
  };
  run: {
    title: string;
    tabCoach: string;
    tabTracker: string;
    tabRoutes: string;
    coachHeading: string;
    coachSub: string;
    editAssessment: string;
    assessmentTitle: string;
    maxDistQ: string;
    paceQ: string;
    daysPerWeekQ: string;
    experienceQ: string;
    expNew: string;
    expReturning: string;
    expRegular: string;
    raceDateQ: string;
    generatePlan: string;
    fitnessLevel: string;
    readiness: string;
    progressTo10k: string;
    raceCountdown: string;
    daysLeft: string;
    est10kTime: string;
    achievements10k: string;
    unlocked: string;
    locked: string;
    celebrateTitle: string;
    celebrateBody: string;
    smartAdvice: string;
    recoveryNote: string;
    safetyWarning: string;
    selectWeek: string;
    warmup: string;
    cooldown: string;
    targetPace: string;
    estDuration: string;
    markDoneFeedback: string;
    feedbackTitle: string;
    fatigueLabel: string;
    difficultyLabel: string;
    painQuestion: string;
    yes: string;
    no: string;
    painArea: string;
    painNotes: string;
    submitFeedback: string;
    restDay: string;
    workoutTypes: {
      easy: string;
      long: string;
      interval: string;
      recovery: string;
      tempo: string;
      rest: string;
      race: string;
    };
    trainingPlans: string;
    gpsTracker: string;
    gpsReady: string;
    gpsTracking: string;
    gpsWaiting: string;
    gpsAutoPaused: string;
    gpsUnsupported: string;
    voiceOn: string;
    voiceOff: string;
    autoPauseOn: string;
    speed: string;
    accuracy: string;
    splits: string;
    saveRun: string;
    discardRun: string;
    logManualRun: string;
    distance: string;
    time: string;
    avgPace: string;
    calories: string;
    personalRecords: string;
    best1k: string;
    best3k: string;
    best5k: string;
    best7k: string;
    best10k: string;
    longestRun: string;
    runHistory: string;
    compareRuns: string;
    compareHint: string;
    fasterBy: string;
    longerBy: string;
    weeklyStats: string;
    totalKm: string;
    runsCount: string;
    noRuns: string;
    savedRoutes: string;
    noRoutes: string;
    shareRoute: string;
  };
  gym: {
    title: string;
    subtitle: string;
    programs: string;
    exercises: string;
    schedule: string;
    prs: string;
    createCustom: string;
    categories: {
      all: string;
      muscle: string;
      fat_loss: string;
      full_body: string;
      custom: string;
      favorites: string;
    };
    muscles: {
      all: string;
      chest: string;
      back: string;
      shoulders: string;
      arms: string;
      legs: string;
      abs: string;
    };
    sets: string;
    reps: string;
    rest: string;
    startWorkout: string;
    activeWorkout: string;
    restTimer: string;
    skipRest: string;
    add15s: string;
    completeSet: string;
    finishWorkout: string;
    workoutSaved: string;
    instructions: string;
    equipment: string;
    customName: string;
    customDesc: string;
    selectExercises: string;
    saveRoutine: string;
    noCustom: string;
    weightKgLabel: string;
    newPr: string;
  };
  nutrition: {
    title: string;
    subtitle: string;
    planModes: {
      cut: string;
      maintain: string;
      bulk: string;
    };
    dailyCalories: string;
    consumed: string;
    remaining: string;
    protein: string;
    carbs: string;
    fat: string;
    bmr: string;
    tdee: string;
    calculator: string;
    activityLevel: string;
    waterTracker: string;
    waterGoal: string;
    mealPlanner: string;
    slots: {
      breakfast: string;
      lunch: string;
      dinner: string;
      snack: string;
    };
    addFood: string;
    foodDatabase: string;
    createCustomFood: string;
    scanBarcode: string;
    barcodeLabel: string;
    barcodeNotFound: string;
    barcodeUnsupported: string;
    servings: string;
    foodName: string;
    servingLabel: string;
    emptySlot: string;
  };
  community: {
    title: string;
    subtitle: string;
    tabFeed: string;
    tabChallenges: string;
    tabGroups: string;
    tabLeaderboard: string;
    sharePlaceholder: string;
    sharePost: string;
    like: string;
    commentPlaceholder: string;
    follow: string;
    following: string;
    join: string;
    joined: string;
    createGroup: string;
    groupName: string;
    city: string;
    weeklyGoal: string;
    rank: string;
    athletes: string;
  };
  progress: {
    title: string;
    subtitle: string;
    weightEvolution: string;
    runningPerformance: string;
    caloriesBurned: string;
    workoutConsistency: string;
    trainingVolume: string;
    logWeight: string;
    currentWeight: string;
    targetWeight: string;
    avgPaceChart: string;
    totalWorkouts: string;
    avgDailyCalories: string;
    activeStreak: string;
    milestonesTitle: string;
  };
  profile: {
    title: string;
    subtitle: string;
    personalInfo: string;
    settingsTab: string;
    privacyTitle: string;
    visibility: string;
    public: string;
    friends: string;
    private: string;
    shareRoutes: string;
    hideStartEnd: string;
    voiceCoach: string;
    autoPause: string;
    name: string;
    bio: string;
    email: string;
    password: string;
    age: string;
    height: string;
    weight: string;
    targetWeight: string;
    gender: string;
    male: string;
    female: string;
    goal: string;
    goals: {
      muscle_gain: string;
      fat_loss: string;
      run_10k: string;
      endurance: string;
      general: string;
    };
    experience: string;
    experiences: {
      beginner: string;
      intermediate: string;
      advanced: string;
    };
    language: string;
    stepGoal: string;
    waterGoal: string;
    savedMessage: string;
    accountSection: string;
    createAccount: string;
    signIn: string;
    signOut: string;
    signedInAs: string;
    accountCreated: string;
    invalidCredentials: string;
    historyTitle: string;
    exportData: string;
    importData: string;
    importSuccess: string;
    importError: string;
    resetData: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    brand: 'ATHLETIX',
    nav: {
      home: 'الرئيسية',
      ai: 'المدرب AI',
      run: 'الجري 10K',
      gym: 'التمارين',
      nutrition: 'التغذية',
      community: 'المجتمع',
      progress: 'التقدم',
      profile: 'حسابي',
    },
    common: {
      save: 'حفظ', cancel: 'إلغاء', delete: 'حذف', edit: 'تعديل', close: 'إغلاق', add: 'إضافة',
      start: 'بدء', finish: 'إنهاء', pause: 'إيقاف مؤقت', resume: 'استكمال', reset: 'إعادة ضبط',
      all: 'الكل', search: 'بحث...', km: 'كم', min: 'دقيقة', sec: 'ث', kcal: 'سعرة', kg: 'كجم',
      cm: 'سم', ml: 'مل', days: 'أيام', week: 'الأسبوع', weeks: 'أسبوع', monthly: 'شهري',
      weekly: 'أسبوعي', today: 'اليوم', completed: 'مكتمل', noData: 'لا توجد بيانات بعد',
      perKm: 'د/كم', localStorageNotice: 'تُحفظ بياناتك محلياً على جهازك، وتُرسل طلبات المدرب الذكي فقط عبر الخادم الآمن.',
      confirm: 'تأكيد', level: 'المستوى', xp: 'XP', streak: 'سلسلة', favorites: 'المفضلة',
      notifications: 'الإشعارات', markAllRead: 'تحديد الكل كمقروء', darkMode: 'داكن', lightMode: 'فاتح',
    },
    home: {
      greeting: 'أهلاً بعودتك', dailySummary: 'ملخص النشاط اليومي', steps: 'الخطوات', stepGoal: 'الهدف اليومي',
      addSteps: '+500 خطوة', caloriesBurned: 'السعرات المحروقة', workoutTime: 'مدة التمرين',
      weeklyActivity: 'تقدم النشاط الأسبوعي', dailyMotivation: 'دافع اليوم', nextQuote: 'اقتباس آخر',
      quickWorkouts: 'وصول سريع للتمارين', todayCoachSession: 'جلسة المدرب لليوم',
      openCoach: 'خطة 10 كم', startRun: 'ابدأ الجري', viewAll: 'عرض الكل',
      dailyMissions: 'مهام اليوم (XP)', claim: 'استلام', claimed: 'تم الاستلام',
    },
    ai: {
      title: 'المدرب الذكي ATHLETIX AI',
      subtitle: 'خطط مخصصة، تحليل أداء، وإجابات فورية مبنية على بياناتك الحقيقية.',
      tabChat: 'محادثة المدرب', tabAnalysis: 'تحليل الأداء', tabPlan: 'توليد خطة',
      placeholder: 'اسأل مدربك عن خطة 10 كم، التغذية، التمارين أو الاستشفاء...', send: 'إرسال',
      clearChat: 'مسح المحادثة', analyzeBtn: 'تحليل أدائي الآن', analyzing: 'جارٍ التحليل...',
      generateBtn: 'إنشاء روتين مخصص', generating: 'جارٍ الإنشاء...', saveToGym: 'حفظ في تماريني',
      savedToGym: 'تم الحفظ في قائمة التمارين!', goalInputLabel: 'هدف الروتين', durationLabel: 'المدة (دقيقة)',
      strengths: 'نقاط القوة', improvements: 'فرص التطور', recoveryTips: 'نصائح الاستشفاء', weeklyFocus: 'تركيز الأسبوع',
      quickPrompts: [
        'كيف أرفع سرعتي نحو 10 كم دون إصابات؟',
        'ماذا أتناول قبل الجري الطويل؟',
        'اقترح تمرين تقوية أرجل للعدّائين',
        'أعطني رسالة تحفيزية لتمرين اليوم',
      ],
    },
    run: {
      title: 'الجري ومدرب 10 كم الاحترافي', tabCoach: 'مدرب 10 كم', tabTracker: 'تتبع GPS', tabRoutes: 'المسارات',
      coachHeading: 'مسارك الذكي نحو 10 كم', coachSub: 'برنامج متكيف مع إرهاقك وتقدمك وتقدير زمن الإنهاء.',
      editAssessment: 'تعديل التقييم', assessmentTitle: 'التقييم الأولي لخطة 10 كم',
      maxDistQ: 'أطول مسافة جري حالياً (كم)', paceQ: 'الوتيرة الحالية (ث/كم)', daysPerWeekQ: 'أيام التدريب أسبوعياً',
      experienceQ: 'الخبرة في الجري', expNew: 'مبتدئ', expReturning: 'عائد للجري', expRegular: 'منتظم',
      raceDateQ: 'تاريخ السباق', generatePlan: 'إنشاء الخطة', fitnessLevel: 'المستوى',
      readiness: 'الجاهزية لـ 10 كم', progressTo10k: 'التقدم نحو 10 كم', raceCountdown: 'العد التنازلي',
      daysLeft: 'يوم', est10kTime: 'الزمن المتوقع لـ 10 كم', achievements10k: 'إنجازات الجري',
      unlocked: 'مفتوح', locked: 'مغلق', celebrateTitle: 'مبروك! أكملت أول 10 كم!',
      celebrateBody: 'إنجاز رائع! التزامك أوصلك لخط النهاية.', smartAdvice: 'توجيه المدرب',
      recoveryNote: 'الاستشفاء', safetyWarning: 'تنبيه السلامة', selectWeek: 'الأسابيع',
      warmup: 'الإحماء', cooldown: 'التهدئة والإطالة', targetPace: 'الوتيرة المستهدفة',
      estDuration: 'المدة التقديرية', markDoneFeedback: 'إكمال وتقييم', feedbackTitle: 'تقييم ما بعد الجري',
      fatigueLabel: 'الإرهاق (1-5)', difficultyLabel: 'الصعوبة (1-5)', painQuestion: 'هل شعرت بألم؟',
      yes: 'نعم', no: 'لا', painArea: 'موضع الألم', painNotes: 'ملاحظات', submitFeedback: 'حفظ وتحديث الخطة',
      restDay: 'راحة',
      workoutTypes: { easy: 'خفيف', long: 'طويل', interval: 'متقطع', recovery: 'استشفائي', tempo: 'تيمبو', rest: 'راحة', race: 'سباق 10K' },
      trainingPlans: 'خطط التدريب (5K · 10K · 15K · نصف ماراثون)',
      gpsTracker: 'خريطة وتتبع GPS المباشر',
      gpsReady: 'اضغط بدء الجري لطلب إذن الموقع وتتبع المسار الحقيقي والانقسامات.',
      gpsTracking: 'جارٍ تتبع GPS المباشر',
      gpsWaiting: 'جارٍ انتظار إشارة GPS من جهازك...',
      gpsAutoPaused: 'توقف تلقائي (تم رصد توقف الحركة)',
      gpsUnsupported: 'الموقع غير متاح على هذا الجهاز — يمكنك استخدام التسجيل اليدوي للجري الداخلي.',
      voiceOn: 'الصوت مفعّل', voiceOff: 'الصوت متوقف', autoPauseOn: 'إيقاف تلقائي',
      speed: 'السرعة', accuracy: 'الدقة', splits: 'انقسامات الكيلومتر',
      saveRun: 'حفظ الجرية والمسار', discardRun: 'إلغاء', logManualRun: 'تسجيل يدوي',
      distance: 'المسافة', time: 'الوقت', avgPace: 'الوتيرة', calories: 'السعرات',
      personalRecords: 'الأرقام القياسية', best1k: 'أفضل 1K', best3k: 'أفضل 3K', best5k: 'أفضل 5K',
      best7k: 'أفضل 7K', best10k: 'أفضل 10K', longestRun: 'أطول جرية', runHistory: 'سجل الجريات',
      compareRuns: 'مقارنة جلستين', compareHint: 'اختر جلستين للمقارنة.', fasterBy: 'أسرع بـ',
      longerBy: 'أطول بـ', weeklyStats: 'إحصائيات الجري', totalKm: 'الإجمالي', runsCount: 'الجلسات',
      noRuns: 'لا توجد جريات مسجلة.', savedRoutes: 'المسارات المحفوظة', noRoutes: 'لم تحفظ مسارات GPS بعد.',
      shareRoute: 'مشاركة للمجتمع',
    },
    gym: {
      title: 'النادي المتقدم والتمارين', subtitle: 'مكتبة التمارين، الأوزان القياسية، الجدول الأسبوعي، ومؤقت الراحة.',
      programs: 'البرامج', exercises: 'التمارين', schedule: 'الجدول الأسبوعي', prs: 'أرقامي القياسية',
      createCustom: 'روتين مخصص',
      categories: { all: 'الكل', muscle: 'تضخيم', fat_loss: 'حرق دهون', full_body: 'جسم كامل', custom: 'مخصصة', favorites: 'المفضلة' },
      muscles: { all: 'الكل', chest: 'الصدر', back: 'الظهر', shoulders: 'الأكتاف', arms: 'الذراعان', legs: 'الأرجل', abs: 'البطن' },
      sets: 'مجموعات', reps: 'تكرارات', rest: 'راحة', startWorkout: 'بدء التمرين',
      activeWorkout: 'التمرين النشط', restTimer: 'الراحة', skipRest: 'تخطي', add15s: '+15ث',
      completeSet: 'تم', finishWorkout: 'إنهاء وحفظ', workoutSaved: 'تم حفظ التمرين وتحديث الأرقام القياسية!',
      instructions: 'طريقة الأداء', equipment: 'الأداة', customName: 'الاسم', customDesc: 'الوصف',
      selectExercises: 'اختر التمارين', saveRoutine: 'حفظ الروتين', noCustom: 'لا توجد روتينات مخصصة.',
      weightKgLabel: 'كجم', newPr: 'رقم قياسي جديد!',
    },
    nutrition: {
      title: 'التغذية والباركود', subtitle: 'حاسبة السعرات، الماكروز، مخطط الوجبات، ومسح الباركود.',
      planModes: { cut: 'تنشيف', maintain: 'ثبات', bulk: 'تضخيم' },
      dailyCalories: 'الهدف اليومي', consumed: 'المتناول', remaining: 'المتبقي',
      protein: 'بروتين', carbs: 'كربوهيدرات', fat: 'دهون', bmr: 'الأيض الأساسي', tdee: 'الاستهلاك الكلي',
      calculator: 'الحاسبة', activityLevel: 'النشاط', waterTracker: 'متتبع الماء', waterGoal: 'الهدف',
      mealPlanner: 'مخطط الوجبات', slots: { breakfast: 'الفطور', lunch: 'الغداء', dinner: 'العشاء', snack: 'سناك' },
      addFood: 'إضافة طعام', foodDatabase: 'قاعدة الأطعمة', createCustomFood: 'طعام مخصص',
      scanBarcode: 'مسح باركود', barcodeLabel: 'أدخل أو امسح رقم الباركود',
      barcodeNotFound: 'الباركود غير موجود في القاعدة الحالية — يمكنك إضافته كطعام مخصص.',
      barcodeUnsupported: 'الكاميرا أو قارئ الباركود غير مدعوم هنا — استخدم الإدخال اليدوي.',
      servings: 'الحصص', foodName: 'اسم الطعام', servingLabel: 'حجم الحصة', emptySlot: 'لا توجد وجبات.',
    },
    community: {
      title: 'مجتمع ATHLETIX الرياضي', subtitle: 'شارك إنجازاتك، نافس في التحديات، وانضم لمجموعات الجري.',
      tabFeed: 'النشاط', tabChallenges: 'التحديات', tabGroups: 'المجموعات', tabLeaderboard: 'المتصدرون',
      sharePlaceholder: 'شارك تمرينك أو هدفك اليوم مع المجتمع...', sharePost: 'نشر',
      like: 'إعجاب', commentPlaceholder: 'اكتب تعليقاً...', follow: 'متابعة', following: 'تتابعه',
      join: 'انضمام', joined: 'مشترك', createGroup: 'إنشاء مجموعة', groupName: 'اسم المجموعة',
      city: 'المدينة', weeklyGoal: 'الهدف الأسبوعي (كم)', rank: 'الترتيب', athletes: 'الرياضيون',
    },
    progress: {
      title: 'الإحصائيات والتحليلات', subtitle: 'رسوم تفاعلية للوزن، المسافات، الوتيرة، الحجم التدريبي والسعرات.',
      weightEvolution: 'تطور الوزن', runningPerformance: 'تطور وتيرة الجري', caloriesBurned: 'السعرات المحروقة',
      workoutConsistency: 'الالتزام الأسبوعي', trainingVolume: 'الحجم التدريبي (كجم)', logWeight: 'تسجيل وزن',
      currentWeight: 'الوزن الحالي', targetWeight: 'الهدف', avgPaceChart: 'د/كم', totalWorkouts: 'التمارين',
      avgDailyCalories: 'متوسط السعرات', activeStreak: 'أيام النشاط', milestonesTitle: 'الميداليات والشارات',
    },
    profile: {
      title: 'الملف الشخصي والإعدادات', subtitle: 'المظهر، اللغة، الخصوصية، النسخ الاحتياطي والحساب.',
      personalInfo: 'البيانات الشخصية', settingsTab: 'الإعدادات والخصوصية',
      privacyTitle: 'إعدادات الخصوصية والنظام', visibility: 'ظهور الملف الشخصي',
      public: 'عام', friends: 'المتابَعون فقط', private: 'خاص',
      shareRoutes: 'السماح بمشاركة مسارات الجري', hideStartEnd: 'إخفاء نقطة البداية والنهاية للخصوصية',
      voiceCoach: 'التنبيهات الصوتية أثناء الجري', autoPause: 'الإيقاف التلقائي لـ GPS',
      name: 'الاسم الكامل', bio: 'نبذة رياضية', email: 'البريد', password: 'كلمة المرور',
      age: 'العمر', height: 'الطول (سم)', weight: 'الوزن (كجم)', targetWeight: 'الوزن المستهدف',
      gender: 'الجنس', male: 'ذكر', female: 'أنثى', goal: 'الهدف',
      goals: { muscle_gain: 'بناء العضلات', fat_loss: 'حرق الدهون', run_10k: 'سباق 10 كم', endurance: 'التحمل', general: 'لياقة عامة' },
      experience: 'المستوى', experiences: { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' },
      language: 'اللغة', stepGoal: 'هدف الخطوات', waterGoal: 'هدف الماء (مل)',
      savedMessage: 'تم الحفظ بنجاح.', accountSection: 'الحساب المحلي', createAccount: 'إنشاء حساب',
      signIn: 'تسجيل دخول', signOut: 'خروج', signedInAs: 'الحساب النشط:',
      accountCreated: 'تم إنشاء الحساب.', invalidCredentials: 'بيانات غير صحيحة.',
      historyTitle: 'السجل المحفوظ', exportData: 'تصدير نسخة (JSON)',
      importData: 'استعادة نسخة (JSON)', importSuccess: 'تم استعادة البيانات!', importError: 'ملف غير صالح.',
      resetData: 'إعادة ضبط البيانات',
    },
  },
  en: {
    brand: 'ATHLETIX',
    nav: {
      home: 'Home',
      ai: 'AI Coach',
      run: 'Run 10K',
      gym: 'Gym',
      nutrition: 'Nutrition',
      community: 'Community',
      progress: 'Analytics',
      profile: 'Profile',
    },
    common: {
      save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', close: 'Close', add: 'Add',
      start: 'Start', finish: 'Finish', pause: 'Pause', resume: 'Resume', reset: 'Reset',
      all: 'All', search: 'Search...', km: 'km', min: 'min', sec: 's', kcal: 'kcal', kg: 'kg',
      cm: 'cm', ml: 'ml', days: 'days', week: 'Week', weeks: 'weeks', monthly: 'Monthly',
      weekly: 'Weekly', today: 'Today', completed: 'Done', noData: 'No data yet',
      perKm: '/km', localStorageNotice: 'Your data stays local on this device. AI Coach requests run securely through the server.',
      confirm: 'Confirm', level: 'Level', xp: 'XP', streak: 'Streak', favorites: 'Favorites',
      notifications: 'Notifications', markAllRead: 'Mark all read', darkMode: 'Dark', lightMode: 'Light',
    },
    home: {
      greeting: 'Welcome back', dailySummary: 'Daily Activity Summary', steps: 'Steps', stepGoal: 'Daily goal',
      addSteps: '+500 steps', caloriesBurned: 'Calories Burned', workoutTime: 'Workout Time',
      weeklyActivity: 'Weekly Activity Progress', dailyMotivation: 'Daily Motivation', nextQuote: 'Next quote',
      quickWorkouts: 'Quick Access Workouts', todayCoachSession: 'Today’s Coach Session',
      openCoach: '10K Plan', startRun: 'Start Run', viewAll: 'View all',
      dailyMissions: 'Daily Missions (XP)', claim: 'Claim', claimed: 'Claimed',
    },
    ai: {
      title: 'ATHLETIX AI Personal Trainer',
      subtitle: 'Tailored training plans, live performance analysis, and coaching grounded in your real metrics.',
      tabChat: 'Coach Chat', tabAnalysis: 'Analysis', tabPlan: 'Plan Builder',
      placeholder: 'Ask about your 10K pace, strength workouts, nutrition, or recovery...', send: 'Send',
      clearChat: 'Clear', analyzeBtn: 'Analyze My Performance', analyzing: 'Analyzing...',
      generateBtn: 'Generate Routine', generating: 'Generating...', saveToGym: 'Save to Gym',
      savedToGym: 'Saved to your custom workouts!', goalInputLabel: 'Target Goal', durationLabel: 'Duration (min)',
      strengths: 'Strengths', improvements: 'Focus Areas', recoveryTips: 'Recovery Tips', weeklyFocus: 'Weekly Focus',
      quickPrompts: [
        'How can I shave 3 minutes off my 10K safely?',
        'What should I eat before a long run?',
        'Suggest a leg-strength session for runners',
        'Give me motivation for today’s workout',
      ],
    },
    run: {
      title: 'Running & Pro 10K Coach', tabCoach: '10K Coach', tabTracker: 'Live GPS', tabRoutes: 'Routes',
      coachHeading: 'Your Smart Path to 10K', coachSub: 'Adaptive 8–12 week program with finish-time prediction.',
      editAssessment: 'Edit Assessment', assessmentTitle: 'Initial 10K Assessment',
      maxDistQ: 'Current longest run (km)', paceQ: 'Current pace (sec/km)', daysPerWeekQ: 'Days per week',
      experienceQ: 'Running experience', expNew: 'Beginner', expReturning: 'Returning', expRegular: 'Regular',
      raceDateQ: 'Target race date', generatePlan: 'Generate Plan', fitnessLevel: 'Level',
      readiness: '10K Readiness', progressTo10k: 'Progress to 10 km', raceCountdown: 'Countdown',
      daysLeft: 'days', est10kTime: 'Est. 10K Finish', achievements10k: 'Running Badges',
      unlocked: 'Unlocked', locked: 'Locked', celebrateTitle: 'Congratulations! 10K Complete!',
      celebrateBody: 'Your discipline brought you across the full 10 kilometers.', smartAdvice: 'Coach Advice',
      recoveryNote: 'Recovery', safetyWarning: 'Safety Alert', selectWeek: 'Weeks',
      warmup: 'Warm-up', cooldown: 'Cool-down', targetPace: 'Target Pace',
      estDuration: 'Duration', markDoneFeedback: 'Complete & Feedback', feedbackTitle: 'Post-Run Feedback',
      fatigueLabel: 'Fatigue (1–5)', difficultyLabel: 'Difficulty (1–5)', painQuestion: 'Any pain?',
      yes: 'Yes', no: 'No', painArea: 'Location', painNotes: 'Notes', submitFeedback: 'Save & Adapt',
      restDay: 'Rest',
      workoutTypes: { easy: 'Easy', long: 'Long', interval: 'Intervals', recovery: 'Recovery', tempo: 'Tempo', rest: 'Rest', race: '10K Race' },
      trainingPlans: 'Plans (5K · 10K · 15K · Half-Marathon)',
      gpsTracker: 'Live GPS Map & Tracker',
      gpsReady: 'Press Start to request location permission and track real GPS splits & route.',
      gpsTracking: 'Recording real GPS signal',
      gpsWaiting: 'Waiting for GPS lock from your device...',
      gpsAutoPaused: 'Auto-paused (movement stopped)',
      gpsUnsupported: 'Location unavailable on this device — use Manual Log for indoor treadmill runs.',
      voiceOn: 'Voice On', voiceOff: 'Voice Off', autoPauseOn: 'Auto-Pause',
      speed: 'Speed', accuracy: 'Accuracy', splits: 'Kilometer Splits',
      saveRun: 'Save Run & Route', discardRun: 'Discard', logManualRun: 'Manual Log',
      distance: 'Distance', time: 'Time', avgPace: 'Avg Pace', calories: 'Calories',
      personalRecords: 'Personal Records', best1k: 'Best 1K', best3k: 'Best 3K', best5k: 'Best 5K',
      best7k: 'Best 7K', best10k: 'Best 10K', longestRun: 'Longest', runHistory: 'Run History',
      compareRuns: 'Compare Sessions', compareHint: 'Select 2 runs to compare.', fasterBy: 'faster by',
      longerBy: 'longer by', weeklyStats: 'Weekly Stats', totalKm: 'Total', runsCount: 'Runs',
      noRuns: 'No runs logged yet.', savedRoutes: 'Saved GPS Routes', noRoutes: 'No GPS routes saved yet.',
      shareRoute: 'Share to Feed',
    },
    gym: {
      title: 'Advanced Gym System', subtitle: 'Exercise library, progressive overload PRs, weekly schedule, and rest timer.',
      programs: 'Programs', exercises: 'Exercises', schedule: 'Schedule', prs: 'Gym PRs',
      createCustom: 'Custom Routine',
      categories: { all: 'All', muscle: 'Muscle', fat_loss: 'Fat Loss', full_body: 'Full Body', custom: 'Custom', favorites: 'Favorites' },
      muscles: { all: 'All', chest: 'Chest', back: 'Back', shoulders: 'Shoulders', arms: 'Arms', legs: 'Legs', abs: 'Abs' },
      sets: 'sets', reps: 'reps', rest: 'rest', startWorkout: 'Start',
      activeWorkout: 'Active Workout', restTimer: 'Rest', skipRest: 'Skip', add15s: '+15s',
      completeSet: 'Done', finishWorkout: 'Finish & Save', workoutSaved: 'Workout saved and PRs updated!',
      instructions: 'Form Guide', equipment: 'Equipment', customName: 'Name', customDesc: 'Description',
      selectExercises: 'Select Exercises', saveRoutine: 'Save Routine', noCustom: 'No custom routines yet.',
      weightKgLabel: 'kg', newPr: 'New PR!',
    },
    nutrition: {
      title: 'Nutrition & Barcode', subtitle: 'Calorie calculator, macros, meal planner, and barcode lookup.',
      planModes: { cut: 'Cut', maintain: 'Maintain', bulk: 'Bulk' },
      dailyCalories: 'Daily Target', consumed: 'Consumed', remaining: 'Remaining',
      protein: 'Protein', carbs: 'Carbs', fat: 'Fat', bmr: 'BMR', tdee: 'TDEE',
      calculator: 'Calculator', activityLevel: 'Activity', waterTracker: 'Hydration', waterGoal: 'Goal',
      mealPlanner: 'Meal Planner', slots: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snacks' },
      addFood: 'Add Food', foodDatabase: 'Food Database', createCustomFood: 'Custom Food',
      scanBarcode: 'Scan Barcode', barcodeLabel: 'Scan or enter barcode number',
      barcodeNotFound: 'Barcode not found in database — add it as a custom food.',
      barcodeUnsupported: 'Camera barcode scanning unsupported here — enter barcode manually.',
      servings: 'Servings', foodName: 'Food Name', servingLabel: 'Serving', emptySlot: 'No foods logged.',
    },
    community: {
      title: 'ATHLETIX Community', subtitle: 'Share workouts, join running groups, compete in challenges & leaderboards.',
      tabFeed: 'Feed', tabChallenges: 'Challenges', tabGroups: 'Groups', tabLeaderboard: 'Leaderboard',
      sharePlaceholder: 'Share your workout, route, or milestone...', sharePost: 'Post',
      like: 'Like', commentPlaceholder: 'Add a comment...', follow: 'Follow', following: 'Following',
      join: 'Join', joined: 'Joined', createGroup: 'Create Group', groupName: 'Group Name',
      city: 'City', weeklyGoal: 'Weekly Goal (km)', rank: 'Rank', athletes: 'Athletes',
    },
    progress: {
      title: 'Statistics & Analytics', subtitle: 'Interactive charts for weight, distance, pace, volume, and calories.',
      weightEvolution: 'Weight Evolution', runningPerformance: 'Pace Trend', caloriesBurned: 'Calories Burned',
      workoutConsistency: 'Consistency', trainingVolume: 'Training Volume (kg)', logWeight: 'Log Weight',
      currentWeight: 'Current Weight', targetWeight: 'Target', avgPaceChart: 'min/km', totalWorkouts: 'Workouts',
      avgDailyCalories: 'Avg Calories', activeStreak: 'Active Days', milestonesTitle: 'Badges & Medals',
    },
    profile: {
      title: 'Profile & Settings', subtitle: 'Theme, language, privacy controls, backup/recovery, and account.',
      personalInfo: 'Personal Info', settingsTab: 'Settings & Privacy',
      privacyTitle: 'Preferences & Privacy', visibility: 'Profile Visibility',
      public: 'Public', friends: 'Following Only', private: 'Private',
      shareRoutes: 'Allow sharing running routes', hideStartEnd: 'Hide route start/end zone',
      voiceCoach: 'Voice cues during running', autoPause: 'Auto-pause GPS when stopped',
      name: 'Full Name', bio: 'Athlete Bio', email: 'Email', password: 'Password',
      age: 'Age', height: 'Height (cm)', weight: 'Weight (kg)', targetWeight: 'Target Weight',
      gender: 'Gender', male: 'Male', female: 'Female', goal: 'Goal',
      goals: { muscle_gain: 'Muscle Gain', fat_loss: 'Fat Loss', run_10k: '10K Race', endurance: 'Endurance', general: 'General Fitness' },
      experience: 'Level', experiences: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
      language: 'Language', stepGoal: 'Daily Step Goal', waterGoal: 'Water Goal (ml)',
      savedMessage: 'Saved successfully.', accountSection: 'Local Account', createAccount: 'Create Account',
      signIn: 'Sign In', signOut: 'Sign Out', signedInAs: 'Active account:',
      accountCreated: 'Account created.', invalidCredentials: 'Invalid credentials.',
      historyTitle: 'Saved History', exportData: 'Export Backup (JSON)',
      importData: 'Restore Backup (JSON)', importSuccess: 'Backup restored!', importError: 'Invalid backup file.',
      resetData: 'Reset Data',
    },
  },
  fr: {
    brand: 'ATHLETIX',
    nav: {
      home: 'Accueil',
      ai: 'Coach IA',
      run: 'Course 10K',
      gym: 'Salle',
      nutrition: 'Nutrition',
      community: 'Communauté',
      progress: 'Analyses',
      profile: 'Profil',
    },
    common: {
      save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer', edit: 'Modifier', close: 'Fermer', add: 'Ajouter',
      start: 'Démarrer', finish: 'Terminer', pause: 'Pause', resume: 'Reprendre', reset: 'Réinitialiser',
      all: 'Tout', search: 'Rechercher...', km: 'km', min: 'min', sec: 's', kcal: 'kcal', kg: 'kg',
      cm: 'cm', ml: 'ml', days: 'jours', week: 'Semaine', weeks: 'semaines', monthly: 'Mensuel',
      weekly: 'Hebdo', today: "Aujourd'hui", completed: 'Terminé', noData: 'Aucune donnée',
      perKm: '/km', localStorageNotice: 'Données stockées localement. Les requêtes IA passent par le serveur sécurisé.',
      confirm: 'Confirmer', level: 'Niveau', xp: 'XP', streak: 'Série', favorites: 'Favoris',
      notifications: 'Notifications', markAllRead: 'Tout lire', darkMode: 'Sombre', lightMode: 'Clair',
    },
    home: {
      greeting: 'Bon retour', dailySummary: 'Résumé quotidien', steps: 'Pas', stepGoal: 'Objectif',
      addSteps: '+500 pas', caloriesBurned: 'Calories brûlées', workoutTime: 'Temps actif',
      weeklyActivity: 'Activité hebdomadaire', dailyMotivation: 'Motivation', nextQuote: 'Autre citation',
      quickWorkouts: 'Séances rapides', todayCoachSession: 'Séance du coach',
      openCoach: 'Plan 10 km', startRun: 'Courir', viewAll: 'Tout voir',
      dailyMissions: 'Missions du jour (XP)', claim: 'Récupérer', claimed: 'Récupéré',
    },
    ai: {
      title: 'Coach Personnel IA ATHLETIX',
      subtitle: 'Plans sur mesure, analyse de performance et réponses basées sur vos vraies données.',
      tabChat: 'Chat Coach', tabAnalysis: 'Analyse', tabPlan: 'Générateur',
      placeholder: 'Posez une question sur votre 10 km, musculation ou nutrition...', send: 'Envoyer',
      clearChat: 'Effacer', analyzeBtn: 'Analyser mes progrès', analyzing: 'Analyse...',
      generateBtn: 'Générer une séance', generating: 'Création...', saveToGym: 'Sauvegarder',
      savedToGym: 'Ajouté à vos séances !', goalInputLabel: 'Objectif', durationLabel: 'Durée (min)',
      strengths: 'Points forts', improvements: 'Axes de progrès', recoveryTips: 'Récupération', weeklyFocus: 'Objectif semaine',
      quickPrompts: [
        'Comment améliorer mon chrono sur 10 km ?',
        'Que manger avant une sortie longue ?',
        'Propose une séance jambes pour coureurs',
        'Motive-moi pour ma séance du jour',
      ],
    },
    run: {
      title: 'Course & Coach Pro 10 km', tabCoach: 'Coach 10 km', tabTracker: 'GPS Direct', tabRoutes: 'Parcours',
      coachHeading: 'Route vers les 10 km', coachSub: 'Plan adaptatif avec estimation du temps final.',
      editAssessment: 'Évaluation', assessmentTitle: 'Bilan initial 10 km',
      maxDistQ: 'Distance max actuelle (km)', paceQ: 'Allure actuelle (sec/km)', daysPerWeekQ: 'Jours / semaine',
      experienceQ: 'Expérience', expNew: 'Débutant', expReturning: 'Reprise', expRegular: 'Régulier',
      raceDateQ: 'Date de course', generatePlan: 'Générer le plan', fitnessLevel: 'Niveau',
      readiness: 'Préparation 10 km', progressTo10k: 'Progression 10 km', raceCountdown: 'Compte à rebours',
      daysLeft: 'jours', est10kTime: 'Temps 10 km estimé', achievements10k: 'Badges course',
      unlocked: 'Débloqué', locked: 'Verrouillé', celebrateTitle: 'Bravo ! 10 km accomplis !',
      celebrateBody: 'Votre régularité vous a conduit jusqu’au bout.', smartAdvice: 'Conseil coach',
      recoveryNote: 'Récupération', safetyWarning: 'Alerte sécurité', selectWeek: 'Semaines',
      warmup: 'Échauffement', cooldown: 'Retour au calme', targetPace: 'Allure cible',
      estDuration: 'Durée', markDoneFeedback: 'Valider & ressenti', feedbackTitle: 'Ressenti',
      fatigueLabel: 'Fatigue (1–5)', difficultyLabel: 'Difficulté (1–5)', painQuestion: 'Douleur ?',
      yes: 'Oui', no: 'Non', painArea: 'Zone', painNotes: 'Notes', submitFeedback: 'Enregistrer',
      restDay: 'Repos',
      workoutTypes: { easy: 'Facile', long: 'Long', interval: 'Fractionné', recovery: 'Récup', tempo: 'Tempo', rest: 'Repos', race: '10 km' },
      trainingPlans: 'Plans (5K · 10K · 15K · Semi-Marathon)',
      gpsTracker: 'Carte & Suivi GPS en direct',
      gpsReady: 'Touchez Démarrer pour activer le GPS réel et suivre vos splits.',
      gpsTracking: 'Enregistrement GPS réel',
      gpsWaiting: 'Recherche du signal GPS...',
      gpsAutoPaused: 'Pause automatique (arrêt détecté)',
      gpsUnsupported: 'GPS indisponible — utilisez l’ajout manuel pour le tapis.',
      voiceOn: 'Voix active', voiceOff: 'Voix coupée', autoPauseOn: 'Pause auto',
      speed: 'Vitesse', accuracy: 'Précision', splits: 'Temps au km',
      saveRun: 'Enregistrer', discardRun: 'Annuler', logManualRun: 'Ajout manuel',
      distance: 'Distance', time: 'Temps', avgPace: 'Allure', calories: 'Calories',
      personalRecords: 'Records personnels', best1k: '1K', best3k: '3K', best5k: '5K',
      best7k: '7K', best10k: '10K', longestRun: 'Plus longue', runHistory: 'Historique',
      compareRuns: 'Comparer', compareHint: 'Sélectionnez 2 sorties.', fasterBy: 'plus rapide de',
      longerBy: 'plus longue de', weeklyStats: 'Stats hebdo', totalKm: 'Total', runsCount: 'Sorties',
      noRuns: 'Aucune sortie.', savedRoutes: 'Parcours GPS enregistrés', noRoutes: 'Aucun parcours enregistré.',
      shareRoute: 'Partager',
    },
    gym: {
      title: 'Salle & Entraînement Pro', subtitle: 'Exercices, surcharge progressive, planning et minuteur.',
      programs: 'Programmes', exercises: 'Exercices', schedule: 'Planning', prs: 'Records',
      createCustom: 'Créer séance',
      categories: { all: 'Tout', muscle: 'Muscle', fat_loss: 'Sèche', full_body: 'Full Body', custom: 'Perso', favorites: 'Favoris' },
      muscles: { all: 'Tout', chest: 'Pectoraux', back: 'Dos', shoulders: 'Épaules', arms: 'Bras', legs: 'Jambes', abs: 'Abdos' },
      sets: 'séries', reps: 'rép.', rest: 'repos', startWorkout: 'Lancer',
      activeWorkout: 'Séance active', restTimer: 'Repos', skipRest: 'Passer', add15s: '+15s',
      completeSet: 'Fait', finishWorkout: 'Terminer', workoutSaved: 'Séance et records enregistrés !',
      instructions: 'Exécution', equipment: 'Matériel', customName: 'Nom', customDesc: 'Description',
      selectExercises: 'Choisir exercices', saveRoutine: 'Enregistrer', noCustom: 'Aucune séance perso.',
      weightKgLabel: 'kg', newPr: 'Nouveau PR !',
    },
    nutrition: {
      title: 'Nutrition & Code-barres', subtitle: 'Calculateur, macros, repas et scan code-barres.',
      planModes: { cut: 'Sèche', maintain: 'Maintien', bulk: 'Masse' },
      dailyCalories: 'Objectif', consumed: 'Consommé', remaining: 'Restant',
      protein: 'Protéines', carbs: 'Glucides', fat: 'Lipides', bmr: 'MB', tdee: 'DET',
      calculator: 'Calculateur', activityLevel: 'Activité', waterTracker: 'Hydratation', waterGoal: 'Objectif',
      mealPlanner: 'Repas', slots: { breakfast: 'Petit-déj', lunch: 'Déjeuner', dinner: 'Dîner', snack: 'Collation' },
      addFood: 'Ajouter', foodDatabase: 'Base alimentaire', createCustomFood: 'Aliment perso',
      scanBarcode: 'Scanner', barcodeLabel: 'Scanner ou saisir le code-barres',
      barcodeNotFound: 'Code introuvable — ajoutez-le manuellement.',
      barcodeUnsupported: 'Caméra non prise en charge — saisissez le code.',
      servings: 'Portions', foodName: 'Aliment', servingLabel: 'Portion', emptySlot: 'Aucun aliment.',
    },
    community: {
      title: 'Communauté ATHLETIX', subtitle: 'Partagez vos séances, rejoignez des groupes et défis.',
      tabFeed: 'Fil', tabChallenges: 'Défis', tabGroups: 'Groupes', tabLeaderboard: 'Classement',
      sharePlaceholder: 'Partagez votre entraînement...', sharePost: 'Publier',
      like: "J'aime", commentPlaceholder: 'Commenter...', follow: 'Suivre', following: 'Suivi',
      join: 'Rejoindre', joined: 'Membre', createGroup: 'Nouveau groupe', groupName: 'Nom du groupe',
      city: 'Ville', weeklyGoal: 'Objectif hebdo (km)', rank: 'Rang', athletes: 'Athlètes',
    },
    progress: {
      title: 'Statistiques & Analyses', subtitle: 'Graphiques interactifs : poids, allure, volume et calories.',
      weightEvolution: 'Évolution du poids', runningPerformance: 'Allure', caloriesBurned: 'Calories',
      workoutConsistency: 'Régularité', trainingVolume: 'Volume soulevé (kg)', logWeight: 'Ajouter poids',
      currentWeight: 'Poids actuel', targetWeight: 'Cible', avgPaceChart: 'min/km', totalWorkouts: 'Séances',
      avgDailyCalories: 'Calories moy.', activeStreak: 'Jours actifs', milestonesTitle: 'Badges & Médailles',
    },
    profile: {
      title: 'Profil & Paramètres', subtitle: 'Thème, langue, confidentialité, sauvegarde et compte.',
      personalInfo: 'Infos perso', settingsTab: 'Paramètres & Confidentialité',
      privacyTitle: 'Préférences & Confidentialité', visibility: 'Visibilité',
      public: 'Public', friends: 'Abonnés', private: 'Privé',
      shareRoutes: 'Partager mes parcours', hideStartEnd: 'Masquer départ/arrivée',
      voiceCoach: 'Coach vocal en course', autoPause: 'Pause auto GPS',
      name: 'Nom complet', bio: 'Bio', email: 'E-mail', password: 'Mot de passe',
      age: 'Âge', height: 'Taille (cm)', weight: 'Poids (kg)', targetWeight: 'Cible',
      gender: 'Sexe', male: 'Homme', female: 'Femme', goal: 'Objectif',
      goals: { muscle_gain: 'Muscle', fat_loss: 'Sèche', run_10k: '10 km', endurance: 'Endurance', general: 'Forme' },
      experience: 'Niveau', experiences: { beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé' },
      language: 'Langue', stepGoal: 'Objectif pas', waterGoal: 'Objectif eau (ml)',
      savedMessage: 'Enregistré.', accountSection: 'Compte local', createAccount: 'Créer compte',
      signIn: 'Connexion', signOut: 'Déconnexion', signedInAs: 'Actif :',
      accountCreated: 'Compte créé.', invalidCredentials: 'Identifiants invalides.',
      historyTitle: 'Historique', exportData: 'Exporter (JSON)',
      importData: 'Restaurer (JSON)', importSuccess: 'Données restaurées !', importError: 'Fichier invalide.',
      resetData: 'Réinitialiser',
    },
  },
};
