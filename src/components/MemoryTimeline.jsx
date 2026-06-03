import React, { useState, useMemo } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Brain, 
  Search, 
  Trash2, 
  Sparkles, 
  TrendingUp, 
  Zap, 
  Clock, 
  Filter, 
  Sun, 
  Calendar, 
  AlertTriangle, 
  Activity, 
  Wallet, 
  Target, 
  BarChart3 
} from 'lucide-react';

// ألوان وأيقونات أنواع الذاكرة
const MEMORY_TYPES = {
  episodic: { label: 'حدثية', color: 'bg-brandIndigo/15 text-brandIndigo border-brandIndigo/25', dotColor: 'bg-brandIndigo' },
  semantic: { label: 'معرفية', color: 'bg-brandGreen/15 text-brandGreen border-brandGreen/25', dotColor: 'bg-brandGreen' },
  procedural: { label: 'إجرائية', color: 'bg-brandPurple/15 text-brandPurple border-brandPurple/25', dotColor: 'bg-brandPurple' },
  emotional: { label: 'عاطفية', color: 'bg-brandPink/15 text-brandPink border-brandPink/25', dotColor: 'bg-brandPink' }
};

// بيانات الأنماط المكتشفة (placeholder)
const DETECTED_PATTERNS = [
  {
    group: 'productivity',
    icon: Target,
    title: 'أنماط الإنتاجية',
    color: 'text-brandIndigo',
    bgColor: 'bg-brandIndigo/10 border-brandIndigo/20',
    patterns: [
      { insight: 'أعلى إنتاجية لديك بين الساعة 9-12 صباحاً', trend: 'up' },
      { insight: 'تميل لتأخير المهام الكبيرة ليوم الأحد', trend: 'neutral' },
      { insight: 'معدل إنجاز المهام العاجلة 78%', trend: 'up' }
    ]
  },
  {
    group: 'financial',
    icon: Wallet,
    title: 'الأنماط المالية',
    color: 'text-brandGreen',
    bgColor: 'bg-brandGreen/10 border-brandGreen/20',
    patterns: [
      { insight: 'المصاريف تزداد في نهاية الشهر بنسبة 35%', trend: 'down' },
      { insight: 'أكبر فئة إنفاق: الاشتراكات الرقمية', trend: 'neutral' },
      { insight: 'معدل الادخار الشهري في تحسن مستمر', trend: 'up' }
    ]
  },
  {
    group: 'habits',
    icon: Activity,
    title: 'أنماط العادات',
    color: 'text-brandGold',
    bgColor: 'bg-brandGold/10 border-brandGold/20',
    patterns: [
      { insight: 'أقوى التزام بالعادات أيام الإثنين والثلاثاء', trend: 'up' },
      { insight: 'تنخفض العادات بشكل ملحوظ يوم الجمعة', trend: 'down' },
      { insight: 'عادة القراءة هي الأكثر استمرارية (سلسلة 12 يوم)', trend: 'up' }
    ]
  },
  {
    group: 'freelance',
    icon: BarChart3,
    title: 'أنماط العمل الحر',
    color: 'text-brandSky',
    bgColor: 'bg-brandSky/10 border-brandSky/20',
    patterns: [
      { insight: 'متوسط وقت الاستجابة للعروض: 4 ساعات', trend: 'up' },
      { insight: 'نسبة قبول العروض تزداد مع العروض المخصصة', trend: 'up' },
      { insight: 'أفضل أيام التقدم للمشاريع: الأحد والإثنين', trend: 'neutral' }
    ]
  }
];

// بيانات الرؤى الاستباقية (placeholder)
const PROACTIVE_INSIGHTS = [
  { severity: 'CRITICAL', icon: AlertTriangle, message: 'لديك 3 مهام متأخرة عن موعدها منذ أكثر من 48 ساعة. يُنصح بمعالجتها فوراً أو إعادة جدولتها.', action: 'مراجعة المهام' },
  { severity: 'HIGH', icon: Wallet, message: 'مصاريفك هذا الأسبوع تجاوزت 80% من ميزانيتك الشهرية. قد تحتاج لتقليل الإنفاق التقديري.', action: 'تحليل مالي' },
  { severity: 'MEDIUM', icon: Activity, message: 'سلسلة عادة "التمارين الرياضية" على وشك الانكسار (آخر تسجيل منذ يومين). حافظ على استمراريتك!', action: 'تسجيل العادة' },
  { severity: 'HIGH', icon: TrendingUp, message: 'بناءً على أنماط عملك، يوم الأربعاء هو الأنسب لإرسال عروض المشاريع الجديدة.', action: 'كتابة عرض' },
  { severity: 'MEDIUM', icon: Calendar, message: 'لديك 2 متابعات CRM مستحقة هذا الأسبوع. التواصل المنتظم يعزز علاقاتك المهنية.', action: 'فتح CRM' }
];

const SEVERITY_STYLES = {
  CRITICAL: 'bg-brandRed/10 border-brandRed/25 text-brandRed',
  HIGH: 'bg-brandGold/10 border-brandGold/25 text-brandGold',
  MEDIUM: 'bg-brandSky/10 border-brandSky/25 text-brandSky'
};

function MemoryTimeline() {
  const store = useLifeStore();
  const memories = store.memories || [];
  
  const [activeTab, setActiveTab] = useState('timeline');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [briefContent, setBriefContent] = useState('');
  const [weeklyContent, setWeeklyContent] = useState('');
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [loadingWeekly, setLoadingWeekly] = useState(false);

  // تصفية الذكريات
  const filteredMemories = useMemo(() => {
    let result = [...memories];
    if (typeFilter !== 'all') {
      result = result.filter(m => m.type === typeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m => 
        (m.content && m.content.toLowerCase().includes(q)) ||
        (m.tags && m.tags.some(t => t.toLowerCase().includes(q))) ||
        (m.context && m.context.toLowerCase().includes(q))
      );
    }
    return result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [memories, typeFilter, searchQuery]);

  // إحصاءات الذاكرة
  const memoryStats = useMemo(() => {
    const total = memories.length;
    const byType = {
      episodic: memories.filter(m => m.type === 'episodic').length,
      semantic: memories.filter(m => m.type === 'semantic').length,
      procedural: memories.filter(m => m.type === 'procedural').length,
      emotional: memories.filter(m => m.type === 'emotional').length
    };
    return { total, byType };
  }, [memories]);

  const handleDeleteMemory = (id) => {
    if (store.deleteMemory) {
      store.deleteMemory(id);
    }
  };

  const handleGenerateBrief = async () => {
    setLoadingBrief(true);
    try {
      if (window.electronAPI?.generateMorningBrief) {
        const result = await window.electronAPI.generateMorningBrief();
        setBriefContent(result || 'تم توليد الملخص الصباحي بنجاح.');
      } else {
        // Placeholder content
        setBriefContent(`☀️ ملخصك الصباحي — ${new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

📋 المهام ذات الأولوية:
• ${store.tasks.filter(t => t.status !== 'done').slice(0, 3).map(t => t.title).join('\n• ') || 'لا توجد مهام معلقة'}

💰 الوضع المالي:
• الإيرادات: ${store.transactions.filter(t => t.type === 'income').reduce((a, t) => a + Number(t.amount), 0).toLocaleString()} ج.م
• المصاريف: ${store.transactions.filter(t => t.type === 'expense').reduce((a, t) => a + Number(t.amount), 0).toLocaleString()} ج.م

🎯 العادات المنتظرة اليوم:
• ${store.habits.filter(h => h.is_active).slice(0, 3).map(h => h.name).join('\n• ') || 'لا توجد عادات نشطة'}

💡 نصيحة اليوم:
ابدأ يومك بأصعب مهمة أولاً (Eat the Frog). هذا يعزز شعورك بالإنجاز طوال اليوم.`);
      }
    } catch (err) {
      console.error(err);
      setBriefContent('⚠️ تعذر توليد الملخص الصباحي. تأكد من اتصال الذكاء الاصطناعي.');
    }
    setLoadingBrief(false);
  };

  const handleGenerateWeekly = async () => {
    setLoadingWeekly(true);
    try {
      if (window.electronAPI?.generateWeeklyReview) {
        const result = await window.electronAPI.generateWeeklyReview();
        setWeeklyContent(result || 'تم توليد المراجعة الأسبوعية بنجاح.');
      } else {
        const completedTasks = store.tasks.filter(t => t.status === 'done').length;
        const totalTasks = store.tasks.length;
        setWeeklyContent(`📊 المراجعة الأسبوعية — الأسبوع المنتهي في ${new Date().toLocaleDateString('ar-EG')}

🏆 الإنجازات:
• تم إنجاز ${completedTasks} من أصل ${totalTasks} مهمة (${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%)
• عدد جلسات العمل المسجلة: ${(store.workSessions || []).length} جلسة

💪 نقاط القوة:
• الالتزام بالعادات اليومية كان مستقراً
• إدارة الوقت تحسنت مقارنة بالأسبوع الماضي

⚠️ نقاط التحسين:
• زيادة التركيز على المهام العاجلة والهامة
• تقليل التنقل بين المهام (Context Switching)

🎯 أهداف الأسبوع القادم:
1. إنهاء جميع المهام المتأخرة
2. الحفاظ على سلسلة العادات لمدة 7 أيام متتالية
3. إرسال 3 عروض مشاريع جديدة على الأقل

💡 توصية وفاء:
ركز على بناء روتين صباحي ثابت. الاستمرارية تتفوق على الكمال دائماً.`);
      }
    } catch (err) {
      console.error(err);
      setWeeklyContent('⚠️ تعذر توليد المراجعة الأسبوعية.');
    }
    setLoadingWeekly(false);
  };

  const tabs = [
    { id: 'timeline', label: 'الجدول الزمني' },
    { id: 'patterns', label: 'الأنماط المكتشفة' },
    { id: 'insights', label: 'رؤى استباقية' },
    { id: 'brief', label: 'الملخص الذكي' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <Brain className="h-6.5 w-6.5 text-accent animate-pulse" /> ذاكرة وفاء وتحليل الأنماط
          </h2>
          <p className="text-sm text-gray-400">الذاكرة طويلة المدى، اكتشاف الأنماط السلوكية، والرؤى الاستباقية المبنية على بياناتك.</p>
        </div>

        {/* أزرار التبويبات */}
        <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id 
                  ? 'bg-accent text-white shadow-lg' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ==================== تبويب: الجدول الزمني ==================== */}
      {activeTab === 'timeline' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* شريط الإحصاءات */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="glass-card p-4 rounded-2xl text-center border border-white/5">
              <span className="text-[10px] text-gray-400 block">إجمالي الذكريات</span>
              <p className="text-xl font-bold font-mono text-white mt-1">{memoryStats.total}</p>
            </div>
            {Object.entries(MEMORY_TYPES).map(([key, meta]) => (
              <div key={key} className="glass-card p-4 rounded-2xl text-center border border-white/5">
                <span className="text-[10px] text-gray-400 block">{meta.label}</span>
                <p className="text-xl font-bold font-mono text-white mt-1">{memoryStats.byType[key]}</p>
                <div className={`h-1 w-8 mx-auto mt-2 rounded-full ${meta.dotColor}`}></div>
              </div>
            ))}
          </div>

          {/* أدوات التصفية والبحث */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث في الذكريات..."
                className="w-full glass-input pr-10 p-3 rounded-xl text-xs text-white"
              />
            </div>
            <div className="flex gap-2 items-center">
              <Filter className="h-4 w-4 text-gray-500" />
              <button
                onClick={() => setTypeFilter('all')}
                className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all border ${
                  typeFilter === 'all' ? 'bg-white/10 border-white/20 text-white' : 'border-white/5 text-gray-500 hover:text-white'
                }`}
              >
                الكل
              </button>
              {Object.entries(MEMORY_TYPES).map(([key, meta]) => (
                <button
                  key={key}
                  onClick={() => setTypeFilter(key)}
                  className={`px-3 py-2 rounded-lg text-[10px] font-bold transition-all border ${
                    typeFilter === key ? meta.color + ' border' : 'border-white/5 text-gray-500 hover:text-white'
                  }`}
                >
                  {meta.label}
                </button>
              ))}
            </div>
          </div>

          {/* قائمة الذكريات */}
          {filteredMemories.length > 0 ? (
            <div className="space-y-3">
              {filteredMemories.map(memory => {
                const typeMeta = MEMORY_TYPES[memory.type] || MEMORY_TYPES.episodic;
                return (
                  <div key={memory.id} className="glass-card p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        {/* البادج والتاريخ */}
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${typeMeta.color}`}>
                            {typeMeta.label}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(memory.created_at).toLocaleDateString('ar-EG', { 
                              year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                            })}
                          </span>
                          {memory.accessCount && (
                            <span className="text-[10px] text-gray-500 font-mono">
                              📖 {memory.accessCount} مرة وصول
                            </span>
                          )}
                        </div>

                        {/* المحتوى */}
                        <p className="text-sm text-gray-200 leading-relaxed">{memory.content}</p>

                        {/* السياق */}
                        {memory.context && (
                          <p className="text-[11px] text-gray-500 italic">السياق: {memory.context}</p>
                        )}

                        {/* الوسوم */}
                        {memory.tags && memory.tags.length > 0 && (
                          <div className="flex gap-1.5 flex-wrap">
                            {memory.tags.map((tag, idx) => (
                              <span key={idx} className="text-[9px] bg-white/5 text-gray-400 px-2 py-0.5 rounded-md border border-white/5">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* زر الحذف */}
                      <button
                        onClick={() => handleDeleteMemory(memory.id)}
                        className="p-2 rounded-lg text-gray-600 hover:text-brandRed hover:bg-brandRed/10 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <Brain className="h-12 w-12 text-gray-600 mx-auto animate-pulse" />
              <p className="text-sm text-gray-500 font-bold">لم يتم تخزين أي ذكريات بعد. ابدأ محادثة مع وفاء لبناء الذاكرة.</p>
              <p className="text-[11px] text-gray-600">كل محادثة، قرار، ونمط سلوكي يتم تخزينه تلقائياً لتحسين جودة التوصيات.</p>
            </div>
          )}
        </div>
      )}

      {/* ==================== تبويب: الأنماط المكتشفة ==================== */}
      {activeTab === 'patterns' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-5 rounded-2xl border border-accent/20">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent animate-bounce" />
              <p className="text-xs text-gray-300">
                يتم تحليل أنماطك السلوكية تلقائياً بناءً على بيانات المهام، المالية، العادات، والعمل الحر. الأنماط التالية مبنية على نشاطك المتراكم.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {DETECTED_PATTERNS.map((group, idx) => {
              const GroupIcon = group.icon;
              return (
                <div key={idx} className={`glass-panel p-6 rounded-3xl space-y-4 border ${group.bgColor}`}>
                  <h3 className={`text-base font-bold font-cairo flex items-center gap-2 ${group.color}`}>
                    <GroupIcon className="h-5 w-5" /> {group.title}
                  </h3>
                  <div className="space-y-3">
                    {group.patterns.map((pattern, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-3 p-3 rounded-xl bg-black/20 border border-white/5">
                        <div className={`mt-0.5 flex-shrink-0 ${
                          pattern.trend === 'up' ? 'text-brandGreen' : 
                          pattern.trend === 'down' ? 'text-brandRed' : 'text-gray-500'
                        }`}>
                          {pattern.trend === 'up' && <TrendingUp className="h-4 w-4" />}
                          {pattern.trend === 'down' && <TrendingUp className="h-4 w-4 rotate-180" />}
                          {pattern.trend === 'neutral' && <Activity className="h-4 w-4" />}
                        </div>
                        <p className="text-xs text-gray-300 leading-relaxed">{pattern.insight}</p>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== تبويب: رؤى استباقية ==================== */}
      {activeTab === 'insights' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-accent animate-pulse" />
            <h3 className="text-base font-bold font-cairo text-white">رؤى وتنبيهات استباقية من وفاء</h3>
          </div>
          <p className="text-xs text-gray-500 mb-4">تنبيهات ذكية مبنية على تحليل أنماطك وبياناتك لمساعدتك على اتخاذ قرارات أفضل.</p>

          <div className="space-y-3">
            {PROACTIVE_INSIGHTS.map((insight, idx) => {
              const InsightIcon = insight.icon;
              const severityStyle = SEVERITY_STYLES[insight.severity];
              return (
                <div key={idx} className={`p-5 rounded-2xl border flex items-start gap-4 transition-all hover:scale-[1.01] ${severityStyle}`}>
                  <div className="p-2.5 rounded-xl bg-black/20 flex-shrink-0">
                    <InsightIcon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${severityStyle}`}>
                        {insight.severity === 'CRITICAL' ? 'حرج' : insight.severity === 'HIGH' ? 'مرتفع' : 'متوسط'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-200 leading-relaxed">{insight.message}</p>
                  </div>
                  <button className="text-[10px] font-bold px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 text-white transition-all flex-shrink-0 hover:bg-white/10">
                    {insight.action}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== تبويب: الملخص الذكي ==================== */}
      {activeTab === 'brief' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fadeIn">
          
          {/* الملخص الصباحي */}
          <div className="glass-panel p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
                <Sun className="h-5 w-5 text-brandGold" /> الملخص الصباحي
              </h3>
              <button
                onClick={handleGenerateBrief}
                disabled={loadingBrief}
                className="btn-accent px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-50"
              >
                {loadingBrief ? (
                  <>
                    <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    جاري التوليد...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" /> توليد الملخص
                  </>
                )}
              </button>
            </div>

            {briefContent ? (
              <div className="p-5 rounded-2xl bg-black/25 border border-white/5 max-h-[450px] overflow-y-auto">
                <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                  {briefContent}
                </pre>
              </div>
            ) : (
              <div className="p-12 text-center space-y-3">
                <Sun className="h-10 w-10 text-gray-600 mx-auto" />
                <p className="text-xs text-gray-500">اضغط "توليد الملخص" للحصول على ملخصك الصباحي المخصص.</p>
                <p className="text-[10px] text-gray-600">يتضمن: المهام ذات الأولوية، الوضع المالي، العادات المنتظرة، ونصيحة اليوم.</p>
              </div>
            )}
          </div>

          {/* المراجعة الأسبوعية */}
          <div className="glass-panel p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
                <Calendar className="h-5 w-5 text-brandPurple" /> المراجعة الأسبوعية
              </h3>
              <button
                onClick={handleGenerateWeekly}
                disabled={loadingWeekly}
                className="btn-primary px-4 py-2 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-50"
              >
                {loadingWeekly ? (
                  <>
                    <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    جاري التوليد...
                  </>
                ) : (
                  <>
                    <BarChart3 className="h-3.5 w-3.5" /> توليد المراجعة
                  </>
                )}
              </button>
            </div>

            {weeklyContent ? (
              <div className="p-5 rounded-2xl bg-black/25 border border-white/5 max-h-[450px] overflow-y-auto">
                <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                  {weeklyContent}
                </pre>
              </div>
            ) : (
              <div className="p-12 text-center space-y-3">
                <Calendar className="h-10 w-10 text-gray-600 mx-auto" />
                <p className="text-xs text-gray-500">اضغط "توليد المراجعة" للحصول على تقرير الأداء الأسبوعي.</p>
                <p className="text-[10px] text-gray-600">يتضمن: الإنجازات، نقاط القوة، نقاط التحسين، وأهداف الأسبوع القادم.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MemoryTimeline;
