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

export const updateGlobalSupabase = (url, anonKey) => {
  supabase = initSupabaseClient(url, anonKey);
  return supabase;
};
