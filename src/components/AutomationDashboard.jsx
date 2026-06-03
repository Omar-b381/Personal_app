import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import {
  Zap,
  Plus,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Clock,
  Bell,
  Mail,
  MessageSquare,
  AlertTriangle,
  Play,
  RotateCcw,
  CheckCircle,
  FileText
} from 'lucide-react';

const PREBUILT_TEMPLATES = [
  {
    id: 'weekly-report',
    name: 'التقرير الأسبوعي والأداء المالي',
    desc: 'إنشاء تقرير أداء مالي وتلخيص للمهام المنجزة والمفتوحة للمشروعات وإرساله تلقائياً للبريد الإلكتروني.',
    triggerType: 'time',
    triggerConfig: { day: 'Friday', time: '17:00' },
    actionType: 'email',
    actionConfig: { subject: 'LifeOS: التقرير الأسبوعي والأداء المالي' },
    color: 'bg-brandPurple/15 text-brandPurple border-brandPurple/25',
    badgeColor: 'bg-brandPurple/10 text-brandPurple',
    triggerLabel: 'كل جمعة الساعة 5:00 مساءً',
    icon: FileText
  },
  {
    id: 'morning-brief',
    name: 'المراجعة الصباحية اليومية',
    desc: 'توليد ملخص صباحي مخصص بالذكاء الاصطناعي مع المهام ذات الأولوية وتنبيهات العادات عند الاستيقاظ.',
    triggerType: 'time',
    triggerConfig: { time: '08:00' },
    actionType: 'ai_message',
    actionConfig: { prompt: 'أنتج المراجعة الصباحية الذكية للمستخدم' },
    color: 'bg-brandGold/15 text-brandGold border-brandGold/25',
    badgeColor: 'bg-brandGold/10 text-brandGold',
    triggerLabel: 'يومياً الساعة 8:00 صباحاً',
    icon: Clock
  },
  {
    id: 'content-suggestions',
    name: 'اقتراحات المحتوى الأسبوعية',
    desc: 'تحليل المنشورات الناجحة واقتراح موضوعات جديدة للنشر على LinkedIn أو X/Twitter لتعزيز العلامة الشخصية.',
    triggerType: 'time',
    triggerConfig: { day: 'Sunday', time: '09:00' },
    actionType: 'ai_message',
    actionConfig: { prompt: 'اقترح أفكار منشورات LinkedIn لهذا الأسبوع' },
    color: 'bg-brandPink/15 text-brandPink border-brandPink/25',
    badgeColor: 'bg-brandPink/10 text-brandPink',
    triggerLabel: 'كل أحد الساعة 9:00 صباحاً',
    icon: Zap
  },
  {
    id: 'invoice-reminder',
    name: 'تذكير الفواتير المستحقة للعملاء',
    desc: 'مراجعة نظام العمل الحر وتنبيه العميل أو إرسال تذكير بالبريد الإلكتروني للفواتير التي تجاوزت موعد استحقاقها.',
    triggerType: 'invoice_delay',
    triggerConfig: { days: 7 },
    actionType: 'email',
    actionConfig: { template: 'late_invoice_reminder' },
    color: 'bg-brandRed/15 text-brandRed border-brandRed/25',
    badgeColor: 'bg-brandRed/10 text-brandRed',
    triggerLabel: 'بعد 7 أيام من تاريخ الاستحقاق الفعلي',
    icon: Mail
  },
  {
    id: 'proposal-followup',
    name: 'متابعة عروض العمل الحر المعلقة',
    desc: 'متابعة العروض التي تم إرسالها على مستقل أو خمسات أو Upwork ولم يتم الرد عليها لتنشيط التواصل.',
    triggerType: 'proposal_sent',
    triggerConfig: { hours: 48 },
    actionType: 'notify',
    actionConfig: { title: 'متابعة العروض الذكية' },
    color: 'bg-brandSky/15 text-brandSky border-brandSky/25',
    badgeColor: 'bg-brandSky/10 text-brandSky',
    triggerLabel: 'بعد 48 ساعة من إرسال العرض للعميل',
    icon: Bell
  },
  {
    id: 'habit-streak-warning',
    name: 'تحذير كسر سلسلة العادات',
    desc: 'إرسال تنبيه حازم أو رسالة واتساب تشجيعية عند اقتراب سلسلة عادة إيجابية (3+ أيام) من الانكسار.',
    triggerType: 'habit_streak',
    triggerConfig: { min_streak: 3 },
    actionType: 'notify',
    actionConfig: { message: 'انتبه! كدت تكسر سلسلة العادة المفضلة!' },
    color: 'bg-brandGreen/15 text-brandGreen border-brandGreen/25',
    badgeColor: 'bg-brandGreen/10 text-brandGreen',
    triggerLabel: 'عند كسر سلسلة الالتزام (3+ أيام)',
    icon: AlertTriangle
  }
];

const LOG_ENTRIES = [
  { timestamp: '2026-06-03T08:00:00Z', ruleName: 'المراجعة الصباحية اليومية', status: 'success', message: 'تم توليد الملخص الصباحي بنجاح وإرسال إشعار للمستخدم.' },
  { timestamp: '2026-06-02T17:05:00Z', ruleName: 'متابعة عروض العمل الحر المعلقة', status: 'success', message: 'تم التحقق من العروض. لا يوجد عروض تجاوزت 48 ساعة بدون رد.' },
  { timestamp: '2026-06-02T08:00:00Z', ruleName: 'المراجعة الصباحية اليومية', status: 'success', message: 'تم توليد الملخص الصباحي بنجاح وإرسال إشعار للمستخدم.' },
  { timestamp: '2026-06-01T09:00:15Z', ruleName: 'اقتراحات المحتوى الأسبوعية', status: 'success', message: 'تم توليد 3 أفكار لمنشورات LinkedIn لتعزيز العلامة المهنية.' },
  { timestamp: '2026-05-30T17:00:10Z', ruleName: 'التقرير الأسبوعي والأداء المالي', status: 'failed', message: 'تعذر إرسال التقرير بالبريد الإلكتروني. يرجى التحقق من إعدادات SMTP في الإعدادات.' }
];

function AutomationDashboard() {
  const store = useLifeStore();
  const automationRules = store.automationRules || [];
  
  const [activeTab, setActiveTab] = useState('rules');
  const [showAddForm, setShowAddForm] = useState(false);
  const [logs, setLogs] = useState(LOG_ENTRIES);
  
  // حقول إضافة قاعدة مخصصة
  const [ruleName, setRuleName] = useState('');
  const [triggerType, setTriggerType] = useState('time');
  const [triggerDetail, setTriggerDetail] = useState('');
  const [actionType, setActionType] = useState('notify');
  const [actionDetail, setActionDetail] = useState('');

  const tabs = [
    { id: 'rules', label: 'قواعد الأتمتة الجارية' },
    { id: 'templates', label: 'القوالب الجاهزة' },
    { id: 'log', label: 'سجل التشغيل والأخطاء' }
  ];

  const handleAddCustomRule = () => {
    if (!ruleName.trim()) return;

    if (store.addAutomationRule) {
      store.addAutomationRule({
        name: ruleName,
        triggerType,
        triggerConfig: { detail: triggerDetail },
        actionType,
        actionConfig: { detail: actionDetail },
        isActive: true,
        lastRun: null,
        runCount: 0,
        created_at: new Date().toISOString()
      });
    }

    setRuleName('');
    setTriggerDetail('');
    setActionDetail('');
    setShowAddForm(false);
  };

  const handleActivateTemplate = (template) => {
    if (store.addAutomationRule) {
      store.addAutomationRule({
        name: template.name,
        triggerType: template.triggerType,
        triggerConfig: template.triggerConfig,
        actionType: template.actionType,
        actionConfig: template.actionConfig,
        isActive: true,
        lastRun: new Date().toISOString(),
        runCount: 1,
        created_at: new Date().toISOString()
      });

      // إضافة لوج تشغيل تجريبي
      const newLog = {
        timestamp: new Date().toISOString(),
        ruleName: template.name,
        status: 'success',
        message: `تم تفعيل القاعدة تلقائياً وجدولة التشغيل الأولي بنجاح.`
      };
      setLogs([newLog, ...logs]);

      if (store.addNotification) {
        store.addNotification({
          title: 'تم تفعيل القاعدة ⚡',
          message: `تمت إضافة قاعدة "${template.name}" وجاري تشغيلها بالخلفية.`,
          priority: 'MEDIUM'
        });
      }
    }
  };

  const handleToggleRule = (id) => {
    if (store.toggleAutomationRule) {
      store.toggleAutomationRule(id);
    }
  };

  const handleDeleteRule = (id) => {
    if (store.deleteAutomationRule) {
      store.deleteAutomationRule(id);
    }
  };

  const handleClearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <Zap className="h-6.5 w-6.5 text-emerald-400 animate-pulse" /> لوحة الأتمتة الذكية
          </h2>
          <p className="text-sm text-gray-400">صمم قواعد تشغيل وجدولة تلقائية لإرسال التقارير، وتذكير الفواتير، ومتابعة العادات.</p>
        </div>

        <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setShowAddForm(false); }}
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

      {/* ==================== 1. Rules Tab ==================== */}
      {activeTab === 'rules' && (
        <div className="space-y-6 animate-fadeIn">
          
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white font-cairo">قواعد الأتمتة النشطة</h3>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="flex items-center gap-1.5 bg-emerald-600/20 border border-emerald-500/30 hover:bg-emerald-600/30 text-emerald-300 font-bold text-xs px-4 py-2 rounded-xl transition-all"
            >
              <Plus className="h-4 w-4" /> إنشاء قاعدة مخصصة
            </button>
          </div>

          {/* إضافة قاعدة مخصصة */}
          {showAddForm && (
            <div className="glass-panel p-6 rounded-2xl border border-emerald-500/20 space-y-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-emerald-300">تصميم قاعدة أتمتة مخصصة:</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">اسم القاعدة المهنية:</label>
                  <input
                    type="text"
                    value={ruleName}
                    onChange={(e) => setRuleName(e.target.value)}
                    placeholder="مثال: تنبيه الأرباح الأسبوعية"
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">المشغّل (Trigger):</label>
                  <select
                    value={triggerType}
                    onChange={(e) => setTriggerType(e.target.value)}
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  >
                    <option value="time">جدولة زمنية محددة</option>
                    <option value="habit_streak">بلوغ سلسلة عادات معينة</option>
                    <option value="proposal_sent">إرسال عرض عمل حر</option>
                    <option value="invoice_delay">تأخر استلام فاتورة</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">الإجراء (Action):</label>
                  <select
                    value={actionType}
                    onChange={(e) => setActionType(e.target.value)}
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  >
                    <option value="notify">إرسال إشعار داخلي بالنظام</option>
                    <option value="email">إرسال بريد إلكتروني (SMTP)</option>
                    <option value="ai_message">إرسال توجيه مخصص لوفاء</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">تفاصيل أو شرط المشغل (توقيت / أيام):</label>
                  <input
                    type="text"
                    value={triggerDetail}
                    onChange={(e) => setTriggerDetail(e.target.value)}
                    placeholder="مثال: Daily at 10:00, or 3 days"
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-gray-400 mb-1">تفاصيل أو محتوى الإجراء (الرسالة / العنوان):</label>
                  <input
                    type="text"
                    value={actionDetail}
                    onChange={(e) => setActionDetail(e.target.value)}
                    placeholder="مثال: يرجى تفقد لوحة التحكم المالية اليوم."
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 rounded-xl text-xs text-gray-400 hover:text-white"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleAddCustomRule}
                  disabled={!ruleName.trim()}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all disabled:opacity-50"
                >
                  تأكيد وحفظ القاعدة
                </button>
              </div>
            </div>
          )}

          {/* القواعد الحالية */}
          {automationRules.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {automationRules.map(rule => (
                <div 
                  key={rule.id} 
                  className={`glass-panel p-5 rounded-2xl border flex justify-between items-start group transition-all ${
                    rule.isActive ? 'border-white/5 bg-white/5' : 'border-white/5 bg-white/[0.01] opacity-50'
                  }`}
                >
                  <div className="space-y-3 flex-1 pl-4">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 rounded-full ${rule.isActive ? 'bg-emerald-500' : 'bg-gray-500'}`}></span>
                      <h4 className="text-xs font-bold text-white font-cairo">{rule.name}</h4>
                    </div>

                    <div className="space-y-1 text-[11px] text-gray-400 leading-relaxed">
                      <p>📋 <strong>المشغّل:</strong> {rule.triggerType} {rule.triggerConfig?.time ? `[${rule.triggerConfig.time}]` : ''} {rule.triggerConfig?.detail || ''}</p>
                      <p>⚡ <strong>الإجراء:</strong> {rule.actionType} {rule.actionConfig?.detail || ''}</p>
                      {rule.lastRun && (
                        <p className="text-[10px] text-gray-500 font-mono">
                          ⏰ آخر تشغيل: {new Date(rule.lastRun).toLocaleString('ar-EG')} (تشغيل {rule.runCount || 0} مرات)
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggleRule(rule.id)}
                      className="text-gray-400 hover:text-white transition-colors"
                    >
                      {rule.isActive ? (
                        <ToggleRight className="h-6 w-6 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-gray-600" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="text-gray-500 hover:text-brandRed opacity-0 group-hover:opacity-100 transition-all p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <Zap className="h-12 w-12 text-gray-600 mx-auto" />
              <p className="text-sm text-gray-500 font-bold font-cairo">لم تقم بإعداد أي قواعد بعد.</p>
              <p className="text-xs text-gray-600 max-w-sm mx-auto">
                يمكنك الضغط على زر "إنشاء قاعدة مخصصة" بالخطوات السابقة أو زيارة قسم "القوالب الجاهزة" لتفعيل القواعد بنقرة واحدة!
              </p>
            </div>
          )}
        </div>
      )}

      {/* ==================== 2. Templates Tab ==================== */}
      {activeTab === 'templates' && (
        <div className="space-y-6 animate-fadeIn">
          <p className="text-xs text-gray-500">اختر من القوالب المهنية المصممة مسبقاً وسيقوم النظام بتشغيلها بالخلفية فور تفعيلها.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PREBUILT_TEMPLATES.map(template => {
              const Icon = template.icon;
              return (
                <div 
                  key={template.id} 
                  className={`glass-panel p-5 rounded-2xl border border-white/5 hover:border-white/10 transition-all space-y-4 flex flex-col justify-between`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${template.badgeColor}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <h4 className="text-xs font-bold text-white font-cairo">{template.name}</h4>
                    </div>
                    
                    <p className="text-[11px] text-gray-400 leading-relaxed min-h-[50px]">{template.desc}</p>
                    
                    <div className="text-[9.5px] font-mono text-gray-500">
                      ⏱️ التكرار: {template.triggerLabel}
                    </div>
                  </div>

                  <button
                    onClick={() => handleActivateTemplate(template)}
                    className="w-full py-2 bg-emerald-600/10 hover:bg-emerald-600/25 border border-emerald-500/25 text-emerald-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  >
                    <Play className="h-3.5 w-3.5" /> تفعيل وجدولة القاعدة
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== 3. Log Tab ==================== */}
      {activeTab === 'log' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white font-cairo">سجل تشغيل قواعد الأتمتة</h3>
            {logs.length > 0 && (
              <button
                onClick={handleClearLogs}
                className="flex items-center gap-1 text-[10px] text-gray-500 hover:text-white bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl transition-all"
              >
                <RotateCcw className="h-3 w-3" /> مسح السجل
              </button>
            )}
          </div>

          <div className="glass-panel p-6 rounded-3xl space-y-3">
            {logs.length > 0 ? (
              <div className="space-y-2.5 max-h-[400px] overflow-y-auto pl-2">
                {logs.map((log, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-black/20 border border-white/5 text-xs flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          log.status === 'success' ? 'bg-brandGreen/10 text-brandGreen border border-brandGreen/20' : 'bg-brandRed/10 text-brandRed border border-brandRed/20'
                        }`}>
                          {log.status === 'success' ? 'نجح' : 'فشل'}
                        </span>
                        <span className="font-bold text-white text-[11px]">{log.ruleName}</span>
                      </div>
                      <p className="text-gray-400 text-[10.5px] leading-relaxed">{log.message}</p>
                    </div>

                    <span className="text-[9px] text-gray-500 font-mono whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-gray-600 text-xs">
                <CheckCircle className="h-10 w-10 text-gray-700 mx-auto mb-2" />
                السجل فارغ تماماً.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AutomationDashboard;
