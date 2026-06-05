// منطق العميل الذكي "وفاء" وسياق المحادثة والأوامر السريعة

// دالة لتوليد السياق العام لبيانات المستخدم وتمريره للذكاء الاصطناعي
export function generateContextSnapshot(state) {
  const today = new Date().toISOString().split('T')[0];
  
  // 1. تلخيص المهام ومؤشر المماطلة (Procrastination Index)
  const totalTasks = state.tasks.length;
  const todoTasks = state.tasks.filter(t => t.status === 'todo' || t.status === 'in_progress');
  const urgentImportantTasks = todoTasks.filter(t => t.priority === 'urgent_important');
  const overdueTasks = todoTasks.filter(t => t.due_date && t.due_date < today);
  const procrastinationIndex = todoTasks.length > 0 ? Math.round((overdueTasks.length / todoTasks.length) * 100) : 0;
  
  const tasksSummary = `المهام والإنتاجية:
- إجمالي المهام: ${totalTasks}، المهام المعلقة: ${todoTasks.length}.
- مؤشر المماطلة (Procrastination Index): ${procrastinationIndex}%
- مهام عاجلة وهامة جداً:
${urgentImportantTasks.map(t => `  • ${t.title} (تاريخ الاستحقاق: ${t.due_date || 'غير محدد'})`).join('\n') || '  لا توجد مهام عاجلة وهامة حالياً.'}
- مهام متأخرة عن وقتها:
${overdueTasks.map(t => `  • ${t.title} (كانت تستحق في: ${t.due_date})`).join('\n') || '  لا توجد مهام متأخرة.'}`;

  // 2. تلخيص المالية والادخار المتوقع
  const income = state.transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const expense = state.transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const netSavings = income - expense;
  const transactionsSummary = `التحليلات المالية والادخار:
- إجمالي الإيرادات: ${income.toLocaleString()} ج.م، إجمالي المصاريف: ${expense.toLocaleString()} ج.م.
- صافي الفائض الحالي: ${netSavings.toLocaleString()} ج.م.
- توقعات الادخار لنهاية الشهر: ${netSavings.toLocaleString()} ج.م.`;

  // 3. تلخيص الصحة والعادات ومؤشر الاحتراق النفسي (Burnout Risk)
  const activeHabits = state.habits.filter(h => h.is_active);
  const completedToday = state.habitLogs.filter(log => log.date === today);
  
  // الاحتراق النفسي: مرتفع إذا كانت المماطلة عالية والعادات المهجورة كثيرة
  let burnoutRisk = 'منخفض';
  if (procrastinationIndex > 50 || overdueTasks.length > 5) {
    burnoutRisk = 'مرتفع ⛔';
  } else if (procrastinationIndex > 25 || overdueTasks.length > 2) {
    burnoutRisk = 'متوسط ⚠️';
  }
  
  const laylaAdvice = burnoutRisk === 'مرتفع ⛔' 
    ? 'توصية ليلى: خطر الاحتراق النفسي مرتفع! ننصح بأخذ استراحة فورية وتقليل عدد المهام المخطط لها اليوم، والتركيز على التنفس والتأمل.'
    : burnoutRisk === 'متوسط ⚠️'
    ? 'توصية ليلى: هناك تراجع بسيط في الإنجاز. حاول تقسيم المهام الكبيرة إلى مهام بالغة الصغر (Micro-habits) لإنعاش حماسك.'
    : 'توصية ليلى: مستواك مستقر وجيد جداً! حافظ على روتين نومك وتناول المياه بانتظام اليوم.';

  const habitsSummary = `الصحة والعادات (Layla's Metrics):
- العادات النشطة: ${activeHabits.length}، المكتملة اليوم: ${completedToday.length} من أصل ${activeHabits.length}.
- مؤشر الاحتراق النفسي (Burnout Risk): ${burnoutRisk}
- نصيحة الطاقة اليومية: ${laylaAdvice}
${activeHabits.map(h => {
    const isDone = completedToday.some(log => log.habit_id === h.id);
    return `  • [${isDone ? '✓ مكتملة' : '× غير مكتملة'}] ${h.name}`;
  }).join('\n')}`;

  // 4. سياق البراند الشخصي
  const brand = state.brandProfile;
  const brandSummary = `البراند الشخصي والتسويق لـ ${brand.name || 'المستخدم'}:
- المجال (Niche): ${brand.niche || 'غير محدد'}
- الجمهور المستهدف: ${brand.target_audience || 'غير محدد'}
- القيمة المقترحة: ${brand.value_proposition || 'غير محدد'}
- المنصات: ${brand.platforms ? brand.platforms.join(', ') : 'غير محدد'}`;

  // 5. جهات الاتصال CRM والمتابعات
  const upcomingFollowups = state.contacts.filter(c => c.next_followup && c.next_followup >= today).slice(0, 3);
  const crmSummary = `شبكة العلاقات (CRM):
- إجمالي جهات الاتصال: ${state.contacts.length}
- المتابعات القريبة القادمة:
${upcomingFollowups.map(c => `  • مع ${c.name} (${c.title || 'بدون مسمى'}) يستحق في: ${c.next_followup}`).join('\n') || '  لا توجد متابعات مجدولة قريباً.'}`;

  // 6. ذاكرة وفاء طويلة الأمد
  const memories = state.memories || [];
  const recentMemories = memories.slice(-5);
  const memorySummary = `ذاكرة وفاء السياقية:
- إجمالي الذكريات المخزنة: ${memories.length}
- أحدث الذكريات المسترجعة:
${recentMemories.map(m => `  • [${m.type}] ${m.content}`).join('\n') || '  لا توجد ذكريات مخزنة بعد.'}`;

  return `السياق الحالي للمستخدم (LifeOS V4):
------------------------------
التاريخ اليوم: ${today}
اسم المستخدم: ${state.settings.userName || 'أحمد'}

1. ${tasksSummary}

2. ${transactionsSummary}

3. ${habitsSummary}

4. ${brandSummary}

5. ${crmSummary}

6. ${memorySummary}
------------------------------`;
}

// معالجة الأوامر الخاصة (Slash Commands) وتكوين البرومبت المناسب لها
export function parseSlashCommand(input, contextSnapshot) {
  const text = input.trim();
  
  if (text.startsWith('/يوم-جديد')) {
    return {
      task: 'quick_task',
      prompt: `أريد إجراء مراجعة صباحية وتخطيط ليومي بناءً على سياق بياناتي المرفق.
يرجى إعطائي خطة منظمة مقسمة لثلاثة أقسام:
1. مهام التركيز العالي لليوم (المهام العاجلة والهامة).
2. نصيحة مالية سريعة أو تذكير ميزانية بناءً على أرقامي.
3. تشجيع بسيط لالتزام العادات اليوم.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/مراجعة-أسبوعية')) {
    return {
      task: 'deep_analysis',
      prompt: `قم بتحليل أدائي العام وسياق بياناتي لإعداد تقرير مراجعة أسبوعي متكامل.
أحتاج التقرير بصيغة "تقرير أداء وفاء":
1. ملخص سريع للحالة العامة (المهام والالتزام بالعادات والمالية).
2. نقاط القوة (أشياء قمت بها بشكل جيد هذا الأسبوع).
3. نقاط تحتاج لتحسين وعلاج فوري.
4. 3 خطوات عملية وواضحة للأسبوع القادم.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/تحليل-مالي')) {
    return {
      task: 'data_analysis',
      prompt: `أحتاج إلى تحليل مالي شامل لموقفي المالي الحالي.
بناءً على إيراداتي ومصاريفي المسجلة في السياق:
1. قيم موقفي المالي وصافي التوفير.
2. حدد أكبر مصادر الإنفاق واقترح طرقاً لتقليل الهدر (تسريبات مالية).
3. اقترح ميزانية تقريبية للشهر القادم بناءً على دخلي مع تطبيق قاعدة 50/30/20 أو قاعدة تناسب وضعي.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/بوست')) {
    const topic = text.replace('/بوست', '').trim();
    return {
      task: 'personal_brand',
      prompt: `اكتبي لي مسودة منشور (LinkedIn Post) احترافي وجذاب باللغة العربية حول موضوع: "${topic || 'أهمية أتمتة الأعمال'}"
- استخدمي القيمة المقترحة لبراندي الشخصي ومجالي المذكورين في السياق.
- اجعلي الأسلوب مشوقاً ومناسباً للتفاعل (hook قوي، تقسيم الفقرات، دعوة للتفاعل CTA في النهاية).
- أضيفي علامات هاشتاق ذات صلة.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/عرض')) {
    const client = text.replace('/عرض', '').trim();
    return {
      task: 'deep_analysis',
      prompt: `صيغي مسودة عرض تجاري (Proposal) احترافي ومختصر لصالح عميل محتمل: "${client || 'شركة تقنية ناشئة'}"
- العرض يجب أن يحتوي على: المشكلة، الحل المقترح، مراحل العمل، ونطاق شروط الدفع بطريقة تحفز العميل على قبول العرض.
- استخدمي نبرة مهنية ومقنعة تناسب هويتي وقيمتي المضافة الموضحة في سياقي.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/خطة')) {
    const goal = text.replace('/خطة', '').trim();
    return {
      task: 'deep_analysis',
      prompt: `أحتاج خطة تفصيلية مقسمة لخطوات واضحة لتنفيذ الهدف التالي: "${goal || 'إطلاق موقع بورتفوليو جديد'}"
- فككي الهدف لخطوات عملية صغيرة ومجدولة زمنياً.
- اذكري أكبر المخاطر التي قد تعطلني وكيفية حلها مسبقاً للالتزام.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/تشخيص')) {
    return {
      task: 'deep_analysis',
      prompt: `قم بعمل تشخيص كامل وشامل لوضعي الحالي (مهامي، ميزانيتي، عاداتي، براندي).
حلل أين الخلل ولماذا قد أشعر بالضغط أو قلة النمو واقترح العلاج العملي المباشر.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/براند')) {
    return {
      task: 'personal_brand',
      prompt: `قم بمراجعة ملف البراند الشخصي الخاص بي وأعمدتي ومجالي.
1. اقترح تحسيناً لصياغة قيمتي المقترحة لتكون أكثر جذباً.
2. اقترح 3 أفكار لمحتوى الأسبوع القادم لكل عمود من أعمدة المحتوى الخاصة بي.
3. اقترح سيرة ذاتية (Bio) مختصرة لحسابي على LinkedIn وأخرى لحسابي على Twitter/X.

${contextSnapshot}`
    };
  }

  if (text.startsWith('/مقابلة')) {
    return {
      task: 'interview_evaluate',
      prompt: `ابدأ جلسة تدريب مقابلات تقنية تفاعلية. اطرح أسئلة تقنية في Data Science وML وقيّم إجاباتي بموضوعية.\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/عرض-ذكي')) {
    const details = text.replace('/عرض-ذكي', '').trim();
    return {
      task: 'proposal_generate',
      prompt: `أنشئ عرض مشروع (Proposal) احترافي ومفصل بناءً على التالي: "${details || 'مشروع تحليل بيانات لشركة ناشئة'}". قدّم أقسام المشكلة، الحل، الجدول الزمني، والتسعير.\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/لينكدإن')) {
    return {
      task: 'linkedin_headline',
      prompt: `حلل ملفي المهني وقدّم اقتراحات لتحسين عنوان LinkedIn الخاص بي (Headline)، وقسم About، وأبرز المهارات لزيادة SSI.\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/ذاكرة')) {
    const query = text.replace('/ذاكرة', '').trim();
    return {
      task: 'memory_search',
      prompt: `ابحثي في ذاكرتك عن: "${query || 'كل الذكريات المخزنة'}". استرجعي المعلومات ذات الصلة وقدميها بشكل منظم.\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/تغريدة')) {
    const topic = text.replace('/تغريدة', '').trim();
    return {
      task: 'tweet_generation',
      prompt: `اكتب لي مسودة تغريدة أو سلسلة تغريدات (Thread) احترافية ومثيرة للاهتمام وجذابة باللغة العربية حول موضوع: "${topic || 'مشاريع الذكاء الاصطناعي'}".
اجعلها مناسبة لمنصة X/Twitter بنبرة قوية (Hook مبدع، استخدام الهاشتاغات المناسبة، وتناسب هوية براندي المهني الموضح في السياق).\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/تحليل-نشاط')) {
    return {
      task: 'activity_diagnostic',
      prompt: `حلل نشاطي اليومي الحالي وسلسلة إنجاز المهام والعادات.
قدم لي تقريراً وافياً بالتعاون بين ليلى وزياد يشخص مستوى الطاقة ويقيّم خطر الاحتراق النفسي (Burnout)، مع خطوات عملية بالغة الصغر (Micro-adjustments) لإعادة التوازن للروتين اليومي.\n\n${contextSnapshot}`
    };
  }

  if (text.startsWith('/أتمتة-كاملة')) {
    return {
      task: 'autonomous_automation',
      prompt: `قم بعمل فحص فوري ذاتي لجميع قواعد الأتمتة المعرفة لدي.
تحقق من حالتها وجدولتها، وقدم اقتراحات لزيادة إنتاجية القواعد وتجنب المشاكل التقنية أو التعارضات بين الجداول الزمنية المختلفة.\n\n${contextSnapshot}`
    };
  }

  // محادثة عادية بدون أوامر سريعة
  return null;
}

// الدالة الأساسية لإرسال الطلبات إلى معالج Electron والـ API الفعلي
export async function askWafaa(userInput, state) {
  const settings = state.settings;
  const provider = settings.activeAiProvider || 'anthropic';
  
  // تحديد الإعدادات المناسبة بناءً على المزود المختار
  let apiKey = '';
  let baseUrl = '';
  let model = '';

  if (provider === 'anthropic') {
    apiKey = settings.anthropicApiKey;
    baseUrl = settings.anthropicBaseUrl;
    model = settings.anthropicModel;
  } else if (provider === 'openai') {
    apiKey = settings.openaiApiKey;
    baseUrl = settings.openaiBaseUrl;
    model = settings.openaiModel;
  } else if (provider === 'google') {
    apiKey = settings.googleApiKey;
    baseUrl = settings.googleBaseUrl;
    model = settings.googleModel;
  } else if (provider === 'ollama') {
    apiKey = '';
    baseUrl = settings.ollamaBaseUrl;
    model = settings.ollamaModel;
  } else if (provider === 'custom') {
    apiKey = settings.customApiKey;
    baseUrl = settings.customBaseUrl;
    model = settings.customModel;
  }
  
  // التحقق من وجود مفتاح الـ API إذا لم يكن المزود هو Ollama محلي
  if (provider !== 'ollama' && !apiKey) {
    throw new Error(`مفتاح API لمزود الخدمة المختار (${provider}) غير موجود. 
يرجى الانتقال إلى صفحة "الإعدادات" في القائمة الجانبية وإدخال المفتاح لتتمكن وفاء من مساعدتك.`);
  }

  const contextSnapshot = generateContextSnapshot(state);
  const parsedCommand = parseSlashCommand(userInput, contextSnapshot);
  
  let finalPrompt = '';
  let task = 'deep_analysis'; // الافتراضي
  
  if (parsedCommand) {
    finalPrompt = parsedCommand.prompt;
    task = parsedCommand.task;
  } else {
    // محادثة عادية: نقوم بحقن السياق العام في أسفل الرسالة لكي تكون وفاء واعية ببيانات المستخدم
    finalPrompt = `${userInput}

---
سياق بيانات المستخدم الحالية للرجوع إليها عند الحاجة:
${contextSnapshot}`;
    
    // توجيه المحادثات العادية بناء على الكلمات المفتاحية
    if (userInput.includes('فلوس') || userInput.includes('مصاريف') || userInput.includes('ميزانية')) {
      task = 'data_analysis';
    } else if (userInput.includes('بوست') || userInput.includes('براند') || userInput.includes('محتوى')) {
      task = 'personal_brand';
    }
  }

  if (!window.electronAPI) {
    throw new Error("بيئة Electron غير متوفرة. تأكد من تشغيل التطبيق في نافذة سطح المكتب الخاصة به.");
  }

  // استدعاء IPC لعملية Electron الخلفية
  const response = await window.electronAPI.sendAIRequest(
    task,
    finalPrompt,
    provider,
    apiKey,
    model,
    baseUrl,
    contextSnapshot
  );

  // V3: Auto-extract memories from conversation
  try {
    if (window.electronAPI?.extractMemories) {
      await window.electronAPI.extractMemories(userInput, response);
    }
  } catch (e) {
    console.log('Memory extraction skipped:', e.message);
  }

  return response;
}
