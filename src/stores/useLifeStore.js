import { create } from 'zustand';

// البيانات التجريبية الغنية لتشغيل التطبيق فوراً
const INITIAL_TASKS = [
  { id: '1', title: 'تجهيز نموذج العرض المالي لعميل متجر العطور', priority: 'urgent_important', status: 'todo', estimated_minutes: 90, actual_minutes: 0, due_date: '2026-06-02', tags: ['الأعمال', 'مالية'] },
  { id: '2', title: 'كتابة ونشر بوست لينكدإن الأسبوعي عن بناء البراند الشخصي بالذكاء الاصطناعي', priority: 'important', status: 'in_progress', estimated_minutes: 45, actual_minutes: 20, due_date: '2026-06-01', tags: ['البراند', 'تسويق'] },
  { id: '3', title: 'دفع فاتورة اشتراك خادم الاستضافة والاستضافة السحابية', priority: 'urgent', status: 'todo', estimated_minutes: 15, actual_minutes: 0, due_date: '2026-06-01', tags: ['مصاريف'] },
  { id: '4', title: 'قراءة فصل من كتاب "العادات الذرية" لجيمس كلير', priority: 'neither', status: 'done', estimated_minutes: 30, actual_minutes: 35, due_date: '2026-05-31', tags: ['تطوير شخصي'] },
  { id: '5', title: 'مراجعة أداء منشورات تويتر وتجميع الأسئلة الأكثر شيوعاً للاستفادة منها في المحتوى القادم', priority: 'important', status: 'todo', estimated_minutes: 60, actual_minutes: 0, due_date: '2026-06-03', tags: ['البراند', 'أبحاث'] }
];

const INITIAL_TRANSACTIONS = [
  { id: '1', amount: 35000, currency: 'EGP', type: 'income', category: 'العمل الحر', subcategory: 'تطوير تطبيق ويب', description: 'الدفعة الثانية لمشروع شركة العقارات', date: '2026-05-28', is_recurring: false, tags: ['مشاريع', 'عملاء'] },
  { id: '2', amount: 15000, currency: 'EGP', type: 'income', category: 'راتب', subcategory: 'وظيفة أساسية', description: 'الراتب الشهري الأساسي للنصف الثاني من الشهر', date: '2026-05-31', is_recurring: true, tags: ['راتب'] },
  { id: '3', amount: 2800, currency: 'EGP', type: 'expense', category: 'المعيشة', subcategory: 'مشتريات بقالة', description: 'مشتريات البقالة الأسبوعية للمنزل', date: '2026-06-01', is_recurring: false, tags: ['طعام', 'منزل'] },
  { id: '4', amount: 1200, currency: 'EGP', type: 'expense', category: 'الاشتراكات', subcategory: 'أدوات إنتاجية', description: 'اشتراك شهري في أداة إدارة المهام الممتازة', date: '2026-05-25', is_recurring: true, tags: ['برمجيات'] },
  { id: '5', amount: 4500, currency: 'EGP', type: 'expense', category: 'التسويق', subcategory: 'إعلانات ممولة', description: 'حملة إعلانات لصفحة الفيس بوك والإنستغرام للخدمة الجديدة', date: '2026-05-30', is_recurring: false, tags: ['براند', 'نمو'] }
];

const INITIAL_HABITS = [
  { id: '1', name: 'الرياضة الصباحية (20 دقيقة)', frequency: 'daily', target_count: 1, category: 'health', color: '#EF4444', is_active: true },
  { id: '2', name: 'القراءة اليومية (10 صفحات)', frequency: 'daily', target_count: 1, category: 'learning', color: '#6366F1', is_active: true },
  { id: '3', name: 'كتابة تدوينة اليوميات والامتنان اليومي', frequency: 'daily', target_count: 1, category: 'journal', color: '#EC4899', is_active: true },
  { id: '4', name: 'التواصل مع جهة اتصال واحدة لتقوية النتورك', frequency: 'daily', target_count: 1, category: 'crm', color: '#8B5CF6', is_active: true }
];

const INITIAL_HABIT_LOGS = [
  { id: '101', habit_id: '1', date: '2026-06-01', completed_count: 1, note: 'تمارين كارديو خفيفة في المنزل', mood_rating: 4 },
  { id: '102', habit_id: '2', date: '2026-06-01', completed_count: 1, note: 'أنهيت فصل البرمجة الشيئية', mood_rating: 5 },
  { id: '103', habit_id: '1', date: '2026-05-31', completed_count: 1, note: 'جري نصف ساعة', mood_rating: 4 },
  { id: '104', habit_id: '2', date: '2026-05-31', completed_count: 0, note: 'كنت متعباً جداً ولم أقرأ اليوم', mood_rating: 2 }
];

const INITIAL_CRM_CONTACTS = [
  { id: '1', name: 'م. أحمد عبد الرحمن', title: 'مدير العمليات وشريك مؤسس', company: 'فنتك أرابيا', email: 'ahmed@fintech.ar', phone: '01012345678', linkedin_url: 'https://linkedin.com/in/ahmed-fintech', relationship_type: 'client', relationship_strength: 5, last_interaction: '2026-05-28', next_followup: '2026-06-05', notes: 'عميل محتمل لمشروع الأتمتة المالي. مهتم بالذكاء الاصطناعي.', tags: ['عميل مهتم', 'فنتك'] },
  { id: '2', name: 'د. منى الشاذلي', title: 'مستشارة أعمال ومستثمرة ملائكية', company: 'شركاء النمو', email: 'mona@growthpartners.com', phone: '01122233344', linkedin_url: 'https://linkedin.com/in/mona-investor', relationship_type: 'mentor', relationship_strength: 4, last_interaction: '2026-05-20', next_followup: '2026-06-15', notes: 'المرشدة الخاصة بي في رحلة ريادة الأعمال وتطوير البراند الشخصي.', tags: ['مرشد', 'استثمار'] },
  { id: '3', name: 'أنس المغربي', title: 'مطور واجهات أمامية أولى', company: 'حسوب', email: 'anas@hasoub.com', phone: '01299988877', linkedin_url: 'https://linkedin.com/in/anas-frontend', relationship_type: 'peer', relationship_strength: 3, last_interaction: '2026-05-30', next_followup: '2026-06-10', notes: 'زميل ومهندس محترف، نتناقش دوماً في تقنيات فرونت إند وواجهات المستخدم الرائعة.', tags: ['صديق مهني', 'تقنية'] }
];

const INITIAL_BRAND_PROFILE = {
  name: 'أحمد مصطفى',
  brand_name: 'أحمد مصطفى - AI & Automation Strategy',
  niche: 'أتمتة الأعمال باستخدام الذكاء الاصطناعي وتطوير الحلول السحابية للمؤسسات الناشئة والمستقلين',
  target_audience: 'رواد الأعمال، مدراء المشاريع، والمستقلون الراغبون في توفير وقتهم ومضاعفة كفاءتهم',
  value_proposition: 'أساعدك على تحويل أعمالك اليومية المكررة إلى نظام مؤتمت يعمل بالكامل بالذكاء الاصطناعي لتوفير 20+ ساعة أسبوعياً والتركيز على نمو براندك الشخصي وأرباحك.',
  tone_of_voice: {
    language: 'عربي/إنجليزي',
    style: 'مهني، عملي، مدعوم بالأرقام والأدلة، خفيف ومفهوم بدون تعقيدات أكاديمية.'
  },
  content_pillars: [
    'أدوات الذكاء الاصطناعي العملية وأتمتة المهام اليومية للإنتاجية الشخصية والعملية.',
    'دراسات حالة حقيقية (Case Studies) لمشاريع وتطبيقات قمت ببنائها وحساب العائد المالي لها.',
    'رحلتي الشخصية كمطور وتجربتي مع العمل الحر وبناء براند شخصي مستدام.'
  ],
  platforms: ['LinkedIn', 'Twitter/X', 'YouTube Shorts']
};

const INITIAL_CONTENT_ITEMS = [
  { id: '1', title: 'بوست الإعلان عن إطلاق أداة LifeOS', platform: 'LinkedIn', content_text: 'الحمد لله، بعد أشهر من العمل والدمج بين Electron والذكاء الاصطناعي، أطلقت اليوم LifeOS. التطبيق صممته لمساعدة المستقلين ورواد الأعمال على إدارة حياتهم وماليتهم وبناء هويتهم في مكان واحد بخصوصية تامة.\n\nمن أهم الميزات فيه المساعدة الذكية "وفاء" التي تقرأ سياقك المالي والعملي وتقترح خطتك.\n\nرأيكم يهمنا!', status: 'published', scheduled_date: '2026-06-01T09:00:00Z', published_url: 'https://linkedin.com/posts/ahmed-lifeos', ai_generated: true, performance_metrics: { views: 1250, likes: 88, comments: 24 }, content_pillar: 'رحلتي الشخصية' },
  { id: '2', title: 'خيط تويتر عن أتمتة المصاريف والمدخرات', platform: 'Twitter/X', content_text: '1/ هل فكرت يوماً أين تذهب أموالك كفريلانسر؟ في هذا الخيط سأشارككم طريقتي البسيطة لإدارة الدخل والميزانية باستخدام قاعدة 50/30/20 وكيف تطبقها برمجياً لتوفر وقتك وجهدك 🧵👇', status: 'scheduled', scheduled_date: '2026-06-02T16:00:00Z', published_url: '', ai_generated: true, performance_metrics: {}, content_pillar: 'أدوات الذكاء الاصطناعي والإنتاجية المالية' }
];

export const useLifeStore = create((set, get) => {
  // دالة مساعدة لجلب البيانات المخزنة محلياً أو العودة للقيم الافتراضية
  const getLocalData = (key, fallback) => {
    try {
      const data = localStorage.getItem(`lifeos_${key}`);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.error(`خطأ في قراءة localStorage لمفتاح ${key}:`, e);
      return fallback;
    }
  };

  // دالة مساعدة لحفظ البيانات محلياً
  const saveLocalData = (key, value) => {
    try {
      localStorage.setItem(`lifeos_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error(`خطأ في حفظ localStorage لمفتاح ${key}:`, e);
    }
  };

  return {
    // 1. البيانات وحالتها
    tasks: getLocalData('tasks', INITIAL_TASKS),
    transactions: getLocalData('transactions', INITIAL_TRANSACTIONS),
    habits: getLocalData('habits', INITIAL_HABITS),
    habitLogs: getLocalData('habit_logs', INITIAL_HABIT_LOGS),
    contacts: getLocalData('contacts', INITIAL_CRM_CONTACTS),
    brandProfile: getLocalData('brand_profile', INITIAL_BRAND_PROFILE),
    contentItems: getLocalData('content_items', INITIAL_CONTENT_ITEMS),
    
    // إعدادات التطبيق والمفاتيح الحساسة
    settings: {
      supabaseUrl: localStorage.getItem('lifeos_supabase_url') || '',
      supabaseKey: localStorage.getItem('lifeos_supabase_key') || '',
      anthropicApiKey: localStorage.getItem('lifeos_anthropic_key') || '',
      openaiApiKey: localStorage.getItem('lifeos_openai_key') || '',
      googleApiKey: localStorage.getItem('lifeos_google_key') || '',
      ollamaBaseUrl: localStorage.getItem('lifeos_ollama_url') || 'http://localhost:11434',
      activeAiProvider: localStorage.getItem('lifeos_active_provider') || 'anthropic',
      activeAiModel: localStorage.getItem('lifeos_active_model') || 'claude-3-5-sonnet-20241022',
      userName: localStorage.getItem('lifeos_user_name') || 'أحمد مصطفى'
    },

    // 2. عمليات التحكم بالمهام (Tasks Operations)
    addTask: (task) => {
      const newTasks = [...get().tasks, { id: crypto.randomUUID(), ...task, actual_minutes: 0, status: 'todo', created_at: new Date().toISOString() }];
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);
    },
    updateTask: (id, updatedFields) => {
      const newTasks = get().tasks.map(task => task.id === id ? { ...task, ...updatedFields } : task);
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);
    },
    deleteTask: (id) => {
      const newTasks = get().tasks.filter(task => task.id !== id);
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);
    },

    // 3. عمليات الشؤون المالية (Finance Operations)
    addTransaction: (transaction) => {
      const newTransactions = [{ id: crypto.randomUUID(), ...transaction, date: transaction.date || new Date().toISOString().split('T')[0], created_at: new Date().toISOString() }, ...get().transactions];
      set({ transactions: newTransactions });
      saveLocalData('transactions', newTransactions);
    },
    deleteTransaction: (id) => {
      const newTransactions = get().transactions.filter(t => t.id !== id);
      set({ transactions: newTransactions });
      saveLocalData('transactions', newTransactions);
    },

    // 4. عمليات تتبع العادات (Habits Operations)
    addHabit: (habit) => {
      const newHabits = [...get().habits, { id: crypto.randomUUID(), ...habit, is_active: true, created_at: new Date().toISOString() }];
      set({ habits: newHabits });
      saveLocalData('habits', newHabits);
    },
    deleteHabit: (id) => {
      const newHabits = get().habits.filter(h => h.id !== id);
      const newLogs = get().habitLogs.filter(l => l.habit_id !== id);
      set({ habits: newHabits, habitLogs: newLogs });
      saveLocalData('habits', newHabits);
      saveLocalData('habit_logs', newLogs);
    },
    toggleHabitComplete: (habitId, date, moodRating = 4, note = '') => {
      const existingLogIndex = get().habitLogs.findIndex(log => log.habit_id === habitId && log.date === date);
      let newLogs = [...get().habitLogs];
      
      if (existingLogIndex >= 0) {
        // إذا كان السجل موجوداً نقوم بإلغائه
        newLogs.splice(existingLogIndex, 1);
      } else {
        // إضافة سجل إتمام العادة
        newLogs.push({
          id: crypto.randomUUID(),
          habit_id: habitId,
          date,
          completed_count: 1,
          mood_rating: moodRating,
          note
        });
      }
      set({ habitLogs: newLogs });
      saveLocalData('habit_logs', newLogs);
    },

    // 5. عمليات إدارة العلاقات (CRM Operations)
    addContact: (contact) => {
      const newContacts = [{ id: crypto.randomUUID(), ...contact, last_interaction: contact.last_interaction || new Date().toISOString().split('T')[0] }, ...get().contacts];
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);
    },
    updateContact: (id, updatedFields) => {
      const newContacts = get().contacts.map(c => c.id === id ? { ...c, ...updatedFields } : c);
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);
    },
    deleteContact: (id) => {
      const newContacts = get().contacts.filter(c => c.id !== id);
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);
    },

    // 6. عمليات البراند الشخصي والمحتوى (Brand & Content)
    updateBrandProfile: (profile) => {
      const newProfile = { ...get().brandProfile, ...profile };
      set({ brandProfile: newProfile });
      saveLocalData('brand_profile', newProfile);
    },
    addContentItem: (item) => {
      const newContent = [{ id: crypto.randomUUID(), ...item, created_at: new Date().toISOString() }, ...get().contentItems];
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);
    },
    updateContentItem: (id, updatedFields) => {
      const newContent = get().contentItems.map(item => item.id === id ? { ...item, ...updatedFields } : item);
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);
    },
    deleteContentItem: (id) => {
      const newContent = get().contentItems.filter(item => item.id !== id);
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);
    },

    // 7. حفظ الإعدادات ومفاتيح الـ API
    updateSettings: (newSettings) => {
      const updated = { ...get().settings, ...newSettings };
      set({ settings: updated });
      
      // حفظ كل إعداد محلياً منفصلاً لسهولة التعامل والتوافق مع Electron
      if (newSettings.supabaseUrl !== undefined) localStorage.setItem('lifeos_supabase_url', newSettings.supabaseUrl);
      if (newSettings.supabaseKey !== undefined) localStorage.setItem('lifeos_supabase_key', newSettings.supabaseKey);
      if (newSettings.anthropicApiKey !== undefined) localStorage.setItem('lifeos_anthropic_key', newSettings.anthropicApiKey);
      if (newSettings.openaiApiKey !== undefined) localStorage.setItem('lifeos_openai_key', newSettings.openaiApiKey);
      if (newSettings.googleApiKey !== undefined) localStorage.setItem('lifeos_google_key', newSettings.googleApiKey);
      if (newSettings.ollamaBaseUrl !== undefined) localStorage.setItem('lifeos_ollama_url', newSettings.ollamaBaseUrl);
      if (newSettings.activeAiProvider !== undefined) localStorage.setItem('lifeos_active_provider', newSettings.activeAiProvider);
      if (newSettings.activeAiModel !== undefined) localStorage.setItem('lifeos_active_model', newSettings.activeAiModel);
      if (newSettings.userName !== undefined) localStorage.setItem('lifeos_user_name', newSettings.userName);

      // تمرير المفاتيح لبيئة Electron للحفظ الآمن محلياً
      if (window.electronAPI) {
        if (newSettings.anthropicApiKey !== undefined) window.electronAPI.saveSetting('anthropicKey', newSettings.anthropicApiKey);
        if (newSettings.openaiApiKey !== undefined) window.electronAPI.saveSetting('openaiKey', newSettings.openaiApiKey);
        if (newSettings.googleApiKey !== undefined) window.electronAPI.saveSetting('googleKey', newSettings.googleApiKey);
        if (newSettings.ollamaBaseUrl !== undefined) window.electronAPI.saveSetting('ollamaUrl', newSettings.ollamaBaseUrl);
      }
    },

    // 8. جلب الإعدادات المخزنة في Electron عند بدء التشغيل
    loadSettingsFromElectron: async () => {
      if (window.electronAPI) {
        const anthropic = await window.electronAPI.getSetting('anthropicKey');
        const openai = await window.electronAPI.getSetting('openaiKey');
        const google = await window.electronAPI.getSetting('googleKey');
        const ollama = await window.electronAPI.getSetting('ollamaUrl');

        set(state => {
          const updated = {
            ...state.settings,
            anthropicApiKey: anthropic || state.settings.anthropicApiKey,
            openaiApiKey: openai || state.settings.openaiApiKey,
            googleApiKey: google || state.settings.googleApiKey,
            ollamaBaseUrl: ollama || state.settings.ollamaBaseUrl
          };
          
          return { settings: updated };
        });
      }
    }
  };
});
