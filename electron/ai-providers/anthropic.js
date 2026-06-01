const { Anthropic } = require('@anthropic-ai/sdk');

async function callAnthropic(prompt, apiKey, model = 'claude-3-5-sonnet-20241022', baseUrl) {
  if (!apiKey) {
    throw new Error('مفتاح API الخاص بـ Anthropic غير متوفر. يرجى تكوينه في قسم الإعدادات لتفعيل المساعدة "وفاء".');
  }
  
  const options = { apiKey };
  if (baseUrl) {
    options.baseURL = baseUrl;
  }
  
  const anthropic = new Anthropic(options);
  
  const response = await anthropic.messages.create({
    model: model || 'claude-3-5-sonnet-20241022',
    max_tokens: 4000,
    system: `أنتِ "وفاء" — مساعدة ذكاء اصطناعي عربية متكاملة متخصصة في:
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
- كوني دائماً واعية بالسياق الممرر لكِ واستخدمي بيانات المستخدم الحقيقية بشكل ذكي.`,
    messages: [
      { role: 'user', content: prompt }
    ]
  });
  
  return response.content[0].text;
}

module.exports = { callAnthropic };
