-- سكيما قاعدة بيانات LifeOS Desktop

-- 1. جدول ملف المستخدم والبراند الشخصي
CREATE TABLE IF NOT EXISTS user_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'مستخدم جديد',
  brand_name TEXT,
  niche TEXT,
  target_audience TEXT,
  value_proposition TEXT,
  tone_of_voice JSONB DEFAULT '{}'::jsonb,
  content_pillars JSONB DEFAULT '[]'::jsonb,
  platforms JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. جدول محادثات الذكاء الاصطناعي مع "وفاء"
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module TEXT NOT NULL,              -- 'finance', 'brand', 'habits', etc.
  provider TEXT NOT NULL,            -- 'anthropic', 'openai', etc.
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  context_snapshot JSONB DEFAULT '{}'::jsonb,   -- لقطة من بيانات المستخدم ذات الصلة بالطلب
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. جدول المهام والمشاريع
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  project_id UUID,
  priority TEXT DEFAULT 'neither',   -- 'urgent_important', 'important', 'urgent', 'neither' (Eisenhower Matrix)
  status TEXT DEFAULT 'todo',        -- 'todo', 'in_progress', 'done', 'cancelled'
  estimated_minutes INT DEFAULT 0,
  actual_minutes INT DEFAULT 0,
  due_date DATE,
  tags JSONB DEFAULT '[]'::jsonb,
  ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. جدول المعاملات المالية
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  amount DECIMAL NOT NULL,
  currency TEXT DEFAULT 'EGP',
  type TEXT NOT NULL,                -- 'income', 'expense'
  category TEXT NOT NULL,            -- 'living', 'work', 'marketing', 'savings', etc.
  subcategory TEXT,
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_recurring BOOLEAN DEFAULT FALSE,
  tags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. جدول العادات
CREATE TABLE IF NOT EXISTS habits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  frequency TEXT DEFAULT 'daily',    -- 'daily', 'weekly', 'custom'
  target_count INT DEFAULT 1,
  category TEXT,                     -- 'health', 'learning', 'work', 'relationships'
  color TEXT DEFAULT '#1B4FE4',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. سجل العادات اليومي وحالة المزاج
CREATE TABLE IF NOT EXISTS habit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  habit_id UUID REFERENCES habits(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_count INT DEFAULT 0,
  note TEXT,
  mood_rating INT CHECK (mood_rating >= 1 AND mood_rating <= 5),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. جدول قطع المحتوى والمنشورات لبراند الشخصي
CREATE TABLE IF NOT EXISTS content_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  platform TEXT NOT NULL,            -- 'linkedin', 'twitter', 'instagram', 'youtube', etc.
  content_text TEXT NOT NULL,
  status TEXT DEFAULT 'idea',        -- 'idea', 'draft', 'scheduled', 'published'
  scheduled_date TIMESTAMPTZ,
  published_url TEXT,
  ai_generated BOOLEAN DEFAULT TRUE,
  performance_metrics JSONB DEFAULT '{}'::jsonb,
  content_pillar TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. جدول جهات الاتصال وإدارة شبكة العلاقات (CRM)
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title TEXT,
  company TEXT,
  email TEXT,
  phone TEXT,
  linkedin_url TEXT,
  relationship_type TEXT,            -- 'client', 'partner', 'mentor', 'peer', 'lead'
  relationship_strength INT CHECK (relationship_strength >= 1 AND relationship_strength <= 5),
  last_interaction DATE,
  next_followup DATE,
  notes TEXT,
  tags JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. جدول المحفظة الاستثمارية للأسهم
CREATE TABLE IF NOT EXISTS stocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  symbol TEXT NOT NULL,
  company TEXT,
  shares DECIMAL NOT NULL,
  price DECIMAL NOT NULL,
  status TEXT DEFAULT 'pure',        -- 'pure', 'mixed', 'haram'
  created_at TIMESTAMPTZ DEFAULT NOW()
);
