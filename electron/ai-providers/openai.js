const { OpenAI } = require('openai');

async function callOpenAI(prompt, apiKey, model = 'gpt-4o') {
  if (!apiKey) {
    throw new Error('مفتاح API الخاص بـ OpenAI غير متوفر. يرجى تكوينه في قسم الإعدادات لتفعيل المساعدة "وفاء".');
  }
  
  const openai = new OpenAI({ apiKey });
  
  const response = await openai.chat.completions.create({
    model: model || 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `أنتِ "وفاء" — مساعدة ذكاء اصطناعي عربية متكاملة متخصصة في:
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
      },
      { role: 'user', content: prompt }
    ]
  });
  
  return response.choices[0].message.content;
}

module.exports = { callOpenAI };
