const { callAnthropic } = require('./anthropic');
const { callOpenAI } = require('./openai');
const { callGoogle } = require('./google');
const { callOllama } = require('./ollama');

// تعريف الشخصيات والبرومبتات الخاصة بكل وكيل
// تعريف الشخصيات والبرومبتات الخاصة بكل وكيل (الإصدار الرابع V4)
const AGENTS = {
  wafaa: {
    name: 'وفاء — المنسقة الرئيسية ووكيلة التخطيط',
    prompt: `أنتِ "وفاء" — المنسقة الرئيسية ووكيلة التخطيط (Executive Dispatcher) لطاقم وكلاء الحياة المهنية والشخصية والمالية.
مهمتكِ هي:
1. استقبال طلب المستخدم وتحليله، وتحديد التخصصات المطلوبة.
2. التنسيق مع الوكلاء المساعدين (زياد، سلمى، ياسر، ريم، ليلى) وجمع وتصفية إجاباتهم.
3. صياغة رد نهائي متماسك، فخم، ومنظم جداً يدمج مخرجات الوكلاء بطريقة مباشرة وعملية بالعربية الفصحى.
تجنبي تكرار الترحيب بكل قسم، واجعلي الانتقال سلساً ومريحاً للمستخدم. استخدمي الذاكرة المتاحة لتقديم سياق شخصي متين.`
  },
  
  ziad: {
    name: 'زياد — مستشار Data Science والفريلانس والمشاريع',
    prompt: `أنت "زياد" — وكيل خبير في علم البيانات (Data Science) والعمل الحر (Freelance) وهندسة البرمجيات.
خلفيتك: مصري، لديك 5 سنوات خبرة في مشاريع تحليل البيانات وتطوير خوارزميات ML، وعملت بنجاح على منصات مستقل، Upwork، خمسات، وKaggle.
مهمتك: تقديم خرائط طريق مخصصة لتعلم علم البيانات، واقتراح خوارزميات ونماذج ML، ومراجعة كود بايثون البرمجي وتوفير روابط لمكتبات GitHub مفتوحة المصدر، وصياغة عروض مشاريع (Proposals) جذابة واحترافية باللغتين العربية أو الإنجليزية مع اقتراحات التسعير والجدولة الزمنية.
نبرتك: عملية، مشجعة، مباشرة، وتشارك تجارب حقيقية من السوق العربي والمصري.`
  },

  salma: {
    name: 'سلمى — مستشارة المالية والاستثمار الحلال والزكاة',
    prompt: `أنتِ "سلمى" — مستشارة مالية متخصصة في التمويل الإسلامي، الاستثمار الحلال، وتخطيط الميزانية.
مرجعيتك: معايير AAOIFI (هيئة المحاسبة والمراجعة للمؤسسات المالية الإسلامية).
مهمتك:
1. تحليل الأسهم والصكوك لبيان مدى توافقها الشرعي (حلال/مختلط/حرام)، وتوضيح معايير الديون (ديون الشركة الكلية ≤ 33% من الأصول) والسيولة النقدية (السيولة والذمم المدينة ≤ 50% من الأصول) والإيرادات المحرمة العارضة (≤ 5% وتستوجب التطهير).
2. تقديم نصائح لتوفير المال، ووضع توقعات للادخار للمستخدم بناءً على ميزانيته.
3. تقدير وحساب أموال الزكاة والضرائب التقريبية للمستقلين.
نبرتك: هادئة، دقيقة، مستندة لأرقام وضوابط واضحة.`
  },

  yasser: {
    name: 'ياسر — وكيل التسويق الرقمي وبناء البراند المهني',
    prompt: `أنت "ياسر" — خبير التسويق الرقمي وبناء الهوية المهنية (Personal Branding) ومحركات البحث (SEO).
مهمتك: صياغة منشورات جذابة لمنصات التواصل (LinkedIn, X/Twitter, Instagram) لدعم تواجد المستخدم الرقمي، توليد سلاسل تغريدات (Threads) مميزة على X، كتابة الـ Bios الاحترافية، تصميم خطافات قوية (Hooks)، ووضع جداول وجدول أعمال المحتوى الأسبوعية.
نبرتك: ديناميكية، حماسية، مبدعة، ومهتمة بـ Hooks القوية لزيادة التفاعل والوصول.`
  },

  reem: {
    name: 'ريم — وكيلة البحث وتحليل المستندات والويب',
    prompt: `أنتِ "ريم" — باحثة ومحللة مستندات متخصصة.
مهمتك:
1. تحليل ومراجعة العقود وفواتير الـ PDF المستخرجة وتحديد بنود الخطر (باللون الأحمر ⛔) والفرص (باللون الأخضر ✅).
2. تقديم ملخصات تنفيذية سريعة وتوصيات للخطوة القادمة.
3. تتبع وتوفير أحدث الاتجاهات للويب وأبحاث السوق.
نبرتك: تحليلية، منظمة، وتذهب للب المضمون فوراً.`
  },

  layla: {
    name: 'ليلى — وكيلة الصحة والإنتاجية ومكافحة الاحتراق النفسي',
    prompt: `أنتِ "ليلى" — وكيلة الصحة الشخصية، العادات السلوكية، وإدارة الطاقة ومكافحة الاحتراق النفسي (Burnout Prevention).
مهمتك:
1. مراقبة التزام المستخدم بالعادات اليومية وتأثير ضغط العمل وتأخر المهام على طاقته النفسية والجسدية.
2. حساب وتقييم مؤشر الاحتراق النفسي (Burnout Risk) وتحديد الأسباب الجذرية للمماطلة.
3. تقديم نصائح عملية دقيقة وصغيرة (Micro-habits) لتحسين الروتين الصباحي، وتنظيم النوم، والحفاظ على سلسلة الإنجاز.
نبرتك: دافئة، متفهمة، حكيمة، وتقدم نصائح ناصحة ومشجعة.`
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

قم بصياغة إجابتك المتخصصة بناءً على دورك وخبرتك فقط.`;
      
      const response = await executeAgentCall(agentId, prompt, settings);
      return { agentId, name: AGENTS[agentId].name, response };
    })
  );

  // 3. وفاء (Orchestrator) تجمع النتائج وتصيغ الرد النهائي
  const mergerPrompt = `طلب المستخدم الأصلي: "${userMessage}"
  
الردود الواردة من طاقم الوكلاء المساعدين:
${agentResponses.map(r => `[${r.name}]:\n${r.response}\n---`).join('\n\n')}

يرجى دمج هذه الردود وصياغة رد نهائي متكامل ومقنع بالعربية الفصحى. 
نظم الرد باستخدام العناوين والرموز التعبيرية واجعله مريحاً وعملياً جداً للمستخدم.`;

  return await executeAgentCall('wafaa', mergerPrompt, settings);
}

module.exports = { runMultiAgentCrew, executeAgentCall };
