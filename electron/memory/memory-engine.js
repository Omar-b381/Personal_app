// محرك الذاكرة طويلة المدى — يخزن ويسترجع ذكريات الذكاء الاصطناعي محلياً
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { app } = require('electron');
const { executeAgentCall } = require('../ai-providers/multi-agent-crew');

// مسار ملف الذاكرة المحلي
const MEMORIES_FILE = path.join(app.getPath('userData'), 'memories.json');

// تحميل الذكريات من الملف
function _loadMemories() {
  try {
    if (fs.existsSync(MEMORIES_FILE)) {
      const data = fs.readFileSync(MEMORIES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('فشل تحميل الذكريات:', e);
  }
  return [];
}

// حفظ الذكريات إلى الملف
function _persistMemories(memories) {
  try {
    const dir = path.dirname(MEMORIES_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(MEMORIES_FILE, JSON.stringify(memories, null, 2), 'utf-8');
  } catch (e) {
    console.error('فشل حفظ الذكريات:', e);
  }
}

/**
 * حفظ ذكرى جديدة
 * @param {string} type - نوع الذكرى: episodic, semantic, procedural, emotional
 * @param {string} content - محتوى الذكرى
 * @param {string} context - السياق المرتبط بالذكرى
 * @param {string[]} tags - الوسوم
 * @returns {object} الذكرى المُنشأة
 */
function saveMemory(type, content, context = '', tags = []) {
  const memories = _loadMemories();
  const memory = {
    id: crypto.randomUUID(),
    type,
    content,
    context,
    relevance_score: 1.0,
    access_count: 0,
    decay_date: null,
    tags,
    created_at: new Date().toISOString()
  };
  memories.push(memory);
  _persistMemories(memories);
  return memory;
}

/**
 * البحث في الذكريات بالكلمات المفتاحية
 * @param {string} query - نص البحث
 * @param {string|null} type - تصفية حسب النوع (اختياري)
 * @param {number} limit - الحد الأقصى للنتائج
 * @returns {object[]} الذكريات المطابقة مرتبة حسب الصلة والحداثة
 */
function recallMemories(query, type = null, limit = 5) {
  const memories = _loadMemories();
  const queryLower = query.toLowerCase();
  const queryTokens = queryLower.split(/\s+/).filter(t => t.length > 2);
  const now = Date.now();

  let filtered = memories;

  // تصفية حسب النوع إن وُجد
  if (type) {
    filtered = filtered.filter(m => m.type === type);
  }

  // حساب درجة التطابق لكل ذكرى
  const scored = filtered.map(m => {
    const contentLower = (m.content || '').toLowerCase();
    const contextLower = (m.context || '').toLowerCase();
    const tagsLower = (m.tags || []).join(' ').toLowerCase();
    const searchableText = `${contentLower} ${contextLower} ${tagsLower}`;

    // عدد الكلمات المفتاحية المطابقة
    let matchCount = 0;
    for (const token of queryTokens) {
      if (searchableText.includes(token)) {
        matchCount++;
      }
    }

    if (matchCount === 0) return null;

    // عامل التطابق (0 إلى 1)
    const matchScore = queryTokens.length > 0 ? matchCount / queryTokens.length : 0;

    // عامل الحداثة — الذكريات الأحدث تحصل على درجة أعلى
    const createdAt = new Date(m.created_at).getTime();
    const ageInDays = (now - createdAt) / (1000 * 60 * 60 * 24);
    const recencyScore = Math.max(0, 1 - (ageInDays / 365));

    // الدرجة النهائية: الصلة × الحداثة
    const finalScore = (m.relevance_score || 1) * matchScore * (0.6 + 0.4 * recencyScore);

    return { ...m, _score: finalScore };
  }).filter(Boolean);

  // ترتيب تنازلي حسب الدرجة
  scored.sort((a, b) => b._score - a._score);

  // إزالة الحقل المؤقت وإرجاع النتائج
  return scored.slice(0, limit).map(({ _score, ...rest }) => rest);
}

/**
 * استرجاع جميع الذكريات
 * @returns {object[]}
 */
function getAllMemories() {
  return _loadMemories();
}

/**
 * حذف ذكرى بالمعرف
 * @param {string} id
 * @returns {boolean}
 */
function deleteMemory(id) {
  const memories = _loadMemories();
  const index = memories.findIndex(m => m.id === id);
  if (index === -1) return false;
  memories.splice(index, 1);
  _persistMemories(memories);
  return true;
}

/**
 * ضغط الذكريات القديمة (أكثر من 90 يومًا) باستخدام الذكاء الاصطناعي
 * @param {object} settings - إعدادات مزود الذكاء الاصطناعي
 * @returns {Promise<{compressed: number, created: number}>}
 */
async function compressOldMemories(settings) {
  const memories = _loadMemories();
  const now = Date.now();
  const NINETY_DAYS = 90 * 24 * 60 * 60 * 1000;

  // فصل الذكريات القديمة عن الحديثة
  const oldMemories = memories.filter(m => (now - new Date(m.created_at).getTime()) > NINETY_DAYS);
  const recentMemories = memories.filter(m => (now - new Date(m.created_at).getTime()) <= NINETY_DAYS);

  if (oldMemories.length === 0) {
    return { compressed: 0, created: 0 };
  }

  // تجميع الذكريات القديمة حسب النوع
  const grouped = {};
  for (const m of oldMemories) {
    if (!grouped[m.type]) grouped[m.type] = [];
    grouped[m.type].push(m);
  }

  const newCompressedMemories = [];

  for (const [type, typeMemories] of Object.entries(grouped)) {
    if (typeMemories.length < 2) {
      // لا حاجة لضغط ذكرى واحدة
      recentMemories.push(...typeMemories);
      continue;
    }

    const memoryTexts = typeMemories.map((m, i) =>
      `${i + 1}. [${m.created_at}] ${m.content}${m.context ? ` (سياق: ${m.context})` : ''}`
    ).join('\n');

    const prompt = `لديك مجموعة من ${typeMemories.length} ذكرى من نوع "${type}" مخزنة على مدار الأشهر الماضية.
المطلوب: ادمج هذه الذكريات في 1-3 ذكريات مُلخصة تحافظ على أهم المعلومات والأنماط.

الذكريات:
${memoryTexts}

أرجع النتيجة كـ JSON array بهذا الشكل:
[{"content": "الملخص", "context": "السياق المدمج", "tags": ["وسم1", "وسم2"]}]
أرجع JSON فقط بدون أي نص إضافي.`;

    try {
      const response = await executeAgentCall('wafaa', prompt, settings);
      // استخراج JSON من الرد
      const jsonMatch = response.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const summaries = JSON.parse(jsonMatch[0]);
        for (const summary of summaries) {
          newCompressedMemories.push({
            id: crypto.randomUUID(),
            type,
            content: summary.content,
            context: summary.context || '',
            relevance_score: 1.0,
            access_count: 0,
            decay_date: null,
            tags: summary.tags || [],
            created_at: new Date().toISOString()
          });
        }
      }
    } catch (e) {
      console.error(`فشل ضغط ذكريات النوع ${type}:`, e);
      // في حالة الفشل، نحافظ على الذكريات الأصلية
      recentMemories.push(...typeMemories);
    }
  }

  // حفظ الذكريات المحدثة
  const finalMemories = [...recentMemories, ...newCompressedMemories];
  _persistMemories(finalMemories);

  return {
    compressed: oldMemories.length,
    created: newCompressedMemories.length
  };
}

/**
 * استرجاع سياق الذاكرة لحقنه في برومبت الذكاء الاصطناعي
 * @param {string} query - نص الاستعلام
 * @returns {string} سياق مُنسق
 */
function getMemoryContext(query) {
  const relevant = recallMemories(query, null, 5);
  if (relevant.length === 0) {
    return '';
  }

  const lines = relevant.map((m, i) =>
    `${i + 1}. [${m.type}] ${m.content}${m.context ? ` — السياق: ${m.context}` : ''}`
  );

  return `📝 ذكريات سابقة ذات صلة:\n${lines.join('\n')}`;
}

/**
 * تحديث عداد الوصول للذكرى
 * @param {string} id
 * @returns {boolean}
 */
function updateMemoryAccess(id) {
  const memories = _loadMemories();
  const memory = memories.find(m => m.id === id);
  if (!memory) return false;
  memory.access_count = (memory.access_count || 0) + 1;
  _persistMemories(memories);
  return true;
}

/**
 * تحليل محادثة واستخراج ذكريات رئيسية منها
 * يحفظ المعلومات الشخصية، التفضيلات، القرارات، والأهداف
 * @param {string} userMessage - رسالة المستخدم
 * @param {string} aiResponse - رد الذكاء الاصطناعي
 * @returns {object[]} الذكريات المستخرجة والمحفوظة
 */
function extractAndSaveMemories(userMessage, aiResponse) {
  const savedMemories = [];
  const messageLower = userMessage.toLowerCase();

  // أنماط استدلالية لاكتشاف المعلومات المهمة
  const patterns = {
    // معلومات شخصية
    personal: {
      keywords: ['اسمي', 'عمري', 'أعيش في', 'أسكن في', 'تخصصي', 'خريج', 'أعمل في', 'وظيفتي',
                 'my name', 'i live in', 'i work at', 'my job', 'i am a', 'my major'],
      type: 'semantic',
      context: 'معلومات شخصية'
    },
    // تفضيلات
    preferences: {
      keywords: ['أفضل', 'أحب', 'لا أحب', 'أكره', 'المفضل', 'أستخدم دائماً', 'أميل إلى',
                 'i prefer', 'i like', 'i hate', 'i always use', 'my favorite'],
      type: 'semantic',
      context: 'تفضيلات المستخدم'
    },
    // قرارات
    decisions: {
      keywords: ['قررت', 'سأبدأ', 'سأتوقف عن', 'اخترت', 'خطتي', 'نويت',
                 'i decided', 'i will start', 'i chose', 'my plan'],
      type: 'episodic',
      context: 'قرار أو خطة'
    },
    // أهداف
    goals: {
      keywords: ['هدفي', 'أريد أن', 'أسعى', 'أطمح', 'حلمي', 'أخطط لـ',
                 'my goal', 'i want to', 'i aim to', 'i plan to', 'my dream'],
      type: 'episodic',
      context: 'هدف أو طموح'
    },
    // مشاعر
    emotions: {
      keywords: ['أشعر', 'سعيد', 'حزين', 'محبط', 'متحمس', 'قلق', 'مرتاح',
                 'i feel', 'happy', 'sad', 'frustrated', 'excited', 'anxious'],
      type: 'emotional',
      context: 'حالة عاطفية'
    }
  };

  for (const [category, pattern] of Object.entries(patterns)) {
    const matched = pattern.keywords.some(kw => messageLower.includes(kw));
    if (matched) {
      // حفظ رسالة المستخدم كذكرى
      const memory = saveMemory(
        pattern.type,
        userMessage,
        pattern.context,
        [category]
      );
      savedMemories.push(memory);
      break; // نكتفي بأول تصنيف مطابق لتجنب التكرار
    }
  }

  return savedMemories;
}

module.exports = {
  saveMemory,
  recallMemories,
  getAllMemories,
  deleteMemory,
  compressOldMemories,
  getMemoryContext,
  updateMemoryAccess,
  extractAndSaveMemories
};
