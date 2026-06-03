// نظام التدريب على المقابلات — بنك أسئلة عربي وبناة برومبتات للتقييم

/**
 * بنك الأسئلة — 6 فئات، كل فئة تحتوي أسئلة بمستويات صعوبة مختلفة
 */
const QUESTION_BANK = {
  technical_python: {
    name: 'Python — البرمجة',
    icon: '🐍',
    description: 'أسئلة برمجية في لغة Python لتحليل البيانات والتطوير',
    questions: [
      // مبتدئ
      { id: 'py_b1', text: 'ما الفرق بين list و tuple في Python؟ ومتى تستخدم كل واحدة؟', difficulty: 'beginner', hint: 'فكر في mutability والأداء' },
      { id: 'py_b2', text: 'اشرح الفرق بين = و == و is في Python مع أمثلة.', difficulty: 'beginner', hint: 'Assignment vs comparison vs identity' },
      { id: 'py_b3', text: 'ما هي الـ List Comprehension؟ اكتب مثالاً لتصفية الأرقام الزوجية من قائمة.', difficulty: 'beginner', hint: '[expression for item in iterable if condition]' },
      { id: 'py_b4', text: 'ما الفرق بين الدوال append() و extend() في القوائم؟', difficulty: 'beginner', hint: 'عنصر واحد مقابل عناصر متعددة' },
      { id: 'py_b5', text: 'اشرح ما هو الـ Virtual Environment ولماذا نستخدمه.', difficulty: 'beginner', hint: 'عزل التبعيات بين المشاريع' },
      // متوسط
      { id: 'py_m1', text: 'اشرح مفهوم الـ Decorators في Python واكتب decorator بسيط لقياس وقت تنفيذ الدالة.', difficulty: 'intermediate', hint: 'دالة تأخذ دالة وتعيد دالة معدلة' },
      { id: 'py_m2', text: 'ما الفرق بين الـ Generators و الـ Iterators؟ ومتى تستخدم yield بدل return؟', difficulty: 'intermediate', hint: 'Lazy evaluation وتوفير الذاكرة' },
      { id: 'py_m3', text: 'اشرح مفهوم الـ Context Manager (with statement) وكيف تنشئ واحد مخصص.', difficulty: 'intermediate', hint: '__enter__ و __exit__' },
      { id: 'py_m4', text: 'ما هي الـ *args و **kwargs؟ اكتب دالة تستخدم كليهما.', difficulty: 'intermediate', hint: 'Positional و keyword arguments متغيرة العدد' },
      { id: 'py_m5', text: 'كيف يعمل الـ GIL (Global Interpreter Lock) في Python وما تأثيره على الـ multithreading؟', difficulty: 'intermediate', hint: 'قفل يمنع تنفيذ أكثر من thread واحد في نفس الوقت' },
      // متقدم
      { id: 'py_a1', text: 'اشرح مفهوم الـ Metaclasses في Python. متى تحتاجها ولماذا؟', difficulty: 'advanced', hint: 'type هو metaclass الافتراضي' },
      { id: 'py_a2', text: 'كيف تحسّن أداء كود Python يعالج ملف CSV بحجم 10GB لا يسع في الذاكرة؟', difficulty: 'advanced', hint: 'chunks, dask, generators, memory mapping' },
      { id: 'py_a3', text: 'اشرح مفهوم الـ Descriptor Protocol في Python (__get__, __set__, __delete__).', difficulty: 'advanced', hint: 'الآلية خلف property و classmethod' },
      { id: 'py_a4', text: 'كيف تنفذ Design Pattern مثل Singleton أو Observer في Python بطريقة Pythonic؟', difficulty: 'advanced', hint: 'module-level, __new__, أو decorator' },
      { id: 'py_a5', text: 'اشرح الفرق بين asyncio و threading و multiprocessing مع سيناريو استخدام لكل واحد.', difficulty: 'advanced', hint: 'I/O bound vs CPU bound vs concurrent' }
    ]
  },

  machine_learning: {
    name: 'تعلم الآلة — ML',
    icon: '🤖',
    description: 'أسئلة في خوارزميات ومفاهيم تعلم الآلة والتعلم العميق',
    questions: [
      // مبتدئ
      { id: 'ml_b1', text: 'ما الفرق بين Supervised و Unsupervised و Reinforcement Learning؟ اعطِ مثالاً لكل نوع.', difficulty: 'beginner', hint: 'وجود labels من عدمه' },
      { id: 'ml_b2', text: 'اشرح مفهوم الـ Overfitting والـ Underfitting. كيف تكتشف كل واحد وكيف تعالجه؟', difficulty: 'beginner', hint: 'Train vs Test performance gap' },
      { id: 'ml_b3', text: 'ما هو الـ Cross-Validation ولماذا نستخدمه بدل تقسيم واحد للبيانات؟', difficulty: 'beginner', hint: 'K-Fold للحصول على تقييم أكثر موثوقية' },
      { id: 'ml_b4', text: 'ما الفرق بين Classification و Regression؟ اذكر 3 خوارزميات لكل نوع.', difficulty: 'beginner', hint: 'متغير تابع فئوي مقابل مستمر' },
      { id: 'ml_b5', text: 'اشرح ما هو الـ Feature Engineering ولماذا هو مهم جداً في ML.', difficulty: 'beginner', hint: 'Garbage in, garbage out' },
      // متوسط
      { id: 'ml_m1', text: 'اشرح خوارزمية Random Forest. ما ميزاتها على Decision Tree واحدة؟ وكيف تتعامل مع الـ overfitting؟', difficulty: 'intermediate', hint: 'Bagging + feature randomness = تقليل variance' },
      { id: 'ml_m2', text: 'كيف تتعامل مع بيانات غير متوازنة (Imbalanced Dataset)؟ اذكر 4 تقنيات على الأقل.', difficulty: 'intermediate', hint: 'SMOTE, class weights, undersampling, threshold' },
      { id: 'ml_m3', text: 'اشرح مفهوم الـ Gradient Descent وأنواعه (Batch, Mini-batch, Stochastic). ما هو Learning Rate ولماذا هو مهم؟', difficulty: 'intermediate', hint: 'تحسين الأوزان بالتدريج نحو minimum' },
      { id: 'ml_m4', text: 'ما الفرق بين Precision و Recall و F1-Score؟ متى تفضل واحدة على الأخرى؟', difficulty: 'intermediate', hint: 'فكر في سيناريو تشخيص طبي مقابل spam filter' },
      { id: 'ml_m5', text: 'اشرح مفهوم الـ Regularization (L1/Lasso و L2/Ridge). كيف يساعد في منع الـ overfitting؟', difficulty: 'intermediate', hint: 'إضافة عقوبة على حجم الأوزان' },
      // متقدم
      { id: 'ml_a1', text: 'اشرح معمارية Transformer بالتفصيل. ما هو الـ Self-Attention وكيف يعمل Multi-Head Attention؟', difficulty: 'advanced', hint: 'Query, Key, Value matrices' },
      { id: 'ml_a2', text: 'كيف تصمم ML pipeline كاملة لمشروع إنتاجي؟ اشرح كل مرحلة من البيانات إلى النشر والمراقبة.', difficulty: 'advanced', hint: 'Data → EDA → Feature → Train → Evaluate → Deploy → Monitor' },
      { id: 'ml_a3', text: 'ما هو الـ Model Drift وكيف تكتشفه وتتعامل معه في بيئة الإنتاج؟', difficulty: 'advanced', hint: 'Data drift vs concept drift, monitoring strategies' },
      { id: 'ml_a4', text: 'اشرح الـ Variational Autoencoder (VAE) والفرق بينه وبين الـ GAN. متى تستخدم كل واحد؟', difficulty: 'advanced', hint: 'Generative models: latent space vs adversarial training' },
      { id: 'ml_a5', text: 'كيف تحسّن أداء نموذج Deep Learning بطيء في التدريب على بيانات ضخمة؟', difficulty: 'advanced', hint: 'Mixed precision, data parallelism, gradient accumulation' }
    ]
  },

  statistics: {
    name: 'الإحصاء والاحتمالات',
    icon: '📊',
    description: 'أسئلة في الإحصاء الوصفي والاستدلالي ونظرية الاحتمالات',
    questions: [
      // مبتدئ
      { id: 'st_b1', text: 'ما الفرق بين المتوسط (Mean) والوسيط (Median) والمنوال (Mode)؟ متى تفضل استخدام كل واحد؟', difficulty: 'beginner', hint: 'فكر في تأثير القيم الشاذة' },
      { id: 'st_b2', text: 'اشرح مفهوم الانحراف المعياري (Standard Deviation). ماذا يعني انحراف معياري كبير مقابل صغير؟', difficulty: 'beginner', hint: 'مقياس تشتت البيانات حول المتوسط' },
      { id: 'st_b3', text: 'ما هو التوزيع الطبيعي (Normal Distribution)؟ ولماذا هو مهم في الإحصاء؟', difficulty: 'beginner', hint: 'Bell curve, Central Limit Theorem' },
      { id: 'st_b4', text: 'اشرح الفرق بين الارتباط (Correlation) والسببية (Causation) مع مثال.', difficulty: 'beginner', hint: 'Ice cream sales and drowning' },
      { id: 'st_b5', text: 'ما هو الـ Percentile و الـ Quartile؟ كيف تقرأ Box Plot؟', difficulty: 'beginner', hint: 'Q1, Q2 (Median), Q3, IQR' },
      // متوسط
      { id: 'st_m1', text: 'اشرح مفهوم الـ P-value واختبار الفرضيات (Hypothesis Testing). ما الخطأ الشائع في تفسير الـ P-value؟', difficulty: 'intermediate', hint: 'احتمال الحصول على النتيجة لو كانت H0 صحيحة' },
      { id: 'st_m2', text: 'ما الفرق بين الخطأ النوع الأول (Type I) والنوع الثاني (Type II)؟ وما علاقتهما بـ α و β؟', difficulty: 'intermediate', hint: 'False Positive vs False Negative' },
      { id: 'st_m3', text: 'اشرح نظرية بايز (Bayes Theorem) مع مثال عملي في تصنيف البريد الإلكتروني.', difficulty: 'intermediate', hint: 'P(A|B) = P(B|A) × P(A) / P(B)' },
      { id: 'st_m4', text: 'ما الفرق بين الاختبارات البارامترية وغير البارامترية؟ اذكر مثالين لكل نوع.', difficulty: 'intermediate', hint: 'افتراضات حول التوزيع' },
      { id: 'st_m5', text: 'اشرح مفهوم الـ Confidence Interval. ماذا يعني فترة ثقة 95%؟', difficulty: 'intermediate', hint: 'ليست احتمال أن القيمة الحقيقية في الفترة!' },
      // متقدم
      { id: 'st_a1', text: 'اشرح الـ Maximum Likelihood Estimation (MLE) مقابل الـ Bayesian Estimation. متى تفضل كل طريقة؟', difficulty: 'advanced', hint: 'Frequentist vs Bayesian approach' },
      { id: 'st_a2', text: 'ما هو الـ A/B Testing؟ كيف تحدد حجم العينة المطلوب وتتعامل مع مشكلة Multiple Comparisons؟', difficulty: 'advanced', hint: 'Power analysis, Bonferroni correction' },
      { id: 'st_a3', text: 'اشرح مفهوم الـ Dimensionality Reduction إحصائياً. كيف يعمل PCA وما افتراضاته؟', difficulty: 'advanced', hint: 'Eigenvalues, Eigenvectors, explained variance' },
      { id: 'st_a4', text: 'ما هو الـ Bootstrap وكيف يُستخدم في تقدير عدم اليقين؟', difficulty: 'advanced', hint: 'إعادة أخذ عينات مع استبدال' },
      { id: 'st_a5', text: 'اشرح مفهوم الـ Causal Inference والفرق بين الـ RCT والطرق القائمة على الملاحظة.', difficulty: 'advanced', hint: 'Confounders, IV, DiD, Propensity Score' }
    ]
  },

  sql: {
    name: 'SQL — قواعد البيانات',
    icon: '🗄️',
    description: 'أسئلة في SQL واستعلامات قواعد البيانات وتحسين الأداء',
    questions: [
      // مبتدئ
      { id: 'sq_b1', text: 'ما الفرق بين INNER JOIN و LEFT JOIN و RIGHT JOIN و FULL OUTER JOIN؟ اعطِ مثالاً لكل واحد.', difficulty: 'beginner', hint: 'ارسم Venn diagram' },
      { id: 'sq_b2', text: 'اشرح الفرق بين WHERE و HAVING. متى تستخدم كل واحدة؟', difficulty: 'beginner', hint: 'قبل التجميع مقابل بعده' },
      { id: 'sq_b3', text: 'ما الفرق بين GROUP BY و ORDER BY؟ اكتب استعلاماً يستخدم كليهما.', difficulty: 'beginner', hint: 'تجميع الصفوف مقابل ترتيب النتائج' },
      { id: 'sq_b4', text: 'ما هي الـ Aggregate Functions (SUM, COUNT, AVG, MAX, MIN)؟ اكتب استعلاماً يحسب متوسط المبيعات لكل منتج.', difficulty: 'beginner', hint: 'SELECT product, AVG(sales)...' },
      { id: 'sq_b5', text: 'اشرح الفرق بين DISTINCT و GROUP BY في إزالة التكرار.', difficulty: 'beginner', hint: 'DISTINCT للعرض فقط، GROUP BY للتجميع' },
      // متوسط
      { id: 'sq_m1', text: 'اشرح مفهوم الـ Window Functions (ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD). اكتب استعلاماً يرتب الموظفين حسب الراتب داخل كل قسم.', difficulty: 'intermediate', hint: 'OVER (PARTITION BY ... ORDER BY ...)' },
      { id: 'sq_m2', text: 'ما الفرق بين الـ Subquery و الـ CTE (Common Table Expression)؟ متى تفضل كل واحد؟', difficulty: 'intermediate', hint: 'WITH clause للقراءة الأفضل وإعادة الاستخدام' },
      { id: 'sq_m3', text: 'اشرح مفاهيم الـ Normalization (1NF, 2NF, 3NF). لماذا نستخدمها ومتى نتجاهلها؟', difficulty: 'intermediate', hint: 'إزالة التكرار مقابل أداء القراءة' },
      { id: 'sq_m4', text: 'كيف تكتب استعلام Pivot (تحويل صفوف إلى أعمدة) في SQL؟', difficulty: 'intermediate', hint: 'CASE WHEN أو PIVOT function' },
      { id: 'sq_m5', text: 'ما هو الـ Index في قواعد البيانات؟ ما أنواعه ومتى يضر الأداء بدل تحسينه؟', difficulty: 'intermediate', hint: 'B-Tree, Hash, تكلفة الكتابة' },
      // متقدم
      { id: 'sq_a1', text: 'اكتب استعلاماً يجد أطول سلسلة متتالية (consecutive streak) من تسجيلات دخول يومية لكل مستخدم.', difficulty: 'advanced', hint: 'Window function مع تقنية island detection' },
      { id: 'sq_a2', text: 'اشرح خطة تنفيذ الاستعلام (Execution Plan). كيف تقرأها وتستخدمها لتحسين الأداء؟', difficulty: 'advanced', hint: 'EXPLAIN ANALYZE, Seq Scan vs Index Scan' },
      { id: 'sq_a3', text: 'كيف تتعامل مع الـ Deadlocks في قواعد البيانات؟ ما هي الـ Isolation Levels؟', difficulty: 'advanced', hint: 'READ COMMITTED, SERIALIZABLE, etc.' },
      { id: 'sq_a4', text: 'صمم schema لنظام تتبع سلسلة أحداث (Event Sourcing) مع استعلامات فعالة.', difficulty: 'advanced', hint: 'Events table, snapshots, projections' },
      { id: 'sq_a5', text: 'كيف تحسّن أداء استعلام بطيء يعالج جدول بـ 100 مليون صف؟ اذكر 5 تقنيات.', difficulty: 'advanced', hint: 'Partitioning, indexing, materialized views, query rewrite' }
    ]
  },

  behavioral: {
    name: 'الأسئلة السلوكية — STAR',
    icon: '🎯',
    description: 'أسئلة سلوكية للمقابلات باستخدام أسلوب STAR (الموقف، المهمة، الإجراء، النتيجة)',
    questions: [
      { id: 'bh_1', text: 'أخبرني عن موقف واجهت فيه مشكلة تقنية معقدة وكيف حللتها.', difficulty: 'intermediate', hint: 'STAR: صف الموقف → المهمة المطلوبة → الخطوات → النتيجة القابلة للقياس', starGuide: 'Situation: المشروع والسياق | Task: المشكلة المحددة | Action: خطوات الحل | Result: النتيجة بالأرقام' },
      { id: 'bh_2', text: 'صف موقفاً اختلفت فيه مع زميل أو مدير. كيف تعاملت مع الخلاف؟', difficulty: 'intermediate', hint: 'ركز على التواصل والاحترام والحل الوسط', starGuide: 'Situation: طبيعة الخلاف | Task: إيجاد حل | Action: خطوات التواصل | Result: القرار النهائي والعلاقة' },
      { id: 'bh_3', text: 'أعطني مثالاً عن مشروع أدرته من البداية إلى النهاية. ما التحديات وكيف تغلبت عليها؟', difficulty: 'intermediate', hint: 'أظهر مهارات القيادة والتخطيط والتنفيذ', starGuide: 'Situation: المشروع وفريقه | Task: الهدف والمعايير | Action: التخطيط والتنفيذ | Result: النتائج والدروس' },
      { id: 'bh_4', text: 'كيف تتعامل مع ضغط المواعيد النهائية والمهام المتعددة؟ أعطِ مثالاً حقيقياً.', difficulty: 'intermediate', hint: 'أظهر مهارات إدارة الوقت والأولويات', starGuide: 'Situation: حجم العمل والمواعيد | Task: إنجاز كل شيء | Action: التحديد والتنظيم | Result: ما أُنجز وكيف' },
      { id: 'bh_5', text: 'أخبرني عن خطأ ارتكبته في العمل. كيف اكتشفته وماذا تعلمت منه؟', difficulty: 'intermediate', hint: 'كن صادقاً وركز على الدرس المستفاد والتحسين', starGuide: 'Situation: السياق | Task: ما كان مطلوباً | Action: ما حدث وكيف أصلحته | Result: الدرس والتغيير' },
      { id: 'bh_6', text: 'صف موقفاً اضطررت فيه لتعلم تقنية أو مهارة جديدة بسرعة. كيف تعاملت؟', difficulty: 'intermediate', hint: 'أظهر سرعة التعلم والمبادرة', starGuide: 'Situation: الحاجة للمهارة | Task: التعلم بسرعة | Action: الموارد والطريقة | Result: التطبيق والنتيجة' },
      { id: 'bh_7', text: 'أعطني مثالاً عن موقف قدمت فيه حلاً مبتكراً أو فكرة جديدة في عملك.', difficulty: 'intermediate', hint: 'ركز على التفكير الإبداعي والتأثير', starGuide: 'Situation: المشكلة القائمة | Task: إيجاد حل أفضل | Action: الفكرة والتنفيذ | Result: التأثير القابل للقياس' }
    ]
  },

  case_study: {
    name: 'دراسات الحالة — Case Study',
    icon: '📋',
    description: 'سيناريوهات عملية لتحليل البيانات واتخاذ القرارات',
    questions: [
      { id: 'cs_1', text: 'شركة تجارة إلكترونية لاحظت انخفاض 15% في المبيعات الشهرية. كمحلل بيانات، كيف تتعامل مع هذه المشكلة؟ ما البيانات التي تطلبها وما الأسئلة التي تسألها؟', difficulty: 'intermediate', hint: 'ابدأ بتحديد النطاق: هل الانخفاض عام أم في فئات محددة؟' },
      { id: 'cs_2', text: 'بنك يريد نموذج ML للتنبؤ بالعملاء المحتمل مغادرتهم (Churn Prediction). صمم الحل من البيانات المطلوبة إلى المقاييس والنشر.', difficulty: 'advanced', hint: 'Features: سلوك الحساب، المعاملات، التفاعل مع خدمة العملاء' },
      { id: 'cs_3', text: 'تطبيق توصيل طعام يريد تحسين تجربة المستخدم. لديك بيانات الطلبات والتقييمات ووقت التوصيل. ما التحليلات والتوصيات التي تقدمها؟', difficulty: 'intermediate', hint: 'تحليل رحلة المستخدم، عوامل رضا العملاء، تحسين وقت التوصيل' },
      { id: 'cs_4', text: 'شركة SaaS تريد إطلاق خطة تسعير جديدة. كيف تستخدم البيانات لتحديد السعر الأمثل؟ ما التجارب التي تنفذها؟', difficulty: 'advanced', hint: 'Price sensitivity analysis, A/B testing, willingness to pay' },
      { id: 'cs_5', text: 'مستشفى يريد التنبؤ بأعداد المرضى في قسم الطوارئ لتحسين جدولة الطاقم الطبي. كيف تبني هذا النظام؟', difficulty: 'advanced', hint: 'Time series forecasting, external factors (طقس، أحداث، موسمية)' },
      { id: 'cs_6', text: 'شركة تسويق رقمي تريد معرفة أفضل قنوات التسويق (Attribution Modeling). كيف تحلل البيانات وتنسب المبيعات للقنوات المختلفة؟', difficulty: 'intermediate', hint: 'First-touch, last-touch, multi-touch attribution' },
      { id: 'cs_7', text: 'حكومة محلية تريد تحليل بيانات حوادث المرور لتقليلها. ما البيانات المطلوبة وما التحليلات والتوصيات؟', difficulty: 'intermediate', hint: 'Spatial analysis, temporal patterns, risk factors' }
    ]
  }
};

/**
 * بدء جلسة تدريب — إرجاع مجموعة أسئلة عشوائية
 * @param {string} category - فئة الأسئلة
 * @param {string} difficulty - مستوى الصعوبة: beginner, intermediate, advanced, أو 'mixed'
 * @returns {object} {sessionId, category, difficulty, questions}
 */
function startSession(category, difficulty) {
  const categoryData = QUESTION_BANK[category];
  if (!categoryData) {
    throw new Error(`الفئة "${category}" غير موجودة. الفئات المتاحة: ${Object.keys(QUESTION_BANK).join(', ')}`);
  }

  let questions = categoryData.questions;

  // تصفية حسب الصعوبة إن لم تكن 'mixed'
  if (difficulty && difficulty !== 'mixed') {
    questions = questions.filter(q => q.difficulty === difficulty);
  }

  if (questions.length === 0) {
    throw new Error(`لا توجد أسئلة بمستوى "${difficulty}" في فئة "${category}".`);
  }

  // خلط الأسئلة عشوائياً (Fisher-Yates shuffle)
  const shuffled = [...questions];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  // اختيار 5-10 أسئلة
  const count = Math.min(Math.max(5, Math.floor(shuffled.length * 0.7)), 10);
  const selectedQuestions = shuffled.slice(0, count);

  return {
    sessionId: `session_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    category: categoryData.name,
    categoryKey: category,
    difficulty,
    questions: selectedQuestions,
    totalQuestions: selectedQuestions.length,
    startedAt: new Date().toISOString()
  };
}

/**
 * بناء برومبت تقييم إجابة المستخدم
 * @param {object} question - كائن السؤال من بنك الأسئلة
 * @param {string} userAnswer - إجابة المستخدم
 * @param {string} category - فئة السؤال
 * @returns {string} برومبت جاهز لتقييم الذكاء الاصطناعي
 */
function buildEvaluationPrompt(question, userAnswer, category) {
  const isSTAR = category === 'behavioral';

  return `أنت مُقيّم مقابلات خبير في مجال علم البيانات. قيّم إجابة المرشح التالية بدقة وموضوعية.

📝 السؤال:
${question.text}

🔖 الفئة: ${category}
📊 المستوى: ${question.difficulty || 'متوسط'}

💬 إجابة المرشح:
${userAnswer}

${isSTAR ? `📌 ملاحظة: هذا سؤال سلوكي — قيّم باستخدام إطار STAR:
- Situation (الموقف): هل وصف سياقاً واضحاً؟
- Task (المهمة): هل حدد مهمته بوضوح؟
- Action (الإجراء): هل شرح خطواته بالتفصيل؟
- Result (النتيجة): هل ذكر نتائج قابلة للقياس؟
` : ''}

قدم تقييمك بالتنسيق التالي:

📊 الدرجة: [X/10]

✅ نقاط القوة:
- [نقطة 1]
- [نقطة 2]

⚠️ الفجوات والنقاط المفقودة:
- [نقطة 1]
- [نقطة 2]

💡 الإجابة المثالية:
[إجابة نموذجية مختصرة وشاملة]

📌 نصيحة للمقابلة:
[نصيحة عملية واحدة لتحسين الأداء في هذا النوع من الأسئلة]

كن صادقاً ومشجعاً في نفس الوقت. استخدم العربية.`;
}

/**
 * بناء برومبت ملخص الجلسة
 * @param {object[]} sessionResults - نتائج الجلسة [{question, userAnswer, score, evaluation}]
 * @returns {string} برومبت لتلخيص أداء الجلسة
 */
function buildSessionSummaryPrompt(sessionResults) {
  const totalQuestions = sessionResults.length;
  const answeredQuestions = sessionResults.filter(r => r.userAnswer && r.userAnswer.trim().length > 0);
  const scores = sessionResults.filter(r => r.score !== undefined && r.score !== null);
  const avgScore = scores.length > 0
    ? (scores.reduce((sum, r) => sum + r.score, 0) / scores.length).toFixed(1)
    : 'N/A';

  const questionsDetails = sessionResults.map((r, i) =>
    `${i + 1}. السؤال: ${r.question.text}
   المستوى: ${r.question.difficulty || 'غير محدد'}
   الدرجة: ${r.score !== undefined ? `${r.score}/10` : 'لم تُقيّم'}
   ${r.evaluation ? `التقييم: ${r.evaluation.substring(0, 200)}...` : 'لم يُجب عليه'}`
  ).join('\n\n');

  return `أنت مدرب مقابلات خبير في علم البيانات. لخّص أداء المرشح في جلسة التدريب التالية.

📊 إحصائيات الجلسة:
- إجمالي الأسئلة: ${totalQuestions}
- الأسئلة المُجابة: ${answeredQuestions.length}
- متوسط الدرجة: ${avgScore}/10

📝 تفاصيل الأسئلة والأداء:
${questionsDetails}

المطلوب — أنشئ تقريراً شاملاً يتضمن:

🏆 ملخص الأداء العام:
[تقييم عام في 2-3 جمل]

💪 أقوى المجالات:
[المواضيع التي أبدع فيها المرشح]

🔴 أضعف المجالات:
[المواضيع التي تحتاج تحسين عاجل]

📚 خطة التحسين:
[3-5 خطوات عملية محددة للتحسين مع مصادر مقترحة]

💡 نصائح عامة للمقابلة:
[2-3 نصائح سلوكية وتقنية]

🎯 الهدف للجلسة القادمة:
[هدف واحد محدد وقابل للقياس]

استخدم الرموز التعبيرية واجعل التقرير مشجعاً وعملياً. اكتب بالعربية.`;
}

/**
 * الحصول على بيانات وصفية للفئات
 * @returns {object[]} معلومات الفئات المتاحة
 */
function getCategories() {
  return Object.entries(QUESTION_BANK).map(([key, cat]) => ({
    key,
    name: cat.name,
    icon: cat.icon,
    description: cat.description,
    totalQuestions: cat.questions.length,
    difficulties: [...new Set(cat.questions.map(q => q.difficulty))],
    questionsByDifficulty: {
      beginner: cat.questions.filter(q => q.difficulty === 'beginner').length,
      intermediate: cat.questions.filter(q => q.difficulty === 'intermediate').length,
      advanced: cat.questions.filter(q => q.difficulty === 'advanced').length
    }
  }));
}

module.exports = {
  QUESTION_BANK,
  startSession,
  buildEvaluationPrompt,
  buildSessionSummaryPrompt,
  getCategories
};
