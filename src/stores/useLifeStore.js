import { create } from 'zustand';
import { supabase, updateGlobalSupabase } from '../lib/supabase';

// الهوية الثابتة لملف المستخدم الفردي على نسخة سطح المكتب لضمان التحديث على نفس السجل
const USER_PROFILE_ID = '00000000-0000-0000-0000-000000000000';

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
    // 1. البيانات وحالتها (تم تصفير البيانات الافتراضية بالكامل والاعتماد على قاعدة البيانات)
    tasks: getLocalData('tasks', []),
    transactions: getLocalData('transactions', []),
    habits: getLocalData('habits', []),
    habitLogs: getLocalData('habit_logs', []),
    contacts: getLocalData('contacts', []),
    brandProfile: getLocalData('brand_profile', {
      id: USER_PROFILE_ID,
      name: '',
      brand_name: '',
      niche: '',
      target_audience: '',
      value_proposition: '',
      tone_of_voice: { language: '', style: '' },
      content_pillars: [],
      platforms: []
    }),
    contentItems: getLocalData('content_items', []),
    stocks: getLocalData('stocks', []),
    notifications: getLocalData('notifications', []),
    customRoadmap: getLocalData('custom_roadmap', null),
    invoices: getLocalData('invoices', []),
    workSessions: getLocalData('work_sessions', []),
    
    // V3: بيانات الذاكرة والمقابلات والعروض والأتمتة
    memories: getLocalData('memories', []),
    interviewSessions: getLocalData('interview_sessions', []),
    proposals: getLocalData('proposals', []),
    automationRules: getLocalData('automation_rules', []),
    
    // V5: state keys
    socialQueue: getLocalData('social_queue', []),
    freelanceLeads: getLocalData('freelance_leads', []),
    automationFailures: getLocalData('automation_failures', []),
    
    // إعدادات التطبيق والمفاتيح الحساسة
    settings: {
      userName: localStorage.getItem('lifeos_user_name') || 'مستخدم جديد',
      activeAiProvider: localStorage.getItem('lifeos_active_provider') || 'anthropic',
      
      supabaseUrl: localStorage.getItem('lifeos_supabase_url') || '',
      supabaseKey: localStorage.getItem('lifeos_supabase_key') || '',
      
      // إعدادات Anthropic Claude
      anthropicApiKey: localStorage.getItem('lifeos_anthropic_key') || '',
      anthropicBaseUrl: localStorage.getItem('lifeos_anthropic_url') || 'https://api.anthropic.com',
      anthropicModel: localStorage.getItem('lifeos_anthropic_model') || 'claude-3-5-sonnet-20241022',

      // إعدادات OpenAI GPT
      openaiApiKey: localStorage.getItem('lifeos_openai_key') || '',
      openaiBaseUrl: localStorage.getItem('lifeos_openai_url') || 'https://api.openai.com/v1',
      openaiModel: localStorage.getItem('lifeos_openai_model') || 'gpt-4o',

      // إعدادات Google Gemini
      googleApiKey: localStorage.getItem('lifeos_google_key') || '',
      googleBaseUrl: localStorage.getItem('lifeos_google_url') || 'https://generativelanguage.googleapis.com',
      googleModel: localStorage.getItem('lifeos_google_model') || 'gemini-2.5-flash',

      // إعدادات Ollama (محلي)
      ollamaApiKey: '',
      ollamaBaseUrl: localStorage.getItem('lifeos_ollama_url') || 'http://localhost:11434',
      ollamaModel: localStorage.getItem('lifeos_ollama_model') || 'aya:8b',

      // إعدادات مزود مخصص (OpenAI-compatible)
      customApiKey: localStorage.getItem('lifeos_custom_key') || '',
      customBaseUrl: localStorage.getItem('lifeos_custom_url') || '',
      customModel: localStorage.getItem('lifeos_custom_model') || '',

      // V3: إعدادات التكاملات الخارجية
      linkedinToken: localStorage.getItem('lifeos_linkedin_token') || '',
      twitterApiKey: localStorage.getItem('lifeos_twitter_api_key') || '',
      twitterApiSecret: localStorage.getItem('lifeos_twitter_api_secret') || '',
      twitterAccessToken: localStorage.getItem('lifeos_twitter_access_token') || '',
      whatsappEnabled: localStorage.getItem('lifeos_whatsapp_enabled') === 'true',
      emailSmtpHost: localStorage.getItem('lifeos_email_smtp_host') || '',
      emailSmtpUser: localStorage.getItem('lifeos_email_smtp_user') || '',
      emailSmtpPass: localStorage.getItem('lifeos_email_smtp_pass') || '',
      emailFrom: localStorage.getItem('lifeos_email_from') || '',
      arabicTtsVoice: localStorage.getItem('lifeos_arabic_tts_voice') || '',
      arabicTtsEnabled: localStorage.getItem('lifeos_arabic_tts_enabled') === 'true'
    },

    // دالة تهيئة الاتصال بـ Supabase وجلب البيانات كاملة
    syncWithSupabase: async () => {
      const { supabaseUrl, supabaseKey } = get().settings;
      if (!supabaseUrl || !supabaseKey) return false;

      // تحديث العميل العام
      const client = updateGlobalSupabase(supabaseUrl, supabaseKey);
      if (!client) return false;

      try {
        console.log("جاري رفع ومزامنة البيانات المحلية إلى Supabase (مزامنة اتجاه واحد)...");
        
        // 1. ملف المستخدم والبراند
        const brandProfile = get().brandProfile;
        if (brandProfile) {
          await client.from('user_profile').upsert(brandProfile);
        }

        // 2. المهام
        const tasks = get().tasks;
        if (tasks.length > 0) {
          await client.from('tasks').upsert(tasks);
        }

        // 3. المعاملات المالية
        const transactions = get().transactions;
        if (transactions.length > 0) {
          await client.from('transactions').upsert(transactions);
        }

        // 4. العادات
        const habits = get().habits;
        if (habits.length > 0) {
          await client.from('habits').upsert(habits);
        }

        // 5. سجل العادات
        const habitLogs = get().habitLogs;
        if (habitLogs.length > 0) {
          await client.from('habit_logs').upsert(habitLogs);
        }

        // 6. جهات الاتصال
        const contacts = get().contacts;
        if (contacts.length > 0) {
          await client.from('contacts').upsert(contacts);
        }

        // 7. تقويم المحتوى
        const contentItems = get().contentItems;
        if (contentItems.length > 0) {
          await client.from('content_items').upsert(contentItems);
        }

        // 8. المحفظة الاستثمارية للأسهم
        const stocks = get().stocks;
        if (stocks.length > 0) {
          await client.from('stocks').upsert(stocks);
        }

        // V3: مزامنة الجداول الجديدة
        const memories = get().memories;
        if (memories.length > 0) {
          await client.from('ai_memories').upsert(memories);
        }

        const interviewSessions = get().interviewSessions;
        if (interviewSessions.length > 0) {
          await client.from('interview_sessions').upsert(interviewSessions);
        }

        const proposals = get().proposals;
        if (proposals.length > 0) {
          await client.from('proposals').upsert(proposals);
        }

        const automationRules = get().automationRules;
        if (automationRules.length > 0) {
          await client.from('automation_rules').upsert(automationRules);
        }

        // V5: Sync tables
        const socialQueue = get().socialQueue;
        if (socialQueue.length > 0) {
          await client.from('social_queue').upsert(socialQueue);
        }

        const freelanceLeads = get().freelanceLeads;
        if (freelanceLeads.length > 0) {
          await client.from('freelance_leads').upsert(freelanceLeads);
        }

        const automationFailures = get().automationFailures;
        if (automationFailures.length > 0) {
          await client.from('automation_failures').upsert(automationFailures);
        }

        console.log("تم رفع ومزامنة جميع البيانات المحلية بنجاح!");
        return true;
      } catch (error) {
        console.error("خطأ أثناء مزامنة Supabase:", error);
        return false;
      }
    },

    // 2. عمليات التحكم بالمهام (Tasks Operations)
    addTask: async (task) => {
      const newTask = { id: crypto.randomUUID(), ...task, actual_minutes: 0, status: 'todo', created_at: new Date().toISOString() };
      const newTasks = [...get().tasks, newTask];
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);

      if (supabase) {
        try {
          await supabase.from('tasks').insert(newTask);
        } catch (e) {
          console.error("فشل المزامنة لـ Supabase:", e);
        }
      }
    },
    updateTask: async (id, updatedFields) => {
      const newTasks = get().tasks.map(task => task.id === id ? { ...task, ...updatedFields } : task);
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);

      if (supabase) {
        try {
          await supabase.from('tasks').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error("فشل تحديث Supabase:", e);
        }
      }
    },
    deleteTask: async (id) => {
      const newTasks = get().tasks.filter(task => task.id !== id);
      set({ tasks: newTasks });
      saveLocalData('tasks', newTasks);

      if (supabase) {
        try {
          await supabase.from('tasks').delete().eq('id', id);
        } catch (e) {
          console.error("فشل حذف من Supabase:", e);
        }
      }
    },

    // 3. عمليات الشؤون المالية (Finance Operations)
    addTransaction: async (transaction) => {
      const newTransaction = { id: crypto.randomUUID(), ...transaction, date: transaction.date || new Date().toISOString().split('T')[0], created_at: new Date().toISOString() };
      const newTransactions = [newTransaction, ...get().transactions];
      set({ transactions: newTransactions });
      saveLocalData('transactions', newTransactions);

      if (supabase) {
        try {
          await supabase.from('transactions').insert(newTransaction);
        } catch (e) {
          console.error(e);
        }
      }
    },
    deleteTransaction: async (id) => {
      const newTransactions = get().transactions.filter(t => t.id !== id);
      set({ transactions: newTransactions });
      saveLocalData('transactions', newTransactions);

      if (supabase) {
        try {
          await supabase.from('transactions').delete().eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },

    // 4. عمليات تتبع العادات (Habits Operations)
    addHabit: async (habit) => {
      const newHabit = { id: crypto.randomUUID(), ...habit, is_active: true, created_at: new Date().toISOString() };
      const newHabits = [...get().habits, newHabit];
      set({ habits: newHabits });
      saveLocalData('habits', newHabits);

      if (supabase) {
        try {
          await supabase.from('habits').insert(newHabit);
        } catch (e) {
          console.error(e);
        }
      }
    },
    deleteHabit: async (id) => {
      const newHabits = get().habits.filter(h => h.id !== id);
      const newLogs = get().habitLogs.filter(l => l.habit_id !== id);
      set({ habits: newHabits, habitLogs: newLogs });
      saveLocalData('habits', newHabits);
      saveLocalData('habit_logs', newLogs);

      if (supabase) {
        try {
          await supabase.from('habits').delete().eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },
    toggleHabitComplete: async (habitId, date, moodRating = 4, note = '') => {
      const existingLogIndex = get().habitLogs.findIndex(log => log.habit_id === habitId && log.date === date);
      let newLogs = [...get().habitLogs];
      
      if (existingLogIndex >= 0) {
        const targetLog = newLogs[existingLogIndex];
        newLogs.splice(existingLogIndex, 1);
        set({ habitLogs: newLogs });
        saveLocalData('habit_logs', newLogs);
        
        if (supabase) {
          try {
            await supabase.from('habit_logs').delete().eq('id', targetLog.id);
          } catch (e) {
            console.error(e);
          }
        }
      } else {
        const newLog = {
          id: crypto.randomUUID(),
          habit_id: habitId,
          date,
          completed_count: 1,
          mood_rating: moodRating,
          note
        };
        newLogs.push(newLog);
        set({ habitLogs: newLogs });
        saveLocalData('habit_logs', newLogs);

        if (supabase) {
          try {
            await supabase.from('habit_logs').insert(newLog);
          } catch (e) {
            console.error(e);
          }
        }
      }
    },

    // 5. عمليات إدارة العلاقات (CRM Operations)
    addContact: async (contact) => {
      const newContact = { id: crypto.randomUUID(), ...contact, last_interaction: contact.last_interaction || new Date().toISOString().split('T')[0], created_at: new Date().toISOString() };
      const newContacts = [newContact, ...get().contacts];
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);

      if (supabase) {
        try {
          await supabase.from('contacts').insert(newContact);
        } catch (e) {
          console.error(e);
        }
      }
    },
    updateContact: async (id, updatedFields) => {
      const newContacts = get().contacts.map(c => c.id === id ? { ...c, ...updatedFields } : c);
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);

      if (supabase) {
        try {
          await supabase.from('contacts').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },
    deleteContact: async (id) => {
      const newContacts = get().contacts.filter(c => c.id !== id);
      set({ contacts: newContacts });
      saveLocalData('contacts', newContacts);

      if (supabase) {
        try {
          await supabase.from('contacts').delete().eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },

    // 6. عمليات البراند الشخصي والمحتوى (Brand & Content)
    updateBrandProfile: async (profile) => {
      const newProfile = { ...get().brandProfile, ...profile, id: USER_PROFILE_ID };
      set({ brandProfile: newProfile });
      saveLocalData('brand_profile', newProfile);

      if (supabase) {
        try {
          await supabase.from('user_profile').upsert(newProfile);
        } catch (e) {
          console.error(e);
        }
      }
    },
    addContentItem: async (item) => {
      const newContentItem = { id: crypto.randomUUID(), ...item, created_at: new Date().toISOString() };
      const newContent = [newContentItem, ...get().contentItems];
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);

      if (supabase) {
        try {
          await supabase.from('content_items').insert(newContentItem);
        } catch (e) {
          console.error(e);
        }
      }
    },
    updateContentItem: async (id, updatedFields) => {
      const newContent = get().contentItems.map(item => item.id === id ? { ...item, ...updatedFields } : item);
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);

      if (supabase) {
        try {
          await supabase.from('content_items').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },
    deleteContentItem: async (id) => {
      const newContent = get().contentItems.filter(item => item.id !== id);
      set({ contentItems: newContent });
      saveLocalData('content_items', newContent);

      if (supabase) {
        try {
          await supabase.from('content_items').delete().eq('id', id);
        } catch (e) {
          console.error(e);
        }
      }
    },

    // 7. حفظ الإعدادات ومفاتيح الـ API
    updateSettings: (newSettings) => {
      const updated = { ...get().settings, ...newSettings };
      set({ settings: updated });
      
      // حفظ في localStorage
      if (newSettings.userName !== undefined) localStorage.setItem('lifeos_user_name', newSettings.userName);
      if (newSettings.activeAiProvider !== undefined) localStorage.setItem('lifeos_active_provider', newSettings.activeAiProvider);
      
      if (newSettings.supabaseUrl !== undefined) localStorage.setItem('lifeos_supabase_url', newSettings.supabaseUrl);
      if (newSettings.supabaseKey !== undefined) localStorage.setItem('lifeos_supabase_key', newSettings.supabaseKey);
      
      if (newSettings.anthropicApiKey !== undefined) localStorage.setItem('lifeos_anthropic_key', newSettings.anthropicApiKey);
      if (newSettings.anthropicBaseUrl !== undefined) localStorage.setItem('lifeos_anthropic_url', newSettings.anthropicBaseUrl);
      if (newSettings.anthropicModel !== undefined) localStorage.setItem('lifeos_anthropic_model', newSettings.anthropicModel);

      if (newSettings.openaiApiKey !== undefined) localStorage.setItem('lifeos_openai_key', newSettings.openaiApiKey);
      if (newSettings.openaiBaseUrl !== undefined) localStorage.setItem('lifeos_openai_url', newSettings.openaiBaseUrl);
      if (newSettings.openaiModel !== undefined) localStorage.setItem('lifeos_openai_model', newSettings.openaiModel);

      if (newSettings.googleApiKey !== undefined) localStorage.setItem('lifeos_google_key', newSettings.googleApiKey);
      if (newSettings.googleBaseUrl !== undefined) localStorage.setItem('lifeos_google_url', newSettings.googleBaseUrl);
      if (newSettings.googleModel !== undefined) localStorage.setItem('lifeos_google_model', newSettings.googleModel);

      if (newSettings.ollamaBaseUrl !== undefined) localStorage.setItem('lifeos_ollama_url', newSettings.ollamaBaseUrl);
      if (newSettings.ollamaModel !== undefined) localStorage.setItem('lifeos_ollama_model', newSettings.ollamaModel);

      if (newSettings.customApiKey !== undefined) localStorage.setItem('lifeos_custom_key', newSettings.customApiKey);
      if (newSettings.customBaseUrl !== undefined) localStorage.setItem('lifeos_custom_url', newSettings.customBaseUrl);
      if (newSettings.customModel !== undefined) localStorage.setItem('lifeos_custom_model', newSettings.customModel);

      // V3: حفظ إعدادات التكاملات الخارجية
      if (newSettings.linkedinToken !== undefined) localStorage.setItem('lifeos_linkedin_token', newSettings.linkedinToken);
      if (newSettings.twitterApiKey !== undefined) localStorage.setItem('lifeos_twitter_api_key', newSettings.twitterApiKey);
      if (newSettings.twitterApiSecret !== undefined) localStorage.setItem('lifeos_twitter_api_secret', newSettings.twitterApiSecret);
      if (newSettings.twitterAccessToken !== undefined) localStorage.setItem('lifeos_twitter_access_token', newSettings.twitterAccessToken);
      if (newSettings.whatsappEnabled !== undefined) localStorage.setItem('lifeos_whatsapp_enabled', String(newSettings.whatsappEnabled));
      if (newSettings.emailSmtpHost !== undefined) localStorage.setItem('lifeos_email_smtp_host', newSettings.emailSmtpHost);
      if (newSettings.emailSmtpUser !== undefined) localStorage.setItem('lifeos_email_smtp_user', newSettings.emailSmtpUser);
      if (newSettings.emailSmtpPass !== undefined) localStorage.setItem('lifeos_email_smtp_pass', newSettings.emailSmtpPass);
      if (newSettings.emailFrom !== undefined) localStorage.setItem('lifeos_email_from', newSettings.emailFrom);
      if (newSettings.arabicTtsVoice !== undefined) localStorage.setItem('lifeos_arabic_tts_voice', newSettings.arabicTtsVoice);
      if (newSettings.arabicTtsEnabled !== undefined) localStorage.setItem('lifeos_arabic_tts_enabled', String(newSettings.arabicTtsEnabled));

      // إذا تغيرت إعدادات Supabase، نقوم بإعادة المحاولة والمزامنة
      if (newSettings.supabaseUrl !== undefined || newSettings.supabaseKey !== undefined) {
        updateGlobalSupabase(updated.supabaseUrl, updated.supabaseKey);
        get().syncWithSupabase();
      }

      // تمرير المفاتيح لبيئة Electron للحفظ الآمن محلياً
      if (window.electronAPI) {
        window.electronAPI.saveSetting('activeAiProvider', updated.activeAiProvider);
        window.electronAPI.saveSetting('settingsObject', JSON.stringify(updated));
      }
    },

    // 8. جلب الإعدادات المخزنة في Electron عند بدء التشغيل
    loadSettingsFromElectron: async () => {
      if (window.electronAPI) {
        const storedStr = await window.electronAPI.getSetting('settingsObject');
        if (storedStr) {
          try {
            const parsed = JSON.parse(storedStr);
            set(state => ({ settings: { ...state.settings, ...parsed } }));
            
            // تهيئة supabase بالمسترجع
            if (parsed.supabaseUrl && parsed.supabaseKey) {
              updateGlobalSupabase(parsed.supabaseUrl, parsed.supabaseKey);
              get().syncWithSupabase();
            }
          } catch (e) {
            console.error("فشل استرجاع كائن الإعدادات من Electron:", e);
          }
        } else {
          // تهيئة Supabase بالقيم المحلية إذا لم يكن مسجلاً في Electron
          const { supabaseUrl, supabaseKey } = get().settings;
          if (supabaseUrl && supabaseKey) {
            updateGlobalSupabase(supabaseUrl, supabaseKey);
            get().syncWithSupabase();
          }
        }
      }
    },

    // V2: عمليات الأسهم والتنبيهات الذكية
    addStock: async (stock) => {
      const newStock = { id: crypto.randomUUID(), ...stock, created_at: new Date().toISOString() };
      const newStocks = [...get().stocks, newStock];
      set({ stocks: newStocks });
      saveLocalData('stocks', newStocks);
      
      if (supabase) {
        try {
          await supabase.from('stocks').insert(newStock);
        } catch (e) {}
      }
    },
    deleteStock: async (id) => {
      const newStocks = get().stocks.filter(s => s.id !== id);
      set({ stocks: newStocks });
      saveLocalData('stocks', newStocks);
      
      if (supabase) {
        try {
          await supabase.from('stocks').delete().eq('id', id);
        } catch (e) {}
      }
    },
    addNotification: (notification) => {
      const newNotif = { 
        id: crypto.randomUUID(), 
        ...notification, 
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }), 
        read: false 
      };
      const newNotifs = [newNotif, ...get().notifications];
      set({ notifications: newNotifs });
      saveLocalData('notifications', newNotifs);
    },
    markAllNotificationsRead: () => {
      const updated = get().notifications.map(n => ({ ...n, read: true }));
      set({ notifications: updated });
      saveLocalData('notifications', updated);
    },
    clearNotifications: () => {
      set({ notifications: [] });
      saveLocalData('notifications', []);
    },
    saveCustomRoadmap: (roadmap) => {
      set({ customRoadmap: roadmap });
      saveLocalData('custom_roadmap', roadmap);
    },
    addInvoice: (invoice) => {
      const newInvoice = { id: crypto.randomUUID(), ...invoice, created_at: new Date().toISOString() };
      const newInvoices = [newInvoice, ...get().invoices];
      set({ invoices: newInvoices });
      saveLocalData('invoices', newInvoices);
    },
    deleteInvoice: (id) => {
      const newInvoices = get().invoices.filter(inv => inv.id !== id);
      set({ invoices: newInvoices });
      saveLocalData('invoices', newInvoices);
    },
    updateInvoice: (id, updatedFields) => {
      const newInvoices = get().invoices.map(inv => inv.id === id ? { ...inv, ...updatedFields } : inv);
      set({ invoices: newInvoices });
      saveLocalData('invoices', newInvoices);
    },
    addWorkSession: (session) => {
      const newSession = { id: crypto.randomUUID(), ...session, created_at: new Date().toISOString() };
      const newSessions = [newSession, ...get().workSessions];
      set({ workSessions: newSessions });
      saveLocalData('work_sessions', newSessions);
    },
    deleteWorkSession: (id) => {
      const newSessions = get().workSessions.filter(s => s.id !== id);
      set({ workSessions: newSessions });
      saveLocalData('work_sessions', newSessions);
    },

    // V3: عمليات الذاكرة الذكية
    addMemory: async (memory) => {
      const newMemory = { id: crypto.randomUUID(), ...memory, created_at: new Date().toISOString() };
      const newMemories = [...get().memories, newMemory];
      set({ memories: newMemories });
      saveLocalData('memories', newMemories);

      if (supabase) {
        try {
          await supabase.from('ai_memories').upsert(newMemory);
        } catch (e) {
          console.error('فشل مزامنة الذاكرة:', e);
        }
      }
    },
    deleteMemory: async (id) => {
      const newMemories = get().memories.filter(m => m.id !== id);
      set({ memories: newMemories });
      saveLocalData('memories', newMemories);

      if (supabase) {
        try {
          await supabase.from('ai_memories').delete().eq('id', id);
        } catch (e) {
          console.error('فشل حذف الذاكرة من Supabase:', e);
        }
      }
    },

    // V3: عمليات مدرب المقابلات
    addInterviewSession: async (session) => {
      const newSession = { id: crypto.randomUUID(), ...session, created_at: new Date().toISOString() };
      const newSessions = [...get().interviewSessions, newSession];
      set({ interviewSessions: newSessions });
      saveLocalData('interview_sessions', newSessions);

      if (supabase) {
        try {
          await supabase.from('interview_sessions').upsert(newSession);
        } catch (e) {
          console.error('فشل مزامنة جلسة المقابلة:', e);
        }
      }
    },

    // V3: عمليات مولّد العروض
    addProposal: async (proposal) => {
      const newProposal = { id: crypto.randomUUID(), ...proposal, created_at: new Date().toISOString() };
      const newProposals = [...get().proposals, newProposal];
      set({ proposals: newProposals });
      saveLocalData('proposals', newProposals);

      if (supabase) {
        try {
          await supabase.from('proposals').upsert(newProposal);
        } catch (e) {
          console.error('فشل مزامنة العرض:', e);
        }
      }
    },
    updateProposal: async (id, updatedFields) => {
      const newProposals = get().proposals.map(p => p.id === id ? { ...p, ...updatedFields } : p);
      set({ proposals: newProposals });
      saveLocalData('proposals', newProposals);

      if (supabase) {
        try {
          await supabase.from('proposals').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error('فشل تحديث العرض:', e);
        }
      }
    },
    deleteProposal: async (id) => {
      const newProposals = get().proposals.filter(p => p.id !== id);
      set({ proposals: newProposals });
      saveLocalData('proposals', newProposals);

      if (supabase) {
        try {
          await supabase.from('proposals').delete().eq('id', id);
        } catch (e) {
          console.error('فشل حذف العرض:', e);
        }
      }
    },

    // V3: عمليات قواعد الأتمتة
    addAutomationRule: (rule) => {
      const newRule = { id: crypto.randomUUID(), ...rule, isActive: true, created_at: new Date().toISOString() };
      const newRules = [...get().automationRules, newRule];
      set({ automationRules: newRules });
      saveLocalData('automation_rules', newRules);
    },
    deleteAutomationRule: (id) => {
      const newRules = get().automationRules.filter(r => r.id !== id);
      set({ automationRules: newRules });
      saveLocalData('automation_rules', newRules);
    },
    toggleAutomationRule: (id) => {
      const newRules = get().automationRules.map(r => r.id === id ? { ...r, isActive: !r.isActive } : r);
      set({ automationRules: newRules });
      saveLocalData('automation_rules', newRules);
    },

    // V5 Actions: Social Scheduler
    addSocialPost: async (post) => {
      const newPost = { id: crypto.randomUUID(), ...post, status: post.status || 'queued', created_at: new Date().toISOString() };
      const newQueue = [...get().socialQueue, newPost];
      set({ socialQueue: newQueue });
      saveLocalData('social_queue', newQueue);

      if (supabase) {
        try {
          await supabase.from('social_queue').upsert(newPost);
        } catch (e) {
          console.error("فشل حفظ المنشور في Supabase:", e);
        }
      }
    },
    updateSocialPost: async (id, updatedFields) => {
      const newQueue = get().socialQueue.map(p => p.id === id ? { ...p, ...updatedFields } : p);
      set({ socialQueue: newQueue });
      saveLocalData('social_queue', newQueue);

      if (supabase) {
        try {
          await supabase.from('social_queue').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error("فشل تحديث المنشور في Supabase:", e);
        }
      }
    },
    deleteSocialPost: async (id) => {
      const newQueue = get().socialQueue.filter(p => p.id !== id);
      set({ socialQueue: newQueue });
      saveLocalData('social_queue', newQueue);

      if (supabase) {
        try {
          await supabase.from('social_queue').delete().eq('id', id);
        } catch (e) {
          console.error("فشل حذف المنشور من Supabase:", e);
        }
      }
    },

    // V5 Actions: Job Leads
    addFreelanceLead: async (lead) => {
      const newLead = { id: crypto.randomUUID(), ...lead, status: lead.status || 'open', created_at: new Date().toISOString() };
      const newLeads = [...get().freelanceLeads, newLead];
      set({ freelanceLeads: newLeads });
      saveLocalData('freelance_leads', newLeads);

      if (supabase) {
        try {
          await supabase.from('freelance_leads').upsert(newLead);
        } catch (e) {
          console.error("فشل حفظ المشروع في Supabase:", e);
        }
      }
    },
    updateFreelanceLead: async (id, updatedFields) => {
      const newLeads = get().freelanceLeads.map(l => l.id === id ? { ...l, ...updatedFields } : l);
      set({ freelanceLeads: newLeads });
      saveLocalData('freelance_leads', newLeads);

      if (supabase) {
        try {
          await supabase.from('freelance_leads').update(updatedFields).eq('id', id);
        } catch (e) {
          console.error("فشل تحديث المشروع في Supabase:", e);
        }
      }
    },
    deleteFreelanceLead: async (id) => {
      const newLeads = get().freelanceLeads.filter(l => l.id !== id);
      set({ freelanceLeads: newLeads });
      saveLocalData('freelance_leads', newLeads);

      if (supabase) {
        try {
          await supabase.from('freelance_leads').delete().eq('id', id);
        } catch (e) {
          console.error("فشل حذف المشروع من Supabase:", e);
        }
      }
    },

    // V5 Actions: Self-Healing Automation Logging
    logAutomationFailure: async (failure) => {
      const newFailure = { id: crypto.randomUUID(), ...failure, occurred_at: new Date().toISOString(), retries: failure.retries || 0 };
      const newFailures = [...get().automationFailures, newFailure];
      set({ automationFailures: newFailures });
      saveLocalData('automation_failures', newFailures);

      if (supabase) {
        try {
          await supabase.from('automation_failures').insert(newFailure);
        } catch (e) {
          console.error("فشل حفظ سجل الفشل في Supabase:", e);
        }
      }
    },
    clearAutomationFailures: async () => {
      set({ automationFailures: [] });
      saveLocalData('automation_failures', []);

      if (supabase) {
        try {
          await supabase.from('automation_failures').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        } catch (e) {
          console.error("فشل حذف سجلات الفشل من Supabase:", e);
        }
      }
    }
  };
});
