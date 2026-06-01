async function callOllama(prompt, model = 'aya:8b', baseURL = 'http://localhost:11434') {
  const host = baseURL || 'http://localhost:11434';
  const selectedModel = model || 'aya:8b';
  
  try {
    const response = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: selectedModel,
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
        ],
        stream: false
      })
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `رمز الحالة: ${response.status}`);
    }
    
    const data = await response.json();
    return data.message.content;
  } catch (error) {
    throw new Error(`فشل الاتصال بمزود Ollama المحلي (${host}). تأكد من تشغيل تطبيق Ollama محلياً وتثبيت النموذج المطلوبة (${selectedModel}). تفاصيل الخطأ: ${error.message}`);
  }
}

module.exports = { callOllama };
