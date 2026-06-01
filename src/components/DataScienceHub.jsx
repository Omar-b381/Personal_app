import React, { useState } from 'react';
import { 
  BookOpen, 
  Map, 
  Globe, 
  Terminal, 
  Lightbulb, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Briefcase
} from 'lucide-react';

function DataScienceHub() {
  const [activePhase, setActivePhase] = useState(0);

  const phases = [
    {
      title: 'المرحلة 0 — التأسيس',
      time: 'الشهر 1-2',
      items: [
        { name: 'Python', desc: ' NumPy → Pandas → Matplotlib لإعداد وتجهيز البيانات.' },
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
  ];

  const platforms = {
    arabic: [
      { name: 'مستقل (Mostaql)', desc: 'ممتاز للمشاريع الكبيرة والمتكاملة لعلم البيانات.', rate: '15$ - 50$ / ساعة للمبتدئ', tip: 'اكتب proposal بالعربية وركز على حل المشكلة بالأرقام.', url: 'https://mostaql.com' },
      { name: 'خمسات (Khamsat)', desc: 'للخدمات المصغرة والسريعة مثل تنظيف البيانات.', rate: '5$ - 30$ للخدمة', tip: 'حدد المخرجات بدقة وصمم صور احترافية لخدمتك.', url: 'https://khamsat.com' },
      { name: 'Jobbers.io', desc: 'منصة واعدة للعمل الحر بدون أي عمولات (0% عمولة).', rate: 'حسب الاتفاق', tip: 'منصة جديدة، بادر ببناء حضورك فيها مبكراً.', url: 'https://jobbers.io' }
    ],
    international: [
      { name: 'Upwork', desc: 'المنصة العالمية الأكبر للعملاء الأجانب.', rate: '25$ - 100$ / ساعة', tip: 'حافظ على تقييم JSS مرتفعاً فوق 90% دوماً.', url: 'https://upwork.com' },
      { name: 'Kaggle', desc: 'بناء بورتفوليو قوي ومشاركة في المسابقات الكبرى.', rate: 'جوائز وعروض توظيف', tip: 'الوصول لدرجة Expert يفتح لك فرصاً مباشرة.', url: 'https://kaggle.com' }
    ]
  };

  const tools = [
    { name: 'Polars', desc: 'بديل سريع وخفيف لمكتبة Pandas لمعالجة البيانات الضخمة.', url: 'https://github.com/pola-rs/polars' },
    { name: 'DuckDB', desc: 'محرك SQL محلي فائق السرعة على ملفات Parquet/CSV.', url: 'https://github.com/duckdb/duckdb' },
    { name: 'Streamlit', desc: 'تحويل أكواد Python ولوحات التحليل لتطبيقات ويب تفاعلية في دقائق.', url: 'https://github.com/streamlit/streamlit' },
    { name: 'Camel Tools', desc: 'أفضل مكتبة معالجة لغة طبيعية متخصصة في اللغة العربية.', url: 'https://github.com/CAMeL-Lab/camel_tools' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* رأس الصفحة */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-accent" /> دليل فريلانس وعلم البيانات (زياد)
          </h2>
          <p className="text-sm text-gray-400">توجيه مخصص لمسيرتك في الـ Data Science وبناء بورتفوليو حي على المنصات العربية والعالمية.</p>
        </div>
      </div>

      {/* خارطة الطريق التفاعلية (Interactive Roadmap) */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <h3 className="text-lg font-bold font-cairo text-white flex items-center gap-2">
          <Map className="h-5 w-5 text-accent" /> خارطة الطريق المهنية للـ Data Scientist فريلانسر
        </h3>

        {/* أزرار المراحل */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5">
          {phases.map((p, idx) => (
            <button 
              key={idx}
              onClick={() => setActivePhase(idx)}
              className={`p-3 text-xs font-bold rounded-xl border text-center transition-all ${
                activePhase === idx 
                  ? 'bg-accent/20 border-accent text-accent font-bold scale-105' 
                  : 'bg-white/5 border-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {p.title.split(' — ')[0]}
            </button>
          ))}
        </div>

        {/* محتوى المرحلة النشطة */}
        <div className="p-5 rounded-2xl bg-black/20 border border-white/5 space-y-4 animate-fadeIn">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h4 className="text-sm font-bold text-white">{phases[activePhase].title}</h4>
            <span className="text-xs text-accent font-mono font-bold">{phases[activePhase].time}</span>
          </div>

          <div className="space-y-3">
            {phases[activePhase].items.map((item, idx) => (
              <div key={idx} className="text-xs leading-relaxed flex items-start gap-2 text-gray-300">
                <ChevronRight className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
                <p><strong className="text-white">{item.name}:</strong> {item.desc}</p>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <span className="text-[11px] font-bold text-gray-400 block mb-2">أكواد ومستودعات مفيدة للمرحلة على GitHub:</span>
            <div className="flex flex-wrap gap-2">
              {phases[activePhase].repos.map((repo, idx) => (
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
        </div>
      </div>

      {/* منصات الفريلانس والعمل الحر */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* المنصات العربية */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-brandGreen" /> المنصات العربية للعمل الحر
          </h3>
          <div className="space-y-4">
            {platforms.arabic.map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-xs font-bold text-white">{p.name}</h4>
                    <span className="text-[10px] text-brandGreen font-bold font-mono bg-brandGreen/10 px-2 py-0.5 rounded">{p.rate}</span>
                  </div>
                  <p className="text-[11px] text-gray-400">{p.desc}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <span className="text-[10px] text-gray-400 italic">💡 نصيحة: {p.tip}</span>
                  <button 
                    onClick={() => window.electronAPI && window.electronAPI.openExternal(p.url)}
                    className="p-1 rounded bg-white/5 text-gray-400 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* المنصات الدولية */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-brandIndigo" /> المنصات الدولية وتنافس البيانات
          </h3>
          <div className="space-y-4">
            {platforms.international.map((p, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="text-xs font-bold text-white">{p.name}</h4>
                    <span className="text-[10px] text-brandIndigo font-bold font-mono bg-brandIndigo/10 px-2 py-0.5 rounded">{p.rate}</span>
                  </div>
                  <p className="text-[11px] text-gray-400">{p.desc}</p>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-white/5">
                  <span className="text-[10px] text-gray-400 italic">💡 نصيحة: {p.tip}</span>
                  <button 
                    onClick={() => window.electronAPI && window.electronAPI.openExternal(p.url)}
                    className="p-1 rounded bg-white/5 text-gray-400 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* أدوات الذكاء الاصطناعي ومصادر علم البيانات المفتوحة */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <h3 className="text-lg font-bold font-cairo text-white flex items-center gap-2">
          <Terminal className="h-5 w-5 text-accent" /> أدوات ومكتبات مفتوحة المصدر يوصي بها "زياد"
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tools.map((tool, idx) => (
            <div 
              key={idx} 
              onClick={() => window.electronAPI && window.electronAPI.openExternal(tool.url)}
              className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-accent/40 cursor-pointer flex justify-between items-center transition-all"
            >
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent"></span> {tool.name}
                </h4>
                <p className="text-[10px] text-gray-400 mt-1.5 leading-relaxed">{tool.desc}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-gray-500 hover:text-white" />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default DataScienceHub;
