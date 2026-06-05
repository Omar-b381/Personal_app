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

  // V3: مهام مدرب المقابلات
  if (task === 'interview_evaluate' || task === 'interview_summary') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('ziad', prompt, settings);
  }

  // V3: مهام مولّد العروض الذكي
  if (task === 'proposal_analyze' || task === 'proposal_generate' || task === 'proposal_pricing') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('ziad', prompt, settings);
  }

  // V3: مهام محسّن LinkedIn
  if (task === 'linkedin_headline' || task === 'linkedin_about' || task === 'linkedin_experience' || task === 'linkedin_skills' || task === 'linkedin_ssi') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('yasser', prompt, settings);
  }

  // V3: مهام التعلم والذاكرة
  if (task === 'morning_brief' || task === 'weekly_review') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('wafaa', prompt, settings);
  }

  // V4: مهام التغريدات والسوشيال المهنية
  if (task === 'tweet_generation') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('yasser', prompt, settings);
  }

  // V4: تشخيص النشاط والاحتراق النفسي
  if (task === 'activity_diagnostic') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('layla', prompt, settings);
  }

  // V4: فحص الأتمتة الكاملة
  if (task === 'autonomous_automation') {
    const { executeAgentCall } = require('./multi-agent-crew');
    return await executeAgentCall('wafaa', prompt, settings);
  }

  // تشغيل طلب المستخدم عبر طاقم الوكلاء المنسقين
  return await runMultiAgentCrew(prompt, context || '', settings);
}

module.exports = { handleAIRequest };
