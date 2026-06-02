import { createClient } from '@supabase/supabase-js';

// دالة لإنشاء عميل Supabase ديناميكياً بناءً على مدخلات المستخدم في الإعدادات
export const initSupabaseClient = (url, anonKey) => {
  if (!url || !anonKey) {
    return null;
  }
  
  try {
    return createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true
      }
    });
  } catch (error) {
    console.error("فشل تهيئة عميل Supabase:", error);
    return null;
  }
};

// العميل الافتراضي (يمكن تهيئته لاحقاً)
export let supabase = null;

let lastUrl = null;
let lastKey = null;

export const updateGlobalSupabase = (url, anonKey) => {
  if (supabase && lastUrl === url && lastKey === anonKey) {
    return supabase;
  }
  lastUrl = url;
  lastKey = anonKey;
  supabase = initSupabaseClient(url, anonKey);
  return supabase;
};
