import React, { useState, useMemo } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import {
  FileText,
  Sparkles,
  Copy,
  CheckCircle,
  Save,
  Trash2,
  Eye,
  BarChart3,
  Database,
  Brain,
  LineChart,
  Globe,
  Languages,
  Image,
  Settings,
  ArrowLeft,
  DollarSign,
  TrendingUp,
  Zap
} from 'lucide-react';

const PLATFORMS = [
  { id: 'مستقل', label: 'مستقل', color: 'bg-brandGreen/10 border-brandGreen/25 text-brandGreen' },
  { id: 'Upwork', label: 'Upwork', color: 'bg-brandIndigo/10 border-brandIndigo/25 text-brandIndigo' },
  { id: 'خمسات', label: 'خمسات', color: 'bg-brandGold/10 border-brandGold/25 text-brandGold' }
];

const STATUS_STYLES = {
  draft: { label: 'مسودة', color: 'bg-gray-500/10 text-gray-400 border-gray-500/25' },
  sent: { label: 'مُرسل', color: 'bg-brandIndigo/10 text-brandIndigo border-brandIndigo/25' },
  accepted: { label: 'مقبول', color: 'bg-brandGreen/10 text-brandGreen border-brandGreen/25' },
  rejected: { label: 'مرفوض', color: 'bg-brandRed/10 text-brandRed border-brandRed/25' }
};

const TEMPLATES = [
  { id: 'data-analysis', name: 'تحليل بيانات', icon: BarChart3, color: 'brandIndigo', desc: 'تحليل بيانات المبيعات/العملاء واستخراج رؤى قابلة للتنفيذ مع تقارير مفصلة.', 
    prefill: 'مطلوب تحليل بيانات شامل يتضمن: تنظيف البيانات، تحليل استكشافي، رسوم بيانية تفاعلية، وتقرير نهائي بالتوصيات العملية.' },
  { id: 'ml-model', name: 'بناء نموذج ML', icon: Brain, color: 'brandPurple', desc: 'بناء وتدريب نموذج تعلم آلي للتنبؤ أو التصنيف مع تقييم الأداء.',
    prefill: 'مطلوب بناء نموذج تعلم آلي يتضمن: معالجة البيانات، اختيار النموذج المناسب، التدريب، التقييم، وتسليم كود Python جاهز للإنتاج.' },
  { id: 'powerbi', name: 'لوحة Power BI', icon: LineChart, color: 'brandSky', desc: 'تصميم لوحة معلومات تفاعلية في Power BI مع ربط مصادر البيانات.',
    prefill: 'مطلوب تصميم Dashboard تفاعلي في Power BI يتضمن: ربط قواعد البيانات، تصميم التقارير المرئية، الفلاتر التفاعلية، ونشر اللوحة.' },
  { id: 'scraping', name: 'جمع بيانات', icon: Globe, color: 'brandGreen', desc: 'جمع بيانات من مواقع ومنصات وتنظيفها وتسليمها بصيغة منظمة.',
    prefill: 'مطلوب جمع بيانات من موقع/مواقع محددة باستخدام Python (BeautifulSoup/Selenium)، تنظيف البيانات، وتسليمها في ملف Excel/CSV منظم.' },
  { id: 'arabic-nlp', name: 'معالجة نصوص عربية', icon: Languages, color: 'brandPink', desc: 'تحليل ومعالجة نصوص عربية باستخدام تقنيات NLP المتقدمة.',
    prefill: 'مطلوب معالجة نصوص عربية تتضمن: تنظيف النصوص، التصنيف أو تحليل المشاعر، استخدام نماذج مثل AraBERT أو CAMeL Tools.' },
  { id: 'image-analysis', name: 'تحليل صور', icon: Image, color: 'brandRed', desc: 'تحليل صور وتطبيق تقنيات الرؤية الحاسوبية مع YOLO أو OpenCV.',
    prefill: 'مطلوب بناء نظام تحليل صور يتضمن: معالجة الصور، اكتشاف الكائنات أو التصنيف، استخدام YOLO/OpenCV، وواجهة عرض النتائج.' },
  { id: 'automation', name: 'أتمتة بيانات', icon: Settings, color: 'brandGold', desc: 'أتمتة عمليات البيانات المتكررة وإنشاء خطوط أنابيب (Pipelines).',
    prefill: 'مطلوب أتمتة عملية بيانات متكررة تتضمن: استيراد البيانات تلقائياً، التنظيف والتحويل، توليد التقارير، والجدولة الزمنية.' }
];

const COLOR_CLASSES = {
  brandIndigo: 'bg-brandIndigo/10 border-brandIndigo/25 text-brandIndigo hover:border-brandIndigo/50',
  brandPurple: 'bg-brandPurple/10 border-brandPurple/25 text-brandPurple hover:border-brandPurple/50',
  brandSky: 'bg-brandSky/10 border-brandSky/25 text-brandSky hover:border-brandSky/50',
  brandGreen: 'bg-brandGreen/10 border-brandGreen/25 text-brandGreen hover:border-brandGreen/50',
  brandPink: 'bg-brandPink/10 border-brandPink/25 text-brandPink hover:border-brandPink/50',
  brandRed: 'bg-brandRed/10 border-brandRed/25 text-brandRed hover:border-brandRed/50',
  brandGold: 'bg-brandGold/10 border-brandGold/25 text-brandGold hover:border-brandGold/50'
};

function ProposalBuilder() {
  const store = useLifeStore();
  const proposals = store.proposals || [];

  const [activeTab, setActiveTab] = useState('generate');

  // حالة التوليد
  const [platform, setPlatform] = useState('مستقل');
  const [projectDesc, setProjectDesc] = useState('');
  const [analysis, setAnalysis] = useState('');
  const [proposal, setProposal] = useState('');
  const [pricing, setPricing] = useState(null);
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [loadingProposal, setLoadingProposal] = useState(false);
  const [copied, setCopied] = useState(false);

  // حالة العرض المفصل
  const [viewingProposal, setViewingProposal] = useState(null);

  // تحليل المشروع
  const handleAnalyze = async () => {
    if (!projectDesc.trim()) return;
    setLoadingAnalysis(true);
    setAnalysis('');
    setPricing(null);
    setProposal('');

    try {
      const result = await askWafaa(
        `/تحليل-مشروع\nالمنصة: ${platform}\nوصف المشروع:\n${projectDesc}\n\nقم بتحليل هذا المشروع وحدد:\n1. المهارات المطلوبة\n2. مستوى التعقيد (بسيط/متوسط/معقد)\n3. الوقت المتوقع للتنفيذ\n4. نطاق التسعير المقترح (بالدولار)\n5. المخاطر المحتملة`,
        store
      );
      setAnalysis(result);
      
      // تسعير تقديري
      setPricing({
        min: Math.round(Math.random() * 50 + 50),
        suggested: Math.round(Math.random() * 100 + 150),
        ideal: Math.round(Math.random() * 150 + 300)
      });
    } catch (err) {
      console.error(err);
      setAnalysis(`⚠️ تعذر تحليل المشروع: ${err.message}\n\nيمكنك المتابعة لتوليد العرض مباشرة.`);
      setPricing({ min: 100, suggested: 200, ideal: 350 });
    }
    setLoadingAnalysis(false);
  };

  // توليد العرض
  const handleGenerate = async () => {
    if (!projectDesc.trim()) return;
    setLoadingProposal(true);
    setProposal('');

    try {
      const result = await askWafaa(
        `/عرض-مشروع\nالمنصة: ${platform}\nوصف المشروع:\n${projectDesc}\n${analysis ? `\nالتحليل السابق:\n${analysis}` : ''}\n\nاكتب عرض مشروع (Proposal) احترافي ومقنع مناسب لمنصة ${platform}. يجب أن يكون العرض:\n1. يبدأ بفهم واضح للمشكلة\n2. يقدم خطة عمل واضحة\n3. يُظهر خبرة ومهنية\n4. ينتهي بسؤال ذكي لفتح النقاش\n${platform === 'Upwork' ? '5. اكتب العرض بالإنجليزية' : '5. اكتب العرض بالعربية'}`,
        store
      );
      setProposal(result);
    } catch (err) {
      console.error(err);
      setProposal(`⚠️ تعذر توليد العرض: ${err.message}`);
    }
    setLoadingProposal(false);
  };

  // نسخ العرض
  const handleCopy = () => {
    if (!proposal) return;
    navigator.clipboard.writeText(proposal);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // حفظ العرض
  const handleSave = () => {
    if (!proposal || !store.addProposal) return;
    store.addProposal({
      platform,
      clientName: '',
      projectDescription: projectDesc,
      proposalContent: proposal,
      pricing: pricing,
      status: 'draft',
      created_at: new Date().toISOString()
    });
    if (store.addNotification) {
      store.addNotification({
        title: 'تم حفظ العرض ✅',
        message: `تم حفظ عرض المشروع على منصة ${platform} بنجاح.`,
        priority: 'MEDIUM'
      });
    }
  };

  // تطبيق قالب
  const applyTemplate = (template) => {
    setProjectDesc(template.prefill);
    setActiveTab('generate');
    setAnalysis('');
    setProposal('');
    setPricing(null);
  };

  // حذف عرض
  const handleDelete = (id) => {
    if (store.deleteProposal) {
      store.deleteProposal(id);
    }
  };

  // إحصاءات القبول
  const acceptanceStats = useMemo(() => {
    const total = proposals.length;
    const accepted = proposals.filter(p => p.status === 'accepted').length;
    const rate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    return { total, accepted, rate };
  }, [proposals]);

  const tabs = [
    { id: 'generate', label: 'توليد عرض' },
    { id: 'templates', label: 'القوالب' },
    { id: 'history', label: 'السجل' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <FileText className="h-6.5 w-6.5 text-accent animate-pulse" /> مولّد العروض الذكي
          </h2>
          <p className="text-sm text-gray-400">حلل المشاريع واكتب عروضاً مقنعة لمنصات العمل الحر بالذكاء الاصطناعي.</p>
        </div>

        <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => { setActiveTab(tab.id); setViewingProposal(null); }}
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

      {/* ==================== تبويب: توليد عرض ==================== */}
      {activeTab === 'generate' && (
        <div className="space-y-6 animate-fadeIn">
          
          {/* اختيار المنصة */}
          <div className="glass-panel p-5 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-gray-400">اختر المنصة المستهدفة:</h3>
            <div className="flex gap-3">
              {PLATFORMS.map(p => (
                <button
                  key={p.id}
                  onClick={() => setPlatform(p.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    platform === p.id
                      ? p.color + ' shadow-lg'
                      : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* منطقة الإدخال */}
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-400 block mb-2">وصف المشروع ومتطلبات العميل:</label>
                <textarea
                  value={projectDesc}
                  onChange={(e) => setProjectDesc(e.target.value)}
                  placeholder="انسخ وصف المشروع من المنصة هنا أو اكتب وصفاً تفصيلياً لما يطلبه العميل..."
                  className="w-full glass-input p-4 rounded-xl text-xs text-white h-44 resize-none leading-relaxed"
                  disabled={loadingAnalysis || loadingProposal}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={!projectDesc.trim() || loadingAnalysis}
                  className="flex-1 btn-primary px-5 py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loadingAnalysis ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      جاري التحليل...
                    </>
                  ) : (
                    <>
                      <Zap className="h-3.5 w-3.5" /> تحليل المشروع
                    </>
                  )}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={!projectDesc.trim() || loadingProposal}
                  className="flex-1 btn-accent px-5 py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loadingProposal ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      جاري التوليد...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" /> توليد العرض
                    </>
                  )}
                </button>
              </div>

              {/* التحليل */}
              {analysis && (
                <div className="glass-panel p-5 rounded-2xl border border-brandSky/20 space-y-2 animate-fadeIn">
                  <h4 className="text-xs font-bold text-brandSky flex items-center gap-1.5">
                    <BarChart3 className="h-4 w-4" /> تحليل المشروع
                  </h4>
                  <pre className="text-[11px] leading-relaxed text-gray-300 whitespace-pre-wrap font-tajawal text-right">
                    {analysis}
                  </pre>
                </div>
              )}

              {/* التسعير */}
              {pricing && (
                <div className="grid grid-cols-3 gap-3 animate-fadeIn">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-center">
                    <span className="text-[9px] text-gray-500 block">الحد الأدنى</span>
                    <p className="text-lg font-bold font-mono text-gray-400">${pricing.min}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-accent/10 border border-accent/25 text-center">
                    <span className="text-[9px] text-accent block font-bold">السعر المقترح</span>
                    <p className="text-lg font-bold font-mono text-accent">${pricing.suggested}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-brandGreen/10 border border-brandGreen/25 text-center">
                    <span className="text-[9px] text-brandGreen block">السعر المثالي</span>
                    <p className="text-lg font-bold font-mono text-brandGreen">${pricing.ideal}</p>
                  </div>
                </div>
              )}
            </div>

            {/* منطقة العرض المولّد */}
            <div className="flex flex-col space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-gray-400">العرض المولّد:</span>
                {proposal && (
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1 ${
                        copied ? 'bg-brandGreen/10 border-brandGreen/30 text-brandGreen' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {copied ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copied ? 'تم النسخ!' : 'نسخ'}
                    </button>
                    <button
                      onClick={handleSave}
                      className="text-[10px] font-bold px-3 py-1.5 rounded-lg border bg-white/5 border-white/10 text-gray-400 hover:text-white transition-all flex items-center gap-1"
                    >
                      <Save className="h-3 w-3" /> حفظ
                    </button>
                  </div>
                )}
              </div>

              <div className="flex-1 min-h-[400px] bg-black/25 rounded-2xl border border-white/5 p-5 overflow-y-auto">
                {proposal ? (
                  <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                    {proposal}
                  </pre>
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500 space-y-3">
                    <FileText className="h-10 w-10 text-gray-600 animate-pulse" />
                    <p className="text-xs">أدخل وصف المشروع ثم اضغط "توليد العرض" لترى النتيجة هنا.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== تبويب: القوالب ==================== */}
      {activeTab === 'templates' && (
        <div className="space-y-6 animate-fadeIn">
          <p className="text-xs text-gray-500">اختر قالباً جاهزاً لملء نموذج العرض تلقائياً والبدء بسرعة.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {TEMPLATES.map(template => {
              const Icon = template.icon;
              const colorClasses = COLOR_CLASSES[template.color];
              return (
                <div
                  key={template.id}
                  className={`glass-card p-5 rounded-2xl border transition-all space-y-4 group ${colorClasses}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl bg-black/20`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <h4 className="text-sm font-bold text-white font-cairo">{template.name}</h4>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{template.desc}</p>
                  <button
                    onClick={() => applyTemplate(template)}
                    className="w-full py-2 rounded-xl text-[11px] font-bold bg-white/5 border border-white/10 text-gray-300 hover:text-white hover:bg-white/10 transition-all"
                  >
                    استخدم القالب →
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== تبويب: السجل ==================== */}
      {activeTab === 'history' && (
        <div className="space-y-6 animate-fadeIn">
          {viewingProposal ? (
            /* عرض تفاصيل عرض محدد */
            <div className="space-y-4">
              <button
                onClick={() => setViewingProposal(null)}
                className="text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1 transition-all"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> العودة للقائمة
              </button>
              <div className="glass-panel p-6 rounded-3xl space-y-4">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold border ${
                    PLATFORMS.find(p => p.id === viewingProposal.platform)?.color || 'bg-white/5 text-gray-400 border-white/10'
                  }`}>
                    {viewingProposal.platform}
                  </span>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                    STATUS_STYLES[viewingProposal.status]?.color || STATUS_STYLES.draft.color
                  }`}>
                    {STATUS_STYLES[viewingProposal.status]?.label || 'مسودة'}
                  </span>
                  <span className="text-[10px] text-gray-500 font-mono">
                    {new Date(viewingProposal.created_at).toLocaleDateString('ar-EG')}
                  </span>
                </div>
                <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right p-4 bg-black/20 rounded-2xl border border-white/5">
                  {viewingProposal.proposalContent}
                </pre>
              </div>
            </div>
          ) : (
            <>
              {/* إحصاءات */}
              {proposals.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card p-4 rounded-2xl text-center border border-white/5">
                    <span className="text-[10px] text-gray-400 block">إجمالي العروض</span>
                    <p className="text-xl font-bold font-mono text-white">{acceptanceStats.total}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center border border-brandGreen/20">
                    <span className="text-[10px] text-gray-400 block">العروض المقبولة</span>
                    <p className="text-xl font-bold font-mono text-brandGreen">{acceptanceStats.accepted}</p>
                  </div>
                  <div className="glass-card p-4 rounded-2xl text-center border border-accent/20">
                    <span className="text-[10px] text-gray-400 block">نسبة القبول</span>
                    <p className="text-xl font-bold font-mono text-accent">{acceptanceStats.rate}%</p>
                  </div>
                </div>
              )}

              {/* قائمة العروض */}
              {proposals.length > 0 ? (
                <div className="glass-panel p-6 rounded-3xl space-y-3">
                  <h3 className="text-base font-bold font-cairo text-white">العروض المحفوظة</h3>
                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {[...proposals].reverse().map((prop, idx) => (
                      <div 
                        key={prop.id || idx} 
                        className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs hover:border-white/10 transition-all cursor-pointer"
                        onClick={() => setViewingProposal(prop)}
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${
                              PLATFORMS.find(p => p.id === prop.platform)?.color || 'bg-white/5 text-gray-400 border-white/10'
                            }`}>
                              {prop.platform}
                            </span>
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${
                              STATUS_STYLES[prop.status]?.color || STATUS_STYLES.draft.color
                            }`}>
                              {STATUS_STYLES[prop.status]?.label || 'مسودة'}
                            </span>
                            <span className="text-[9px] text-gray-500 font-mono">
                              {new Date(prop.created_at).toLocaleDateString('ar-EG')}
                            </span>
                          </div>
                          <p className="text-gray-400 truncate max-w-lg">
                            {prop.projectDescription?.substring(0, 100)}...
                          </p>
                        </div>
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setViewingProposal(prop)}
                            className="p-2 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-all"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(prop.id)}
                            className="p-2 rounded-lg text-gray-500 hover:text-brandRed hover:bg-brandRed/10 transition-all"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
                  <FileText className="h-12 w-12 text-gray-600 mx-auto" />
                  <p className="text-sm text-gray-500 font-bold">لم تحفظ أي عروض بعد.</p>
                  <p className="text-xs text-gray-600">انتقل لتبويب "توليد عرض" لإنشاء وحفظ عرضك الأول.</p>
                  <button
                    onClick={() => setActiveTab('generate')}
                    className="btn-accent px-6 py-2.5 rounded-xl text-xs font-bold text-white"
                  >
                    إنشاء عرض جديد
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default ProposalBuilder;
