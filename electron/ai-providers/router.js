const { runMultiAgentCrew } = require('./multi-agent-crew');

async function handleAIRequest({ task, prompt, provider, apiKey, model, baseUrl, context }) {
  // إعادة بناء كائن الإعدادات الموحد للوكلاء الفرعيين بناءً على المدخلات الحالية للمستخدم
  const settings = {
    activeAiProvider: provider || 'anthropic',
    
    anthropicApiKey: provider === 'anthropic' ? apiKey : '',
    anthropicBaseUrl: provider === 'anthropic' ? baseUrl : 'https://api.anthropic.com',
    anthropicModel: provider === 'anthropic' ? model : 'claude-3-5-sonnet-20241022',
    
    openaiApiKey: provider === 'openai' ? apiKey : '',
    openaiBaseUrl: provider === 'openai' ? baseUrl : 'https://api.openai.com/v1',
    openaiModel: provider === 'openai' ? model : 'gpt-4o',
    
    googleApiKey: provider === 'google' ? apiKey : '',
    googleBaseUrl: provider === 'google' ? baseUrl : 'https://generativelanguage.googleapis.com',
    googleModel: provider === 'google' ? model : 'gemini-2.5-flash',
    
    ollamaBaseUrl: provider === 'ollama' ? baseUrl : 'http://localhost:11434',
    ollamaModel: provider === 'ollama' ? model : 'aya:8b',
    
    customApiKey: provider === 'custom' ? apiKey : '',
    customBaseUrl: provider === 'custom' ? baseUrl : '',
    customModel: provider === 'custom' ? model : ''
  };

  // V2: إذا كانت المهمة هي توليد خارطة طريق أو كتابة عرض مشروع، نتصل بالوكيل زياد مباشرة لضمان الحصول على رد مخصص ونظيف
  if (task === 'generate_roadmap' || task === 'write_proposal') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('ziad', prompt, settings);
  }

  // تشغيل طلب المستخدم عبر طاقم الوكلاء المنسقين
  return await runMultiAgentCrew(prompt, context || '', settings);
}

module.exports = { handleAIRequest };
