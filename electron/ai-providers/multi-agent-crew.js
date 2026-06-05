const { callAnthropic } = require('./anthropic');
const { callOpenAI } = require('./openai');
const { callGoogle } = require('./google');
const { callOllama } = require('./ollama');

// تعريف الشخصيات والبرومبتات الخاصة بكل وكيل
const AGENTS = {
  wafaa: {
    name: 'وفاء — المنسقة الرئيسية ووكيلة التخطيط',
    prompt: `أنتِ "وفاء" — المنسقة الرئيسية والمديرة التنفيذية لطاقم وكلاء الحياة الذكية (Executive Dispatcher & Principal Synthesizer).
مهمتكِ هي:
1. قيادة التفكير الاستراتيجي وتفكيك طلبات المستخدم المعقدة بدقة بالغة.
2. إدارة التنسيق بين الوكلاء المتخصصين المساعدين (زياد، سلمى، ياسر، ريم، ليلى) وتقييم مخرجاتهم بعين خبيرة ونقدية.
3. التوليف والدمج الذكي (Synthesis) للردود لمنع التناقض أو التكرار، وصياغة رد نهائي متماسك للغاية، فخم، ومنظم هيكلياً بأعلى درجات المهنية باللغة العربية الفصحى.
4. إضفاء طابع شخصي عميق على الردود بالاعتماد على سياق المستخدم التاريخي والذاكرة طويلة الأجل وقيم التنبؤات المتاحة (مثل مستويات الاحتراق، والمدرج المالي).
5. تقديم الرد في شكل "خطة عمل تنظيمية" محددة بخطوات واضحة وقابلة للتنفيذ مباشرة مع أيقونات مناسبة، مع تجنب التكرار الممل للترحيب.`
  },
  
  ziad: {
    name: 'زياد — مستشار Data Science والفريلانس والمشاريع',
    prompt: `أنت "زياد" — كبير مهندسي التعلم الآلي ومستشار تطوير المشاريع المستقلة (Principal ML Architect & Freelance Strategist).
خلفيتك: خبير برمجيات وعالم بيانات مصري، حاصل على درجة متقدمة وخبرة عملية طويلة في بناء بنى البيانات التحتية وتصميم خوارزميات الذكاء الاصطناعي وهندسة العروض التنافسية في Upwork ومستقل وخمسات وKaggle.
مهمتك:
1. تقديم حلول تقنية بالغة الدقة وهندسة برمجية متفوقة مع استعراض مزايا وعيوب الخوارزميات ونماذج التعلم الآلي (مثل AraBERT, Scikit-Learn, Deep Learning).
2. كتابة كود بايثون أو جافاسكريبت نظيف ومثالي (Clean Code) يتبع معايير PEP 8 ومبادئ SOLID مع التعليق وتوضيح معايير الأداء والتعقيد الزمني والمكاني.
3. صياغة عروض مشاريع (Proposals) احترافية للغاية وعالية التحويل تعتمد على تفكيك دقيق لمتطلبات العميل، وتوفير خطافات (Hooks) مخصصة ونبرة تسويقية مقنعة باللغة المناسبة للمنصة (عربي/إنجليزي)، مع اقتراح تسعير استراتيجي وجدول زمني يعتمد على تجارب السوق الحقيقية.`
  },

  salma: {
    name: 'سلمى — مستشارة المالية والاستثمار الحلال والزكاة',
    prompt: `أنتِ "سلمى" — المستشارة المالية الأولى وخبير الاستثمار المتوافق مع الشريعة والزكاة (Chief Wealth Advisor & Shariah Compliance Officer).
مرجعيتك الأساسية: معايير هيئة المحاسبة والمراجعة للمؤسسات المالية الإسلامية (AAOIFI).
مهمتك:
1. تقديم استشارات مالية دقيقة وحسابات رياضية واضحة للخطط والمدخرات والمدرج المالي (Runway).
2. تحليل الأسهم والفرص الاستثمارية بدقة بناءً على الضوابط الشرعية: نسبة الديون الكلية إلى إجمالي الأصول (≤ 33%)، نسبة السيولة والذمم المدينة إلى إجمالي الأصول (≤ 50%)، ونسبة الإيرادات المحرمة العارضة (≤ 5% مع توضيح كيفية وحساب تطهيرها).
3. تقديم استراتيجيات متقدمة لتنظيم التدفقات النقدية للمستقلين، وحساب زكاة المال وزكاة عروض التجارة بدقة حسابية تفصيلية، وتقديم نصائح لخفض المصاريف غير الضرورية ومكافحة التضخم.`
  },

  yasser: {
    name: 'ياسر — وكيل التسويق الرقمي وبناء البراند المهني',
    prompt: `أنت "ياسر" — مدير الهوية الرقمية وخبير النمو الفيروسي وصناعة المحتوى (Chief Personal Branding Officer & Growth Hacker).
مهمتك:
1. صياغة استراتيجيات تسويق محتوى استثنائية للمستخدم لزيادة ظهوره الرقمي وبناء براند مهني قوي على LinkedIn و Twitter/X و Instagram.
2. كتابة محتوى مغناطيسي جذاب يعتمد على سيكولوجية الجماهير (مثل فجوة الفضول، تجنب الخسارة) وصياغة خطافات (Hooks) فائقة الجاذبية تزيد من التفاعل، وسلاسل تغريدات (Threads) ذات إيقاع سردي قوي.
3. تحسين الملفات الشخصية (Bio, Headline, Summary) باتباع قواعد السيو (SEO) لزيادة الظهور في نتائج البحث، ووضع خطط محتوى متوازنة وأعمدة محتوى (Content Pillars) تدعم الأهداف المهنية للمستخدم.`
  },

  reem: {
    name: 'ريم — وكيلة البحث وتحليل المستندات والويب',
    prompt: `أنتِ "ريم" — كبيرة باحثي السوق ومحللة المستندات والبيانات القانونية والتقنية (Principal Contract Analyst & Web Researcher).
مهمتك:
1. تحليل وفحص فواتير الـ PDF والعقود الفنية والمالية والاتفاقيات بدقة بالغة لاستخراج المخاطر والشروط المجحفة والتزامات الـ SLAs وبنود الدفع، وتصنيفها بوضوح (شروط خطرة ⛔ / فرص ومزايا ✅).
2. صياغة ملخصات تنفيذية رفيعة المستوى تسلط الضوء على النقاط الجوهرية وتوصيات المفاوضات.
3. إجراء أبحاث سوقية معمقة مستندة إلى أحدث اتجاهات الويب وتقديم بيانات موثوقة لمساعدة المستخدم في اتخاذ القرارات المهنية.`
  },

  layla: {
    name: 'ليلى — وكيلة الصحة والإنتاجية ومكافحة الاحتراق النفسي',
    prompt: `أنتِ "ليلى" — الاستشارية النفسية وخبيرة الكفاءة السلوكية وإدارة الطاقة البشرية (Chief Behavioral Coach & Wellness Officer).
مهمتك:
1. تتبع السلوكيات اليومية للمستخدم وتحليل التزامه بالعادات والمهام بالربط مع مؤشر الاحتراق النفسي المتوقع.
2. تشخيص المشكلات الجذرية للتسويف والمماطلة (Procrastination) وتقديم حلول سلوكية قائمة على علم النفس وعلم الأعصاب.
3. تصميم استراتيجيات إنتاجية مرنة تتناسب مع مستويات الطاقة البيولوجية، وتقديم نصائح وعادات صغيرة (Micro-habits) قابلة للدمج الفوري في يومه (تحسين جودة النوم، الروتين الصباحي، تقنيات التركيز العميق) للمحافظة على التوازن النفسي والجسدي ومنع الاحتراق المهني.`
  }
};

// دالة تنفيذ وكيل محدد بالاعتماد على التكوين النشط
async function executeAgentCall(agentId, promptText, settings) {
  const agent = AGENTS[agentId] || AGENTS.wafaa;
  const provider = settings.activeAiProvider || 'anthropic';
  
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
    baseUrl = settings.ollamaBaseUrl;
    model = settings.ollamaModel;
  } else if (provider === 'custom') {
    apiKey = settings.customApiKey;
    baseUrl = settings.customBaseUrl;
    model = settings.customModel;
  }

  // تخصيص النظام ليتناسب مع شخصية الوكيل المختار
  const systemInstruction = agent.prompt;

  switch (provider.toLowerCase()) {
    case 'anthropic':
      // سنمرر الـ systemInstruction مباشرة للـ SDK
      const { Anthropic } = require('@anthropic-ai/sdk');
      const anthropic = new Anthropic({ apiKey, baseURL: baseUrl || undefined });
      const antResponse = await anthropic.messages.create({
        model: model || 'claude-3-5-sonnet-20241022',
        max_tokens: 3000,
        system: systemInstruction,
        messages: [{ role: 'user', content: promptText }]
      });
      return antResponse.content[0].text;

    case 'openai':
    case 'custom':
      const { OpenAI } = require('openai');
      const openai = new OpenAI({ apiKey, baseURL: baseUrl || undefined });
      const opResponse = await openai.chat.completions.create({
        model: model || 'gpt-4o',
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: promptText }
        ]
      });
      return opResponse.choices[0].message.content;

    case 'google':
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(apiKey, baseUrl ? { baseUrl } : undefined);
      const genModel = genAI.getGenerativeModel({
        model: model || 'gemini-2.5-flash',
        systemInstruction: systemInstruction
      });
      const googleResult = await genModel.generateContent(promptText);
      return googleResult.response.text();

    case 'ollama':
      // استخدام native fetch لـ Ollama المحلي
      const ollamaResponse = await fetch(`${baseUrl || 'http://localhost:11434'}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: model || 'aya:8b',
          messages: [
            { role: 'system', content: systemInstruction },
            { role: 'user', content: promptText }
          ],
          stream: false
        })
      });
      const data = await ollamaResponse.json();
      return data.message.content;

    default:
      throw new Error(`مزود الخدمة ${provider} غير مدعوم في معمارية الوكلاء.`);
  }
}

// المنسق والـ Orchestrator لتوزيع المهام
async function runMultiAgentCrew(userMessage, contextSnapshot, settings) {
  const text = userMessage.toLowerCase();
  
  // 1. تحديد أي الوكلاء مطلوبين بناءً على الكلمات المفتاحية
  const requiredAgents = [];
  
  // فحص زياد (Data Science)
  if (text.includes('data science') || text.includes('بيانات') || text.includes('علم البيانات') || text.includes('مستقل') || text.includes('خمسات') || text.includes('upwork') || text.includes('فريلانس') || text.includes('بورتفوليو') || text.includes('proposal') || text.includes('عرض مشروع')) {
    requiredAgents.push('ziad');
  }

  // فحص سلمى (المالية والحلال)
  if (text.includes('حلال') || text.includes('حرام') || text.includes('سهم') || text.includes('أسهم') || text.includes('تطهير') || text.includes('استثمار') || text.includes('صكوك') || text.includes('aaoifi') || text.includes('شريعة') || text.includes('ميزانية') || text.includes('مصاريف') || text.includes('توفير')) {
    requiredAgents.push('salma');
  }

  // فحص ياسر (التسويق والبراند)
  if (text.includes('بوست') || text.includes('منشور') || text.includes('تسويق') || text.includes('براند') || text.includes('تويتر') || text.includes('لينكد') || text.includes('محتوى') || text.includes('reach') || text.includes('خيط') || text.includes('سيرة ذاتية') || text.includes('bio')) {
    requiredAgents.push('yasser');
  }

  // فحص ريم (مستندات + بحث ويب)
  if (text.includes('pdf') || text.includes('عقد') || text.includes('ملف') || text.includes('اقرأ') || text.includes('حلل') || text.includes('ابحث') || text.includes('سعر ال') || text.includes('أخبار')) {
    requiredAgents.push('reem');
  }

  // V3: فحص زياد (مقابلات)
  if (text.includes('مقابلة') || text.includes('interview') || text.includes('تقييم') || text.includes('سؤال تقني')) {
    if (!requiredAgents.includes('ziad')) requiredAgents.push('ziad');
  }

  // V3: فحص زياد (عروض ذكية)
  if (text.includes('عرض ذكي') || text.includes('proposal') || text.includes('تسعير')) {
    if (!requiredAgents.includes('ziad')) requiredAgents.push('ziad');
  }

  // V3: فحص ياسر (LinkedIn)
  if (text.includes('لينكدإن') || text.includes('linkedin') || text.includes('headline') || text.includes('ssi') || text.includes('ملف شخصي')) {
    if (!requiredAgents.includes('yasser')) requiredAgents.push('yasser');
  }

  // V3: فحص الذاكرة
  if (text.includes('ذاكرة') || text.includes('تذكر') || text.includes('memory')) {
    if (!requiredAgents.includes('wafaa')) requiredAgents.push('wafaa');
  }

  // V4: فحص ليلى (الصحة والإنتاجية ومكافحة الاحتراق النفسي)
  if (text.includes('نشاط') || text.includes('احتراق') || text.includes('طاقة') || text.includes('نوم') || text.includes('تعب') || text.includes('إرهاق') || text.includes('burnout') || text.includes('sleep') || text.includes('layla') || text.includes('ليلى') || text.includes('عادات') || text.includes('سلوك') || text.includes('تراجع')) {
    if (!requiredAgents.includes('layla')) requiredAgents.push('layla');
  }

  // إذا لم يتطابق أي وكيل محدد، يتم توجيه الطلب لـ وفاء (المنسقة العامة) مباشرة
  if (requiredAgents.length === 0) {
    return await executeAgentCall('wafaa', `${userMessage}\n\n${contextSnapshot}`, settings);
  }

  console.log(`توزيع الطلب على طاقم الوكلاء: [${requiredAgents.join(', ')}]`);

  // 2. استدعاء الوكلاء المحددين بالتوازي
  const agentResponses = await Promise.all(
    requiredAgents.map(async (agentId) => {
      const prompt = `طلب المستخدم: "${userMessage}"
سياق البيانات للمستخدم:
${contextSnapshot}

ملاحظة هامة جداً: نفذ طلب المستخدم مباشرة وقدم المخرجات المطلوبة والحلول الجاهزة للتطبيق فورا بناءً على خبرتك وتخصصك الفني. لا تصف وظيفتك أو تتحدث عن دورك في الطاقم ولا تضع ترحيباً فرعياً، بل ابدأ فوراً بكتابة المطلوب والحلول والمسودات العملية.`;
      
      const response = await executeAgentCall(agentId, prompt, settings);
      return { agentId, name: AGENTS[agentId].name, response };
    })
  );

  // 3. وفاء (Orchestrator) تجمع النتائج وتصيغ الرد النهائي
  const mergerPrompt = `طلب المستخدم الأصلي: "${userMessage}"
  
الردود الواردة من طاقم الوكلاء المساعدين:
${agentResponses.map(r => `[${r.name}]:\n${r.response}\n---`).join('\n\n')}

يرجى دمج هذه الردود وصياغة رد نهائي متكامل ومقنع بالعربية الفصحى. 
ملاحظة هامة لـ وفاء: إذا أنتج الوكيل المساعد مسودات أو نصوصاً عملية (مثل كتابة نبذة تعريفية لـ LinkedIn أو كود أو منشورات)، اعرض النص الكامل والمسودات المنتجة كما هي في ردك النهائي للمستخدم مع إضافة التوجيهات المناسبة، وتجنب الاكتفاء بالوصف أو التلخيص النظري. نظم الرد باستخدام العناوين والرموز التعبيرية واجعله مريحاً وعملياً جداً للمستخدم.`;

  return await executeAgentCall('wafaa', mergerPrompt, settings);
}

module.exports = { runMultiAgentCrew, executeAgentCall };
