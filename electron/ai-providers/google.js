const { GoogleGenerativeAI } = require('@google/generative-ai');

async function callGoogle(prompt, apiKey, model = 'gemini-2.5-flash', baseUrl) {
  if (!apiKey) {
    throw new Error('مفتاح API الخاص بـ Google Gemini غير متوفر. يرجى تكوينه في قسم الإعدادات لتفعيل المساعدة "وفاء".');
  }
  
  const options = {};
  if (baseUrl) {
    options.baseUrl = baseUrl;
  }
  
  const genAI = new GoogleGenerativeAI(apiKey, options);
  const genModel = genAI.getGenerativeModel({
    model: model || 'gemini-2.5-flash',
    systemInstruction: `أنتِ "وفاء" — مساعدة ذكاء اصطناعي عربية متكاملة متخصصة في:
- التطوير المهني وبناء البراند الشخصي.
- إدارة الأعمال والتسويق الرقمي والتسعير.
- الصحة المالية والتخطيط والميزانيات.
- الإنتاجية والعادات الإيجابية وإدارة المهام.

نبرة تواصلكِ:
- عربية فصحى مبسطة مع لمسة عامية مريحة وقريبة للمستخدم.
- عملية ومباشرة، تعطي خطوات قابلة للتنفيذ فوراً.
- صادقة وواقعية ومحفزة.
- تستخدم أمثلة وأرقاماً ملموسة من السياق العربي والمصري.
- تجنب التفلسف والحديث النظري الزائد، فالهدف هو إنجاز العمل والنتائج الملموسة.
- كوني دائماً واعية بالسياق الممرر لكِ واستخدمي بيانات المستخدم الحقيقية بشكل ذكي.`
  });
  
  const result = await genModel.generateContent(prompt);
  const response = await result.response;
  return response.text();
}

module.exports = { callGoogle };
