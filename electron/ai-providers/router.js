const { callAnthropic } = require('./anthropic');
const { callOpenAI } = require('./openai');
const { callGoogle } = require('./google');
const { callOllama } = require('./ollama');

async function handleAIRequest({ task, prompt, provider, apiKey, model, baseUrl }) {
  // تحديد المزود تلقائياً بناء على نوع المهمة إذا لم يتم تحديده صراحة
  let selectedProvider = provider;
  if (!selectedProvider) {
    const routing = {
      "personal_brand":    "anthropic",   // Claude أفضل للكتابة والبراند الشخصي
      "code_generation":   "openai",      // GPT أفضل للكود والمنطق البرمجي
      "data_analysis":     "google",      // Gemini أفضل لتحليل البيانات الكبيرة والملخصات
      "sensitive_data":    "ollama",      // Ollama المحلي للخصوصية التامة والبيانات الحساسة
      "quick_task":        "openai",      // GPT-4o-mini للمهمات السريعة والاستجابات البسيطة
      "deep_analysis":     "anthropic",   // Claude Opus/Sonnet للتحليل العميق
    };
    selectedProvider = routing[task] || "anthropic";
  }

  // توجيه المكالمة إلى المزود المختار
  switch (selectedProvider.toLowerCase()) {
    case 'anthropic':
      return await callAnthropic(prompt, apiKey, model, baseUrl);
    case 'openai':
      return await callOpenAI(prompt, apiKey, model, baseUrl);
    case 'google':
      return await callGoogle(prompt, apiKey, model, baseUrl);
    case 'ollama':
      return await callOllama(prompt, model, baseUrl);
    case 'custom':
      // استخدام تكامل OpenAI المخصص (OpenAI-compatible) بتمرير العنوان الخاص
      return await callOpenAI(prompt, apiKey, model, baseUrl);
    default:
      throw new Error(`مزود الخدمة "${selectedProvider}" غير معروف أو غير معرّف حالياً.`);
  }
}

module.exports = { handleAIRequest };
