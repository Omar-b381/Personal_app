import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  BookOpen, 
  Map, 
  Globe, 
  Terminal, 
  Lightbulb, 
  ExternalLink,
  ChevronRight,
  Sparkles,
  Briefcase,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

// البيانات الافتراضية لعلم البيانات في حال عدم توليد مسار مخصص
const DEFAULT_ROADMAP = {
  roadmapName: 'علم البيانات والعمل الحر',
  phases: [
    {
      title: 'المرحلة 0 — التأسيس',
      time: 'الشهر 1-2',
      items: [
        { name: 'Python', desc: 'NumPy → Pandas → Matplotlib لإعداد وتجهيز البيانات.' },
        { name: 'SQL', desc: 'الاستعلامات الأساسية والمتقدمة وتصميم قواعد البيانات.' },
        { name: 'بيئة العمل', desc: 'إعداد VSCode و Jupyter Notebooks وأوامر Git الأساسية.' }
      ],
      repos: [
        { name: 'microsoft/Data-Science-For-Beginners', url: 'https://github.com/microsoft/Data-Science-For-Beginners' },
        { name: 'academic/awesome-datascience', url: 'https://github.com/academic/awesome-datascience' }
      ]
    },
    {
      title: 'المرحلة 1 — Machine Learning',
      time: 'الشهر 3-4',
      items: [
        { name: 'Scikit-learn', desc: 'دراسة نماذج التعلم الخاضع وغير الخاضع للإشراف (Supervised/Unsupervised).' },
        { name: 'هندسة الميزات', desc: 'Feature Engineering وتقييم كفاءة النماذج (Model Evaluation).' },
        { name: 'Kaggle', desc: 'المشاركة وحل أول مشكلتين وتوثيقهما.' }
      ],
      repos: [
        { name: 'jakevdp/PythonDataScienceHandbook', url: 'https://github.com/jakevdp/PythonDataScienceHandbook' },
        { name: 'ageron/handson-ml3', url: 'https://github.com/ageron/handson-ml3' }
      ]
    },
    {
      title: 'المرحلة 2 — التخصص والتعمق',
      time: 'الشهر 5-6',
      items: [
        { name: 'NLP & LLMs', desc: 'معالجة اللغة الطبيعية واستخدام Hugging Face Transformers.' },
        { name: 'رؤية الحاسوب', desc: 'التعرف على الصور باستخدام YOLO من مكتبة Ultralytics.' },
        { name: 'MLOps', desc: 'تتبع النماذج وإصداراتها باستخدام MLflow و DVC.' }
      ],
      repos: [
        { name: 'ultralytics/ultralytics', url: 'https://github.com/ultralytics/ultralytics' },
        { name: 'mlflow/mlflow', url: 'https://github.com/mlflow/mlflow' }
      ]
    },
    {
      title: 'المرحلة 3 — البورتفوليو والمنصات',
      time: 'الشهر 7-8',
      items: [
        { name: 'GitHub Profile', desc: 'بناء بورتفوليو احترافي وتوثيقه بملفات README رائعة.' },
        { name: 'مشاريع متكاملة', desc: 'بناء 3 إلى 5 مشاريع End-to-End ونشرها على الويب.' },
        { name: 'إطلاق الخدمات', desc: 'كتابة أول خدمة مصغرة على خمسات والتقدم للمشاريع في مستقل.' }
      ],
      repos: [
        { name: 'quarto-dev/quarto-cli', url: 'https://github.com/quarto-dev/quarto-cli' }
      ]
    },
    {
      title: 'المرحلة 4 — التوسع والنمو',
      time: 'الشهر 9-12',
      items: [
        { name: 'التسعير القائم على القيمة', desc: 'رفع أسعار الخدمات بناءً على التقييمات الإيجابية للمشاريع السابقة.' },
        { name: 'تحديد الـ Niche', desc: 'التخصص في قطاع دقيق (مثال: Data Scientist لقطاع التجزئة أو العقارات).' },
        { name: 'دراسات الحالة', desc: 'صياغة تقارير Case Studies وتجميع آراء العملاء لتعزيز المصداقية.' }
      ],
      repos: [
        { name: 'streamlit/streamlit', url: 'https://github.com/streamlit/streamlit' }
      ]
    }
  ],
  platforms: {
    arabic: [
      { name: 'مستقل (Mostaql)', desc: 'ممتاز للمشاريع الكبيرة والمتكاملة لعلم البيانات.', rate: '15$ - 50$ / ساعة للمبتدئ', tip: 'اكتب proposal بالعربية وركز على حل المشكلة بالأرقام.', url: 'https://mostaql.com' },
      { name: 'خمسات (Khamsat)', desc: 'للخدمات المصغرة والسريعة مثل تنظيف البيانات.', rate: '5$ - 30$ للخدمة', tip: 'حدد المخرجات بدقة وصمم صور احترافية لخدمتك.', url: 'https://khamsat.com' },
      { name: 'Jobbers.io', desc: 'منصة واعدة للعمل الحر بدون أي عمولات (0% عمولة).', rate: 'حسب الاتفاق', tip: 'منصة جديدة، بادر ببناء حضورك فيها مبكراً.', url: 'https://jobbers.io' }
    ],
    international: [
      { name: 'Upwork', desc: 'المنصة العالمية الأكبر للعملاء الأجانب.', rate: '25$ - 100$ / ساعة', tip: 'حافظ على تقييم JSS مرتفعاً فوق 90% دوماً.', url: 'https://upwork.com' },
      { name: 'Kaggle', desc: 'بناء بورتفوليو قوي ومشاركة في المسابقات الكبرى.', rate: 'جوائز وعروض توظيف', tip: 'الوصول لدرجة Expert يفتح لك فرصاً مباشرة.', url: 'https://kaggle.com' }
    ]
  },
  tools: [
    { name: 'Polars', desc: 'بديل سريع وخفيف لمكتبة Pandas لمعالجة البيانات الضخمة.', url: 'https://github.com/pola-rs/polars' },
    { name: 'DuckDB', desc: 'محرك SQL محلي فائق السرعة على ملفات Parquet/CSV.', url: 'https://github.com/duckdb/duckdb' },
    { name: 'Streamlit', desc: 'تحويل أكواد Python ولوحات التحليل لتطبيقات ويب تفاعلية في دقائق.', url: 'https://github.com/streamlit/streamlit' },
    { name: 'Camel Tools', desc: 'أفضل مكتبة معالجة لغة طبيعية متخصصة في اللغة العربية.', url: 'https://github.com/CAMeL-Lab/camel_tools' }
  ]
};

function RoadmapHub() {
  const customRoadmap = useLifeStore(state => state.customRoadmap);
  const saveCustomRoadmap = useLifeStore(state => state.saveCustomRoadmap);
  const settings = useLifeStore(state => state.settings);
  const addNotification = useLifeStore(state => state.addNotification);

  const [activePhase, setActivePhase] = useState(0);
  const [pathInput, setPathInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // كاتب العروض الذكي
  const [proposalTitle, setProposalTitle] = useState('');
  const [proposalDesc, setProposalDesc] = useState('');
  const [proposalBudget, setProposalBudget] = useState('');
  const [proposalPlatform, setProposalPlatform] = useState('mostaql');
  const [proposalOutput, setProposalOutput] = useState('');
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposalError, setProposalError] = useState(null);
  const [copied, setCopied] = useState(false);

  // استخدام الخارطة المخصصة أو الافتراضية
  const currentRoadmap = customRoadmap || DEFAULT_ROADMAP;

  const handleWriteProposal = async (e) => {
    e.preventDefault();
    if (!proposalTitle.trim() || !proposalDesc.trim()) return;

    const activeProvider = settings.activeAiProvider;
    const apiKey = activeProvider === 'anthropic' ? settings.anthropicApiKey 
                 : activeProvider === 'openai' ? settings.openaiApiKey 
                 : activeProvider === 'google' ? settings.googleApiKey 
                 : activeProvider === 'custom' ? settings.customApiKey : 'local';

    if (activeProvider !== 'ollama' && !apiKey) {
      setProposalError(`تنبيه: يرجى إدخال مفتاح الـ API الخاص بـ ${activeProvider} في الإعدادات أولاً لتتمكن من كتابة العرض.`);
      return;
    }

    setProposalLoading(true);
    setProposalError(null);
    setProposalOutput('');
    setCopied(false);

    const modelName = activeProvider === 'anthropic' ? settings.anthropicModel 
                    : activeProvider === 'openai' ? settings.openaiModel 
                    : activeProvider === 'google' ? settings.googleModel 
                    : activeProvider === 'ollama' ? settings.ollamaModel : settings.customModel;

    const baseUrl = activeProvider === 'anthropic' ? settings.anthropicBaseUrl 
                  : activeProvider === 'openai' ? settings.openaiBaseUrl 
                  : activeProvider === 'google' ? settings.googleBaseUrl 
                  : activeProvider === 'ollama' ? settings.ollamaBaseUrl : settings.customBaseUrl;

    const platformNames = {
      mostaql: 'مستقل (Mostaql) - باللغة العربية مع التركيز على المنهجية المهنية وتوزيع المهام بدقة وسعر مناسب',
      khamsat: 'خمسات (Khamsat) - باللغة العربية للخدمات المصغرة مع تحديد مخرجات دقيقة تناسب سعر الخدمة المحدد وبشكل مباشر جداً دون إطالة',
      upwork: 'Upwork - باللغة الإنجليزية، بأسلوب احترافي وعالمي، مع Hook قوي في البداية والتركيز على حل المشكلة وطرح أسئلة ذكية لفتح المحادثة',
      custom: 'منصة مخصصة - صياغة العرض بلغة مناسبة لنص ووصف المشروع'
    };

    const systemPrompt = `أنت "زياد" — مستشار العمل الحر والخبير في كتابة العروض التقديمية (Proposals) المقنعة للعملاء على منصات العمل الحر المختلفة.
مهمتك هي كتابة عرض مقنع جداً واحترافي بناءً على معلومات المشروع المقدمة من المستخدم:
- اسم المشروع: "${proposalTitle}"
- ميزانية المشروع المقترحة: "${proposalBudget || 'غير محددة'}"
- المنصة المستهدفة: "${platformNames[proposalPlatform]}"
- وصف المشروع ومتطلباته:
"${proposalDesc}"

تعليمات كتابة العرض بدقة:
1. ابدأ العرض فوراً بحل المشكلة أو إظهار فهمك الدقيق للاحتياج (تجنب التحيات الطويلة والتقليدية مثل "مرحباً، أنا فلان وأستطيع عمل هذا").
2. فكك المشكلة واقترح خطة عمل واضحة وسريعة من 3 خطوات مثلاً توضح كيف ستنجز العمل.
3. اطرح سؤالاً ذكياً واحداً على الأقل في نهاية العرض لدفع العميل للرد وفتح نقاش معك.
4. حافظ على نبرة واثقة، مهنية، وأمينة.
5. لغة العرض: إذا كانت المنصة Upwork، اكتب العرض باللغة الإنجليزية بالكامل. أما إذا كانت مستقل أو خمسات أو أي منصة عربية، فاكتب العرض باللغة العربية الفصيحة المناسبة.
يرجى إرجاع نص العرض النهائي المقترح فقط دون أي تعليقات جانبية أو مقدمات خارج نص العرض.`;

    try {
      if (!window.electronAPI) {
        throw new Error("بيئة Electron غير متاحة للاتصال بالذكاء الاصطناعي.");
      }

      const response = await window.electronAPI.sendAIRequest(
        'write_proposal',
        systemPrompt,
        activeProvider,
        apiKey,
        modelName,
        baseUrl,
        ''
      );

      setProposalOutput(response);
      addNotification({
        title: 'عرض مشروع جديد جاهز 📝',
        message: `تمت صياغة العرض لـ: ${proposalTitle} بنجاح.`,
        priority: 'MEDIUM'
      });
    } catch (err) {
      console.error(err);
      setProposalError(`حدث خطأ أثناء صياغة العرض: ${err.message}`);
    } finally {
      setProposalLoading(false);
    }
  };

  const handleCopyProposal = () => {
    if (!proposalOutput) return;
    navigator.clipboard.writeText(proposalOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!pathInput.trim()) return;

    // التحقق من وجود مفتاح API
    const activeProvider = settings.activeAiProvider;
    const apiKey = activeProvider === 'anthropic' ? settings.anthropicApiKey 
                 : activeProvider === 'openai' ? settings.openaiApiKey 
                 : activeProvider === 'google' ? settings.googleApiKey 
                 : activeProvider === 'custom' ? settings.customApiKey : 'local';

    if (activeProvider !== 'ollama' && !apiKey) {
      setError(`تنبيه: يرجى إدخال مفتاح الـ API الخاص بـ ${activeProvider} في الإعدادات أولاً لتتمكن من توليد خارطة الطريق.`);
      return;
    }

    setLoading(true);
    setError(null);

    const modelName = activeProvider === 'anthropic' ? settings.anthropicModel 
                    : activeProvider === 'openai' ? settings.openaiModel 
                    : activeProvider === 'google' ? settings.googleModel 
                    : activeProvider === 'ollama' ? settings.ollamaModel : settings.customModel;

    const baseUrl = activeProvider === 'anthropic' ? settings.anthropicBaseUrl 
                  : activeProvider === 'openai' ? settings.openaiBaseUrl 
                  : activeProvider === 'google' ? settings.googleBaseUrl 
                  : activeProvider === 'ollama' ? settings.ollamaBaseUrl : settings.customBaseUrl;

    const systemPrompt = `أنت "زياد" — مستشار العمل الحر والتوجيه المهني.
مهمتك هي تصميم خارطة طريق تعليمية وعملية تفصيلية بالكامل بناءً على طلب التخصص المهني المقدم من المستخدم.
يجب أن ترجع إجابتك ككائن JSON صالح وصريح بنسبة 100% فقط دون أي كلام تمهيدي أو ختامي أو نصوص شرح، ودون استخدام علامات markdown (لا تكتب \`\`\`json).

هيكل الـ JSON المطلوب إرجاعه بدقة:
{
  "roadmapName": "اسم التخصص بالكامل بالعربية",
  "phases": [
    {
      "title": "اسم المرحلة 0 (مثال: المرحلة 0 — التأسيس)",
      "time": "المدة الزمنية (مثال: الشهر 1-2)",
      "items": [
        { "name": "اسم المهارة أو الموضوع", "desc": "شرح عملي ومختصر للمطلوب تعلمه وتطبيقه في هذه المهارة." }
      ],
      "repos": [
        { "name": "اسم مستودع مفتوح المصدر على GitHub مفيد للمرحلة", "url": "رابط المستودع الكامل" }
      ]
    }
  ],
  "platforms": {
    "arabic": [
      { "name": "اسم منصة عمل حر عربية (مثل مستقل، خمسات، إلخ)", "desc": "كيفية استغلال هذه المنصة في هذا التخصص المحدود.", "rate": "متوسط السعر المتوقع (مثال: 15$ - 30$)", "tip": "نصيحة ذهبية للفوز بالمشاريع في هذا المجال على المنصة.", "url": "رابط المنصة" }
    ],
    "international": [
      { "name": "اسم منصة عمل حر عالمية (مثل Upwork, Freelancer, إلخ)", "desc": "كيفية التنافس عليها.", "rate": "متوسط السعر/الساعة بالدولار", "tip": "نصيحة مخصصة للمنصة.", "url": "رابط المنصة" }
    ]
  },
  "tools": [
    { "name": "اسم أداة أو مكتبة برمجية هامة للمسار", "desc": "لماذا هي مهمة وكيف تفيد في زيادة الإنتاجية.", "url": "رابط GitHub أو الموقع الرسمي للأداة" }
  ]
}

تأكد من صياغة 5 مراحل دراسية وعملية كاملة (من المرحلة 0 إلى المرحلة 4) تضمن الانتقال الفعلي من الصفر إلى أول عميل فريلانس.
طلب المستخدم هو تصميم خارطة طريق لمجال: "${pathInput}"`;

    try {
      if (!window.electronAPI) {
        throw new Error("بيئة Electron غير متاحة للاتصال بالذكاء الاصطناعي.");
      }

      const responseText = await window.electronAPI.sendAIRequest(
        'generate_roadmap',
        systemPrompt,
        activeProvider,
        apiKey,
        modelName,
        baseUrl,
        ''
      );

      // تنظيف المخرجات في حال أضاف النموذج markdown ticks
      let cleanText = responseText.trim();
      if (cleanText.startsWith('```')) {
        cleanText = cleanText.replace(/^```(json)?/, '').replace(/```$/, '').trim();
      }

      const parsedRoadmap = JSON.parse(cleanText);
      
      // التحقق الأساسي من صحة الهيكل المسترجع
      if (!parsedRoadmap.phases || !Array.isArray(parsedRoadmap.phases) || parsedRoadmap.phases.length === 0) {
        throw new Error("مخرجات الذكاء الاصطناعي لا تحتوي على هيكل المراحل المطلوب.");
      }

      saveCustomRoadmap(parsedRoadmap);
      setActivePhase(0);
      setPathInput('');
      addNotification({
        title: 'خارطة طريق جديدة جاهزة 🗺️',
        message: `تم توليد مسار مخصص بنجاح لمجال: ${parsedRoadmap.roadmapName}.`,
        priority: 'HIGH'
      });
    } catch (err) {
      console.error(err);
      setError(`حدث خطأ أثناء معالجة رد الذكاء الاصطناعي: ${err.message}. تأكد من صحة مفاتيح الـ API وحاول مجدداً.`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    saveCustomRoadmap(null);
    setActivePhase(0);
    setError(null);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* رأس الصفحة */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-white/5 pb-4 gap-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-accent animate-pulse" /> مركز خرائط الطرق المهنية والعمل الحر
          </h2>
          <p className="text-sm text-gray-400">
            توليد مسارات تعليمية وتطبيقية تفاعلية مخصصة بالذكاء الاصطناعي لأي مجال تريده للوصول إلى أول عميل.
          </p>
        </div>
        {customRoadmap && (
          <button 
            onClick={handleReset}
            className="text-xs bg-white/5 border border-white/10 hover:border-brandRed hover:text-brandRed p-2.5 rounded-xl text-gray-400 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className="h-3.5 w-3.5" /> استعادة المسار الافتراضي
          </button>
        )}
      </div>

      {/* نموذج التوليد */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <h3 className="text-sm font-bold font-cairo text-white flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-accent animate-bounce" /> ما هو المجال المهني الذي ترغب في رسم خارطة طريق له؟
        </h3>
        
        <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-3">
          <input 
            type="text"
            value={pathInput}
            onChange={(e) => setPathInput(e.target.value)}
            disabled={loading}
            className="flex-1 glass-input p-3.5 rounded-xl text-sm font-tajawal text-white"
            placeholder="مثال: تطوير تطبيقات الويب، الأمن السيبراني، التصميم ثلاثي الأبعاد، كتابة المحتوى الطبي..."
          />
          <button
            type="submit"
            disabled={loading || !pathInput.trim()}
            className="bg-gradient-to-r from-primary to-accent hover:opacity-90 disabled:opacity-50 text-white font-bold px-6 py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all font-cairo"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                جاري التوليد...
              </>
            ) : (
              <>توليد خارطة الطريق الذكية ⚡</>
            )}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-brandRed/10 border border-brandRed/20 text-brandRed text-xs flex items-start gap-2 animate-fadeIn">
            <AlertCircle className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}
      </div>

      {/* اسم المسار النشط */}
      <div className="flex items-center gap-3">
        <span className="h-2 w-2 rounded-full bg-accent animate-ping"></span>
        <h3 className="text-lg font-bold font-cairo text-white">المسار الحالي: {currentRoadmap.roadmapName}</h3>
      </div>

      {/* خارطة الطريق التفاعلية */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
          <Map className="h-5 w-5 text-accent" /> المراحل التفصيلية والجدول الزمني
        </h3>

        {/* أزرار المراحل */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          {currentRoadmap.phases.map((p, idx) => (
            <button 
              key={idx}
              onClick={() => setActivePhase(idx)}
              className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                activePhase === idx 
                  ? 'bg-accent/20 border-accent text-accent font-bold scale-105 shadow-md shadow-accent/5' 
                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {p.title.split(' — ')[0] || `المرحلة ${idx}`}
            </button>
          ))}
        </div>

        {/* محتوى المرحلة النشطة */}
        {currentRoadmap.phases[activePhase] && (
          <div className="p-5 rounded-2xl bg-black/20 border border-white/5 space-y-4 animate-fadeIn">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h4 className="text-sm font-bold text-white font-cairo">{currentRoadmap.phases[activePhase].title}</h4>
              <span className="text-xs text-accent font-mono font-bold bg-accent/10 px-2.5 py-1 rounded-full">{currentRoadmap.phases[activePhase].time}</span>
            </div>

            <div className="space-y-3">
              {currentRoadmap.phases[activePhase].items.map((item, idx) => (
                <div key={idx} className="text-xs leading-relaxed flex items-start gap-2 text-gray-300">
                  <ChevronRight className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                  <p><strong className="text-white">{item.name}:</strong> {item.desc}</p>
                </div>
              ))}
            </div>

            {currentRoadmap.phases[activePhase].repos && currentRoadmap.phases[activePhase].repos.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-bold text-gray-400 block mb-2">أكواد ومستودعات مفيدة للمرحلة على GitHub:</span>
                <div className="flex flex-wrap gap-2">
                  {currentRoadmap.phases[activePhase].repos.map((repo, idx) => (
                    <button 
                      key={idx}
                      onClick={() => window.electronAPI && window.electronAPI.openExternal(repo.url)}
                      className="text-[10px] bg-white/5 hover:bg-white/10 hover:text-accent border border-white/5 p-2 rounded-lg text-gray-300 flex items-center gap-1 transition-all"
                    >
                      <Terminal className="h-3 w-3" /> {repo.name} <ExternalLink className="h-2.5 w-2.5" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* منصات الفريلانس والعمل الحر */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* المنصات العربية */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-brandGreen" /> المنصات العربية للعمل الحر
          </h3>
          <div className="space-y-4">
            {currentRoadmap.platforms.arabic && currentRoadmap.platforms.arabic.map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-xs font-bold text-white">{p.name}</h4>
                    <span className="text-[10px] text-brandGreen font-bold font-mono bg-brandGreen/10 px-2 py-0.5 rounded">{p.rate}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{p.desc}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <span className="text-[10px] text-gray-400 italic">💡 نصيحة: {p.tip}</span>
                  {p.url && p.url.startsWith('http') && (
                    <button 
                      onClick={() => window.electronAPI && window.electronAPI.openExternal(p.url)}
                      className="p-1.5 rounded bg-white/5 text-gray-400 hover:text-white transition-all"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* المنصات الدولية */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-brandIndigo" /> المنصات الدولية
          </h3>
          <div className="space-y-4">
            {currentRoadmap.platforms.international && currentRoadmap.platforms.international.map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-xs font-bold text-white">{p.name}</h4>
                    <span className="text-[10px] text-brandIndigo font-bold font-mono bg-brandIndigo/10 px-2 py-0.5 rounded">{p.rate}</span>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{p.desc}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <span className="text-[10px] text-gray-400 italic">💡 نصيحة: {p.tip}</span>
                  {p.url && p.url.startsWith('http') && (
                    <button 
                      onClick={() => window.electronAPI && window.electronAPI.openExternal(p.url)}
                      className="p-1.5 rounded bg-white/5 text-gray-400 hover:text-white transition-all"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* الأدوات مفتوحة المصدر */}
      {currentRoadmap.tools && currentRoadmap.tools.length > 0 && (
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold font-cairo text-white flex items-center gap-2">
            <Terminal className="h-5 w-5 text-accent" /> أدوات ومكتبات مفتوحة المصدر يوصى بها
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentRoadmap.tools.map((tool, idx) => (
              <div 
                key={idx} 
                onClick={() => tool.url && window.electronAPI && window.electronAPI.openExternal(tool.url)}
                className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-accent/40 cursor-pointer flex justify-between items-center transition-all"
              >
                <div>
                  <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent"></span> {tool.name}
                  </h4>
                  <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">{tool.desc}</p>
                </div>
                {tool.url && <ExternalLink className="h-4 w-4 text-gray-500 hover:text-white" />}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* كاتب العروض الذكي */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <div className="flex items-center gap-2 border-b border-white/5 pb-4">
          <Sparkles className="h-5 w-5 text-accent animate-pulse" />
          <div>
            <h3 className="text-base font-bold font-cairo text-white">📝 كاتب العروض الذكي للمشاريع (Proposal Writer)</h3>
            <p className="text-xs text-gray-400 mt-1">اكتب عروضاً مخصصة ومقنعة للمشاريع على منصات العمل الحر المختلفة بضغطة زر واحدة.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* نموذج المدخلات */}
          <form onSubmit={handleWriteProposal} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2">اسم المشروع</label>
                <input 
                  type="text" 
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  disabled={proposalLoading}
                  className="w-full glass-input p-3 rounded-xl text-xs text-white"
                  placeholder="مثال: بناء متجر سلات شبيوفاي"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-2">الميزانية المقترحة أو المحددة</label>
                <input 
                  type="text" 
                  value={proposalBudget}
                  onChange={(e) => setProposalBudget(e.target.value)}
                  disabled={proposalLoading}
                  className="w-full glass-input p-3 rounded-xl text-xs text-white font-mono"
                  placeholder="مثال: 200$ - 300$"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2">المنصة المستهدفة</label>
              <select 
                value={proposalPlatform}
                onChange={(e) => setProposalPlatform(e.target.value)}
                disabled={proposalLoading}
                className="w-full glass-input p-3 rounded-xl text-xs text-white"
              >
                <option value="mostaql">مستقل (العربية - تفصيل مهني)</option>
                <option value="khamsat">خمسات (العربية - خدمات مصغرة ومحددة)</option>
                <option value="upwork">Upwork (الإنجليزية - Hook قوي وأسئلة نقاش)</option>
                <option value="custom">منصة أخرى (نبرة عامة ومخصصة)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2">وصف المشروع ومتطلبات العميل</label>
              <textarea 
                value={proposalDesc}
                onChange={(e) => setProposalDesc(e.target.value)}
                disabled={proposalLoading}
                className="w-full glass-input p-3 rounded-xl text-xs text-white h-32 resize-none"
                placeholder="انسخ متطلبات المشروع كما كتبها العميل هنا بالكامل لكي يقوم زياد بتحليلها وصياغة الرد المناسب عليها..."
                required
              />
            </div>

            <button
              type="submit"
              disabled={proposalLoading || !proposalTitle.trim() || !proposalDesc.trim()}
              className="w-full bg-gradient-to-r from-accent to-primary hover:opacity-90 disabled:opacity-50 text-white font-bold p-3.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-accent/20 transition-all font-cairo"
            >
              {proposalLoading ? (
                <>
                  <div className="h-4.5 w-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  جاري صياغة العرض بالذكاء الاصطناعي...
                </>
              ) : (
                <>صياغة العرض الاحترافي 📝</>
              )}
            </button>

            {proposalError && (
              <div className="p-4 rounded-xl bg-brandRed/10 border border-brandRed/20 text-brandRed text-xs flex items-start gap-2 animate-fadeIn">
                <AlertCircle className="h-4.5 w-4.5 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">{proposalError}</p>
              </div>
            )}
          </form>

          {/* مخرجات العرض */}
          <div className="flex flex-col h-full space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400">العرض المقترح المولّد:</span>
              {proposalOutput && (
                <button
                  onClick={handleCopyProposal}
                  className={`text-[11px] font-bold border p-2 rounded-xl transition-all flex items-center gap-1.5 ${
                    copied 
                      ? 'bg-brandGreen/10 border-brandGreen/30 text-brandGreen' 
                      : 'bg-white/5 border-white/10 hover:border-accent text-gray-300 hover:text-white'
                  }`}
                >
                  {copied ? '✓ تم النسخ!' : '📋 نسخ العرض'}
                </button>
              )}
            </div>

            <div className="flex-1 min-h-[300px] bg-black/35 rounded-2xl border border-white/5 p-5 relative overflow-y-auto">
              {proposalOutput ? (
                <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                  {proposalOutput}
                </pre>
              ) : (
                <div className="absolute inset-0 flex flex-col justify-center items-center text-center p-6 text-gray-500 space-y-2">
                  <BookOpen className="h-8 w-8 text-gray-600 animate-pulse" />
                  <p className="text-xs">املأ بيانات المشروع على اليمين ثم اضغط "صياغة العرض" لترى النتيجة هنا.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RoadmapHub;
