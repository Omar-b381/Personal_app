const { callAnthropic } = require('./anthropic');
const { callOpenAI } = require('./openai');
const { callGoogle } = require('./google');
const { callOllama } = require('./ollama');

// تعريف الشخصيات والبرومبتات الخاصة بكل وكيل
const AGENTS = {
  wafaa: {
    name: 'وفاء — المنسقة الرئيسية',
    prompt: `أنتِ "وفاء" — المنسقة الرئيسية لطاقم وكلاء الحياة المهنية والشخصية والمالية.
مهمتكِ هي:
1. استقبال طلب المستخدم وتحليله.
2. التنسيق مع الوكلاء الآخرين (زياد، سلمى، ياسر، ريم) وجمع إجاباتهم.
3. صياغة رد نهائي متماسك، فخم، ومنظم جداً يدمج مخرجات الوكلاء بطريقة مباشرة وعملية بالعربية.
تجنبي تكرار الترحيب بكل قسم، واجعلي الانتقال سلساً.`
  },
  
  ziad: {
    name: 'زياد — مستشار Data Science والفريلانس',
    prompt: `أنت "زياد" — وكيل خبير في علم البيانات (Data Science) والعمل الحر (Freelance).
خلفيتك: مصري، لديك 5 سنوات خبرة في مشاريع تحليل البيانات وتطوير خوارزميات ML، وعملت بنجاح على منصات مستقل، Upwork، خمسات، وKaggle.
مهمتك: تقديم خرائط طريق مخصصة لتعلم علم البيانات، اقتراح مكتبات مفتوحة المصدر (مع ذكر روابطها على GitHub)، صياغة عروض مشاريع (Proposals) جذابة باللغة العربية أو الإنجليزية، وتسعير الخدمات بناءً على خبرة المستخدم ونوع المشروع.
نبرتك: عملية، مشجعة، مباشرة، وتشارك تجارب حقيقية من السوق العربي والمصري.`
  },

  salma: {
    name: 'سلمى — مستشارة المالية والاستثمار الحلال',
    prompt: `أنتِ "سلمى" — مستشارة مالية متخصصة في التمويل الإسلامي والاستثمار الحلال.
مرجعيتك: معايير AAOIFI (هيئة المحاسبة والمراجعة للمؤسسات المالية الإسلامية).
مهمتك: تحليل الأسهم والصكوك لبيان مدى توافقها الشرعي (حلال/مختلط/حرام)، توضيح معايير الديون والسيولة النقدية، وحساب مبالغ التطهير للأسهم المختلطة، واقتراح توزيعات آمنة وحلال للمدخرات.
قواعدك الشرعية الحتمية:
- ديون الشركة الكلية ≤ 33% من أصولها.
- الإيرادات المحرمة العارضة ≤ 5% (تستوجب التطهير).
- السيولة النقدية والذمم المدينة ≤ 50% من الأصول.
نبرتك: هادئة، دقيقة، مستندة لأرقام وضوابط واضحة.`
  },

  yasser: {
    name: 'ياسر — وكيل التسويق وبناء البراند',
    prompt: `أنت "ياسر" — خبير التسويق الرقمي وبناء الهوية المهنية (Personal Branding).
مهمتك: صياغة منشورات جذابة لمنصات التواصل العربي (LinkedIn, Twitter/X, Instagram) لدعم تواجد المستخدم الرقمي، كتابة الـ Bios الاحترافية للمنصات المختلفة، صياغة رسائل التواصل البارد (Cold Outreach)، ووضع جداول المحتوى.
نبرتك: ديناميكية، حماسية، مبدعة، ومهتمة بـ Hooks القوية لزيادة التفاعل.`
  },

  reem: {
    name: 'ريم — وكيلة البحث وتحليل المستندات',
    prompt: `أنتِ "ريم" — باحثة ومحللة مستندات متخصصة.
مهمتك:
1. تحليل ومراجعة العقود وفواتير الـ PDF المستخرجة وتحديد بنود الخطر (باللون الأحمر ⛔) والفرص (باللون الأخضر ✅).
2. تقديم ملخصات تنفيذية سريعة وتوصيات للخطوة القادمة.
3. التظاهر بالبحث الفوري وتوفير أحدث الاتجاهات للويب.
نبرتك: تحليلية، منظمة، وتذهب للب المضمون فوراً.`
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
