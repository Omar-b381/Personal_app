// نظام توليد عروض المشاريع — إعدادات المنصات وقوالب المشاريع وبناة البرومبتات

/**
 * إعدادات المنصات المدعومة
 */
const PLATFORM_CONFIGS = {
  mostaql: {
    name: 'مستقل',
    language: 'ar',
    tone: 'احترافي ورسمي مع لمسة ودية — يعكس خبرة ومصداقية',
    maxLength: 3000,
    currency: 'USD',
    tips: [
      'ابدأ بذكر فهمك للمشروع بكلماتك الخاصة لإظهار أنك قرأت التفاصيل',
      'اذكر مشاريع مشابهة أنجزتها سابقاً مع نتائج قابلة للقياس',
      'حدد خطوات العمل بوضوح مع جدول زمني',
      'اعرض سعراً تنافسياً مع توضيح القيمة المقدمة',
      'اختم بدعوة للتواصل وسؤال ذكي عن المشروع'
    ],
    structure: ['تحية وافتتاحية', 'فهم المشروع', 'المنهجية', 'الخبرات المشابهة', 'الجدول الزمني', 'التسعير', 'الختام']
  },
  upwork: {
    name: 'Upwork',
    language: 'en',
    tone: 'Professional yet personable — confident without being arrogant',
    maxLength: 5000,
    currency: 'USD',
    tips: [
      'Start with a strong hook that addresses the client\'s pain point directly',
      'Mention specific, relevant experience with measurable results',
      'Include keywords from the job post to show alignment',
      'Propose a clear approach with milestones',
      'End with a question that encourages the client to respond',
      'Keep it concise — clients review dozens of proposals'
    ],
    structure: ['Hook/Opening', 'Understanding', 'Approach & Methodology', 'Relevant Experience', 'Timeline & Milestones', 'Pricing', 'Call to Action']
  },
  khamsat: {
    name: 'خمسات',
    language: 'ar',
    tone: 'بسيط ومباشر ومشجع — يناسب المشاريع الصغيرة والمتوسطة',
    maxLength: 1500,
    currency: 'USD',
    tips: [
      'كن مباشراً في عرض ما ستقدمه بالضبط',
      'حدد المخرجات النهائية بوضوح (deliverables)',
      'اذكر وقت التسليم المتوقع',
      'وضّح ما يشمله السعر وما لا يشمله',
      'استخدم لغة بسيطة تناسب جميع العملاء'
    ],
    structure: ['ما سأقدمه', 'المخرجات', 'المدة', 'السعر', 'ملاحظات']
  }
};

/**
 * قوالب المشاريع الشائعة في علم البيانات
 */
const PROJECT_TEMPLATES = {
  data_analysis: {
    name: 'تحليل بيانات',
    nameEn: 'Data Analysis',
    icon: '📊',
    description: 'تحليل استكشافي وإحصائي للبيانات مع تقارير ورؤى عملية',
    typicalDuration: '3-7 أيام',
    typicalPriceRange: { min: 100, max: 500 },
    deliverables: ['تقرير تحليلي شامل', 'لوحة بيانات تفاعلية', 'توصيات عملية', 'الكود المصدري'],
    tools: ['Python (Pandas, NumPy)', 'Jupyter Notebook', 'Matplotlib/Seaborn/Plotly'],
    steps: ['فهم البيانات والأهداف', 'تنظيف البيانات', 'تحليل استكشافي (EDA)', 'تحليل إحصائي', 'تصور البيانات', 'كتابة التقرير والتوصيات']
  },
  ml_model: {
    name: 'نموذج تعلم آلة',
    nameEn: 'Machine Learning Model',
    icon: '🤖',
    description: 'بناء وتدريب نموذج ML للتنبؤ أو التصنيف أو التوصية',
    typicalDuration: '7-21 يوم',
    typicalPriceRange: { min: 300, max: 2000 },
    deliverables: ['نموذج مدرب وجاهز', 'تقرير الأداء والمقاييس', 'API للتكامل (اختياري)', 'الكود والتوثيق'],
    tools: ['Python (Scikit-learn, XGBoost, TensorFlow/PyTorch)', 'MLflow', 'FastAPI'],
    steps: ['تحليل المتطلبات', 'جمع وتنظيف البيانات', 'هندسة الميزات', 'تجربة خوارزميات متعددة', 'ضبط المعاملات', 'التقييم والتحقق', 'النشر']
  },
  dashboard: {
    name: 'لوحة بيانات تفاعلية',
    nameEn: 'Interactive Dashboard',
    icon: '📈',
    description: 'تصميم وبناء لوحة بيانات تفاعلية لمتابعة المؤشرات الرئيسية',
    typicalDuration: '5-14 يوم',
    typicalPriceRange: { min: 200, max: 1000 },
    deliverables: ['لوحة بيانات تفاعلية', 'توثيق المؤشرات', 'تدريب على الاستخدام'],
    tools: ['Power BI', 'Tableau', 'Streamlit', 'Plotly Dash'],
    steps: ['فهم المؤشرات المطلوبة', 'تصميم الواجهة', 'ربط مصادر البيانات', 'بناء التصورات', 'إضافة التفاعلية والفلاتر', 'الاختبار والتسليم']
  },
  scraping: {
    name: 'استخراج بيانات من الويب',
    nameEn: 'Web Scraping',
    icon: '🕷️',
    description: 'جمع واستخراج بيانات من مواقع الإنترنت وتنظيمها',
    typicalDuration: '2-7 أيام',
    typicalPriceRange: { min: 50, max: 400 },
    deliverables: ['سكريبت الاستخراج', 'البيانات المستخرجة (CSV/JSON/Excel)', 'توثيق الاستخدام'],
    tools: ['Python (BeautifulSoup, Scrapy, Selenium)', 'Requests'],
    steps: ['تحليل الموقع المستهدف', 'تصميم استراتيجية الاستخراج', 'كتابة الكود', 'التعامل مع الحماية', 'تنظيف البيانات', 'التسليم والتوثيق']
  },
  nlp_arabic: {
    name: 'معالجة لغة طبيعية عربية',
    nameEn: 'Arabic NLP',
    icon: '🗣️',
    description: 'تحليل نصوص عربية: تصنيف، تحليل مشاعر، استخراج كيانات',
    typicalDuration: '7-21 يوم',
    typicalPriceRange: { min: 400, max: 2500 },
    deliverables: ['نموذج NLP مدرب', 'API للتكامل', 'تقرير الأداء', 'الكود والتوثيق'],
    tools: ['Python (CAMeL Tools, AraBERT, Hugging Face)', 'spaCy', 'NLTK'],
    steps: ['تحليل المتطلبات اللغوية', 'جمع وتحضير البيانات العربية', 'معالجة النص (تنظيف، تطبيع)', 'تدريب/ضبط النموذج', 'التقييم', 'النشر']
  },
  computer_vision: {
    name: 'رؤية حاسوبية',
    nameEn: 'Computer Vision',
    icon: '👁️',
    description: 'كشف الأجسام، تصنيف الصور، التعرف على الوجوه، OCR',
    typicalDuration: '10-30 يوم',
    typicalPriceRange: { min: 500, max: 3000 },
    deliverables: ['نموذج CV مدرب', 'API للتكامل', 'تقرير الأداء والدقة', 'الكود والتوثيق'],
    tools: ['Python (OpenCV, YOLO, TensorFlow/PyTorch)', 'Roboflow', 'LabelImg'],
    steps: ['تحليل المتطلبات البصرية', 'جمع وتصنيف الصور', 'اختيار المعمارية', 'التدريب والضبط', 'التقييم (mAP, IoU)', 'النشر والتكامل']
  },
  automation: {
    name: 'أتمتة العمليات',
    nameEn: 'Process Automation',
    icon: '⚙️',
    description: 'أتمتة مهام متكررة: تقارير، إرسال بريد، معالجة ملفات',
    typicalDuration: '3-10 أيام',
    typicalPriceRange: { min: 100, max: 600 },
    deliverables: ['سكريبت الأتمتة', 'توثيق التشغيل', 'دليل الصيانة'],
    tools: ['Python (Airflow, Celery, Schedule)', 'Cron', 'APIs'],
    steps: ['تحليل العملية الحالية', 'تحديد نقاط الأتمتة', 'كتابة الكود', 'اختبار السيناريوهات', 'الجدولة والنشر', 'التوثيق']
  }
};

/**
 * بناء برومبت تحليل وصف المشروع
 * @param {string} projectDescription - وصف المشروع من العميل
 * @returns {string} برومبت لتحليل المشروع
 */
function buildAnalysisPrompt(projectDescription) {
  return `أنت محلل مشاريع خبير في علم البيانات والعمل الحر. حلل وصف المشروع التالي واستخرج المعلومات الرئيسية.

📄 وصف المشروع:
${projectDescription}

المطلوب — أرجع تحليلاً منظماً بتنسيق JSON:
{
  "requirements": ["متطلب 1", "متطلب 2", ...],
  "problem_statement": "وصف مختصر للمشكلة التي يريد العميل حلها",
  "project_type": "أقرب نوع مشروع: data_analysis | ml_model | dashboard | scraping | nlp_arabic | computer_vision | automation",
  "complexity": 3,  // من 1 (بسيط جداً) إلى 5 (معقد جداً)
  "estimated_hours": 20,  // ساعات العمل المقدرة
  "suggested_timeline": "5-7 أيام عمل",
  "required_skills": ["Python", "Pandas", ...],
  "potential_challenges": ["تحدي 1", "تحدي 2"],
  "clarification_questions": ["سؤال توضيحي 1", "سؤال 2"],
  "language": "ar أو en بناءً على لغة المشروع"
}

أرجع JSON فقط بدون أي نص إضافي. كن واقعياً في التقديرات.`;
}

/**
 * بناء برومبت توليد العرض
 * @param {object} analysis - نتيجة تحليل المشروع
 * @param {string} platform - المنصة المستهدفة: mostaql, upwork, khamsat
 * @param {object} brandProfile - الملف المهني للمستخدم {name, title, experience, skills, portfolio}
 * @param {object[]} portfolio - أعمال سابقة مشابهة [{title, description, results}]
 * @returns {string} برومبت توليد العرض
 */
function buildProposalPrompt(analysis, platform, brandProfile, portfolio) {
  const config = PLATFORM_CONFIGS[platform] || PLATFORM_CONFIGS.mostaql;
  const template = PROJECT_TEMPLATES[analysis.project_type] || null;

  const portfolioSection = (portfolio && portfolio.length > 0)
    ? portfolio.map((p, i) => `${i + 1}. "${p.title}" — ${p.description}${p.results ? ` | النتائج: ${p.results}` : ''}`).join('\n')
    : 'لا توجد أعمال سابقة مسجلة';

  const lang = config.language === 'ar' ? 'العربية الفصحى' : 'English';

  return `أنت كاتب عروض مشاريع محترف على منصة ${config.name}. اكتب عرضاً احترافياً بـ${lang}.

📋 تحليل المشروع:
- المشكلة: ${analysis.problem_statement || 'غير محدد'}
- نوع المشروع: ${analysis.project_type || 'عام'}
- التعقيد: ${analysis.complexity || 3}/5
- المدة المقترحة: ${analysis.suggested_timeline || 'غير محدد'}
- المتطلبات: ${(analysis.requirements || []).join('، ')}

👤 الملف المهني:
- الاسم: ${brandProfile?.name || 'المستقل'}
- اللقب: ${brandProfile?.title || 'محلل بيانات'}
- الخبرة: ${brandProfile?.experience || 'غير محدد'}
- المهارات: ${(brandProfile?.skills || []).join('، ')}

💼 أعمال سابقة مشابهة:
${portfolioSection}

${template ? `📌 قالب المشروع (${template.name}):
- المخرجات المعتادة: ${template.deliverables.join('، ')}
- الأدوات: ${template.tools.join('، ')}
- الخطوات: ${template.steps.join(' → ')}` : ''}

⚙️ إعدادات المنصة:
- النبرة: ${config.tone}
- الحد الأقصى: ${config.maxLength} حرف
- الهيكل المطلوب: ${config.structure.join(' → ')}

💡 نصائح المنصة:
${config.tips.map((tip, i) => `${i + 1}. ${tip}`).join('\n')}

المطلوب — اكتب عرضاً يتضمن:
1. 🎣 افتتاحية جذابة (Hook) تظهر فهمك لمشكلة العميل
2. 🔍 فهمك للمشروع بكلماتك الخاصة
3. 🛠️ المنهجية والخطوات المقترحة
4. 📅 الجدول الزمني مع المراحل
5. 💰 تبرير التسعير (بدون ذكر رقم محدد — سيُضاف لاحقاً)
6. 📁 إشارة للأعمال السابقة المشابهة
7. 📞 دعوة للتواصل (CTA) مع سؤال ذكي

اجعل العرض:
- مقنعاً ومخصصاً (ليس قالباً عاماً)
- بالطول المناسب للمنصة
- يُظهر الخبرة دون غرور`;
}

/**
 * بناء برومبت اقتراح التسعير
 * @param {number} complexity - تعقيد المشروع (1-5)
 * @param {string} experience - مستوى خبرة المستقل: junior, mid, senior
 * @param {string} projectType - نوع المشروع من PROJECT_TEMPLATES
 * @returns {string} برومبت اقتراح التسعير
 */
function buildPricingPrompt(complexity, experience, projectType) {
  const template = PROJECT_TEMPLATES[projectType] || null;
  const priceRange = template?.typicalPriceRange || { min: 50, max: 500 };
  const duration = template?.typicalDuration || 'غير محدد';

  const experienceMultiplier = {
    junior: { label: 'مبتدئ (0-2 سنوات)', factor: '0.7x-1.0x' },
    mid: { label: 'متوسط (2-5 سنوات)', factor: '1.0x-1.5x' },
    senior: { label: 'خبير (5+ سنوات)', factor: '1.5x-2.5x' }
  };
  const expInfo = experienceMultiplier[experience] || experienceMultiplier.mid;

  return `أنت مستشار تسعير مشاريع خبير في سوق العمل الحر العربي والعالمي.

📊 بيانات المشروع:
- نوع المشروع: ${projectType || 'عام'}${template ? ` (${template.name})` : ''}
- مستوى التعقيد: ${complexity}/5
- المدة المتوقعة: ${duration}
- نطاق السعر المعتاد للنوع: $${priceRange.min} - $${priceRange.max}

👤 مستوى الخبرة: ${expInfo.label}
📈 معامل الخبرة: ${expInfo.factor}

المطلوب — اقترح تسعيراً بثلاث مستويات مع تبرير لكل واحد:

{
  "minimum_price": {
    "amount": 0,
    "currency": "USD",
    "reasoning": "سبب هذا كحد أدنى"
  },
  "suggested_price": {
    "amount": 0,
    "currency": "USD",
    "reasoning": "لماذا هذا هو السعر المقترح"
  },
  "ideal_price": {
    "amount": 0,
    "currency": "USD",
    "reasoning": "متى يمكن طلب هذا السعر"
  },
  "pricing_strategy": "نصيحة عامة للتفاوض",
  "value_additions": ["خدمة إضافية 1 يمكن بيعها", "خدمة 2"],
  "market_context": "نظرة عامة على السوق لهذا النوع من المشاريع"
}

أرجع JSON فقط. كن واقعياً بناءً على السوق العربي (مستقل/خمسات) والعالمي (Upwork).`;
}

module.exports = {
  PLATFORM_CONFIGS,
  PROJECT_TEMPLATES,
  buildAnalysisPrompt,
  buildProposalPrompt,
  buildPricingPrompt
};
