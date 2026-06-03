import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import {
  Globe,
  Sparkles,
  User,
  Award,
  TrendingUp,
  BarChart3,
  Copy,
  CheckCircle,
  Plus,
  Trash2,
  AlertCircle,
  Info,
  ExternalLink
} from 'lucide-react';

function LinkedInOptimizer() {
  const store = useLifeStore();
  const settings = store.settings || {};
  
  const [activeTab, setActiveTab] = useState('headline');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);
  
  // 1. Headline States
  const [currentHeadline, setCurrentHeadline] = useState(
    store.brandProfile?.headline || 'Data Scientist | Freelancer | Python & ML Developer'
  );
  const [headlinesSuggestions, setHeadlinesSuggestions] = useState([]);

  // 2. About States
  const [currentAbout, setCurrentAbout] = useState(
    store.brandProfile?.about || 'أنا متخصص في علم البيانات والتعلم الآلي، أساعد الشركات على استخلاص الرؤى وبناء النماذج التنبؤية لتسريع عجلة النمو.'
  );
  const [optimizedAbout, setOptimizedAbout] = useState('');

  // 3. Experience States
  const [experiences, setExperiences] = useState([
    { id: '1', title: 'Data Analyst Freelancer', duties: 'كنت أقوم بتحليل البيانات للعملاء، وكتابة تقارير تنظيف البيانات وبناء لوحات داشبورد تفاعلية.' }
  ]);
  const [optimizedExperiences, setOptimizedExperiences] = useState({}); // mapping id -> optimized content

  // 4. Skills States
  const [currentSkills, setCurrentSkills] = useState(
    store.brandProfile?.skills || ['Python', 'SQL', 'Machine Learning', 'Pandas', 'Power BI']
  );
  const [newSkillInput, setNewSkillInput] = useState('');
  const [suggestedSkills, setSuggestedSkills] = useState([]);
  const [selectedNiche, setSelectedNiche] = useState(
    store.brandProfile?.niche || 'Data Science & Analytics'
  );

  // 5. SSI States
  const [ssiScores, setSsiScores] = useState({
    brand: 18,
    people: 15,
    insights: 14,
    relationships: 17
  });
  const [ssiAdvice, setSsiAdvice] = useState('');

  const tabs = [
    { id: 'headline', name: 'العنوان (Headline)', icon: User, color: 'text-sky-400' },
    { id: 'about', name: 'نبذة عني (About)', icon: Award, color: 'text-emerald-400' },
    { id: 'experience', name: 'الخبرات (Experience)', icon: TrendingUp, color: 'text-amber-400' },
    { id: 'skills', name: 'المهارات (Skills)', icon: BarChart3, color: 'text-purple-400' },
    { id: 'ssi', name: 'مؤشر SSI', icon: Sparkles, color: 'text-pink-400' },
  ];

  // AI Helper: Headline Optimizer
  const handleOptimizeHeadline = async () => {
    setIsLoading(true);
    setHeadlinesSuggestions([]);
    try {
      const response = await askWafaa(
        `/لينكدإن-عنوان\nالعنوان الحالي: ${currentHeadline}\n\nاقترح 5 خيارات مخصصة وجذابة للعنوان الرئيسي (Headline) على LinkedIn. ركز على القيمة والكلمات المفتاحية وعلم البيانات والعمل الحر. اعرض كل خيار مع شرح سبب جاذبيته.`,
        store
      );
      
      // Try to parse options, or display structured cards
      // Simple parsing: split by numbers or lines
      const options = response
        .split(/(?=\d\.\s)/)
        .map(opt => opt.trim())
        .filter(opt => opt.length > 0)
        .slice(0, 5);
      
      if (options.length > 0) {
        setHeadlinesSuggestions(options);
      } else {
        setHeadlinesSuggestions([response]);
      }
    } catch (e) {
      console.error(e);
      setHeadlinesSuggestions(['⚠️ تعذر الحصول على اقتراحات حالياً. يرجى مراجعة إعدادات الـ AI API.']);
    } finally {
      setIsLoading(false);
    }
  };

  // AI Helper: About Optimizer
  const handleOptimizeAbout = async () => {
    setIsLoading(true);
    setOptimizedAbout('');
    try {
      const response = await askWafaa(
        `/لينكدإن-نبذة\nالنبذة الحالية:\n${currentAbout}\n\nأعد صياغة قسم About ليكون احترافياً، مقسماً لفقرات واضحة تشمل: الخطاف الجاذب (Hook)، القيمة المقدمة، الخبرات والمهارات الأساسية، دعوة لاتخاذ إجراء (CTA) للتواصل المهني أو العمل الحر.`,
        store
      );
      setOptimizedAbout(response);
    } catch (e) {
      console.error(e);
      setOptimizedAbout('⚠️ حدث خطأ أثناء تحسين النبذة.');
    } finally {
      setIsLoading(false);
    }
  };

  // AI Helper: Experience Optimizer
  const handleOptimizeExperience = async (expId, title, duties) => {
    setIsLoading(true);
    try {
      const response = await askWafaa(
        `/لينكدإن-خبرة\nالمسمى الوظيفي: ${title}\nالمهام الحالية:\n${duties}\n\nأعد صياغة هذه المهام والخبرات لتكون قائمة على الإنجازات القابلة للقياس (Action & Metrics) بدلاً من سرد الواجبات فقط. استخدم لغة مهنية قوية ومصطلحات مناسبة لمجال البيانات.`,
        store
      );
      setOptimizedExperiences(prev => ({
        ...prev,
        [expId]: response
      }));
    } catch (e) {
      console.error(e);
      setOptimizedExperiences(prev => ({
        ...prev,
        [expId]: '⚠️ فشل تحسين الخبرة.'
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // AI Helper: Skills Generator
  const handleSuggestSkills = async () => {
    setIsLoading(true);
    setSuggestedSkills([]);
    try {
      const response = await askWafaa(
        `/لينكدإن-مهارات\nالمجال: ${selectedNiche}\nالمهارات الحالية: ${currentSkills.join(', ')}\n\nاقترح 8-10 مهارات رئيسية وتقنية مطلوبة بشدة في سوق العمل لهذا التخصص ولم يذكرها المستخدم بعد، مع شرح بسيط لكل منها.`,
        store
      );
      const parsed = response
        .split('\n')
        .map(s => s.replace(/^[-*•\d.]\s*/, '').trim())
        .filter(s => s.length > 2);
      setSuggestedSkills(parsed.slice(0, 10));
    } catch (e) {
      console.error(e);
      setSuggestedSkills(['Python Advanced Coding', 'Feature Engineering', 'Model Deployment']);
    } finally {
      setIsLoading(false);
    }
  };

  // AI Helper: SSI Analyzer
  const handleAnalyzeSsi = async () => {
    setIsLoading(true);
    setSsiAdvice('');
    const total = ssiScores.brand + ssiScores.people + ssiScores.insights + ssiScores.relationships;
    try {
      const response = await askWafaa(
        `/لينكدإن-ssi\nالنتائج الفرعية:\n- بناء الهوية المهنية: ${ssiScores.brand}/25\n- إيجاد الأشخاص المناسبين: ${ssiScores.people}/25\n- التفاعل مع الأفكار: ${ssiScores.insights}/25\n- بناء العلاقات: ${ssiScores.relationships}/25\nالمجموع الكلي: ${total}/100\n\nحلل هذا المجموع وقدم نصيحة مخصصة وعملية وموجزة لزيادة التفاعل وبناء شبكة علاقات قوية لمهندس علم بيانات مستقل.`,
        store
      );
      setSsiAdvice(response);
    } catch (e) {
      console.error(e);
      setSsiAdvice('⚠️ تعذر تحليل المؤشر حالياً.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text, index) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const addExperience = () => {
    const newId = Date.now().toString();
    setExperiences([...experiences, { id: newId, title: '', duties: '' }]);
  };

  const removeExperience = (id) => {
    setExperiences(experiences.filter(e => e.id !== id));
    const updated = { ...optimizedExperiences };
    delete updated[id];
    setOptimizedExperiences(updated);
  };

  const handleUpdateExp = (id, field, value) => {
    setExperiences(experiences.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const addSkill = () => {
    if (newSkillInput.trim() && !currentSkills.includes(newSkillInput.trim())) {
      setCurrentSkills([...currentSkills, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const removeSkill = (skill) => {
    setCurrentSkills(currentSkills.filter(s => s !== skill));
  };

  const addSuggestedSkill = (skill) => {
    // extract pure name if it has explanation
    const cleanSkill = skill.split(':')[0].replace(/[*_`]/g, '').trim();
    if (!currentSkills.includes(cleanSkill)) {
      setCurrentSkills([...currentSkills, cleanSkill]);
    }
    setSuggestedSkills(suggestedSkills.filter(s => s !== skill));
  };

  const totalSsi = ssiScores.brand + ssiScores.people + ssiScores.insights + ssiScores.relationships;

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <Globe className="h-6.5 w-6.5 text-sky-400 animate-pulse" /> محسّن LinkedIn الذكي
          </h2>
          <p className="text-sm text-gray-400">حسّن عناصر ملفك الشخصي بالذكاء الاصطناعي لرفع مستوى ظهورك للعملاء وأصحاب العمل.</p>
        </div>

        <div className="flex gap-1.5 bg-white/5 p-1.5 rounded-2xl border border-white/5 overflow-x-auto max-w-full">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeTab === tab.id 
                    ? 'bg-sky-500/20 border border-sky-500/30 text-sky-300' 
                    : 'text-gray-400 hover:text-white border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 ${tab.color}`} />
                {tab.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* ==================== 1. Headline Tab ==================== */}
      {activeTab === 'headline' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                <User className="h-4 w-4 text-sky-400" /> تحليل وصياغة العنوان الرئيسي
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                العنوان الرئيسي (Headline) هو أول ما يظهر بجانب اسمك في نتائج البحث والتعليقات. يجب أن يبرز قيمتك ومجال تخصصك بدقة.
              </p>
              
              <div>
                <label className="text-xs text-gray-500 block mb-2 font-bold">العنوان الرئيسي الحالي أو المقترح:</label>
                <input
                  type="text"
                  value={currentHeadline}
                  onChange={(e) => setCurrentHeadline(e.target.value)}
                  placeholder="مثال: Senior Data Scientist | Machine Learning Engineer"
                  className="w-full glass-input p-3.5 rounded-xl text-xs font-mono text-white text-left"
                  dir="ltr"
                />
              </div>

              <button
                onClick={handleOptimizeHeadline}
                disabled={isLoading || !currentHeadline.trim()}
                className="w-full btn-accent py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" /> اقترح عناوين احترافية بديلة
              </button>
            </div>

            {/* النتائج والاقتراحات */}
            <div className="flex flex-col space-y-4">
              <span className="text-xs font-bold text-gray-400">العناوين المقترحة من وفاء:</span>
              
              <div className="flex-1 bg-black/20 rounded-2xl border border-white/5 p-5 min-h-[300px] overflow-y-auto space-y-4">
                {isLoading ? (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500">
                    <div className="h-6 w-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-xs">جاري تحليل العنوان وصياغة البدائل...</p>
                  </div>
                ) : headlinesSuggestions.length > 0 ? (
                  headlinesSuggestions.map((suggestion, idx) => (
                    <div 
                      key={idx} 
                      className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-sky-500/20 transition-all space-y-2.5 relative group"
                    >
                      <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                        {suggestion}
                      </pre>
                      <button
                        onClick={() => handleCopy(suggestion, idx)}
                        className={`absolute left-3 bottom-3 text-[10px] font-bold px-2 py-1 rounded border transition-all flex items-center gap-1 opacity-0 group-hover:opacity-100 ${
                          copiedIndex === idx ? 'bg-brandGreen/10 border-brandGreen/35 text-brandGreen' : 'bg-black/30 border-white/10 text-gray-400 hover:text-white'
                        }`}
                      >
                        {copiedIndex === idx ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        {copiedIndex === idx ? 'تم النسخ' : 'نسخ'}
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500 space-y-3">
                    <User className="h-10 w-10 text-gray-600 animate-pulse" />
                    <p className="text-xs">اضغط على زر الاقتراح للحصول على 5 صياغات إبداعية للعنوان المهني.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 2. About Tab ==================== */}
      {activeTab === 'about' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                <Award className="h-4 w-4 text-emerald-400" /> تحسين قسم نبذة عني (About Summary)
              </h3>
              <span className={`text-[10px] font-mono ${currentAbout.length > 2600 ? 'text-brandRed font-bold' : 'text-gray-500'}`}>
                {currentAbout.length} / 2600 حرف
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 block mb-2 font-bold">النبذة الحالية:</label>
                  <textarea
                    value={currentAbout}
                    onChange={(e) => setCurrentAbout(e.target.value)}
                    placeholder="اكتب نبذة مختصرة عن نفسك، أعمالك، والحلول التي تقدمها للعملاء..."
                    className="w-full glass-input p-4 rounded-xl text-xs text-white h-64 resize-none leading-relaxed"
                  />
                </div>
                
                <button
                  onClick={handleOptimizeAbout}
                  disabled={isLoading || !currentAbout.trim()}
                  className="w-full btn-accent py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4 text-emerald-300" /> تحسين وصياغة قسم "نبذة عني"
                </button>
              </div>

              {/* المقارنة والنتيجة */}
              <div className="flex flex-col space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-400">الصياغة المحسنة المقترحة:</span>
                  {optimizedAbout && (
                    <button
                      onClick={() => handleCopy(optimizedAbout, 'about')}
                      className={`text-[10px] font-bold px-3 py-1 rounded-lg border transition-all flex items-center gap-1 ${
                        copiedIndex === 'about' ? 'bg-brandGreen/10 border-brandGreen/30 text-brandGreen' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {copiedIndex === 'about' ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedIndex === 'about' ? 'تم النسخ!' : 'نسخ النبذة'}
                    </button>
                  )}
                </div>

                <div className="flex-1 min-h-[250px] bg-black/25 rounded-2xl border border-white/5 p-5 overflow-y-auto max-h-[300px]">
                  {isLoading ? (
                    <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500">
                      <div className="h-6 w-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                      <p className="text-xs">جاري إعادة صياغة النبذة وتحسين هيكليتها المهنية...</p>
                    </div>
                  ) : optimizedAbout ? (
                    <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                      {optimizedAbout}
                    </pre>
                  ) : (
                    <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500 space-y-3">
                      <Info className="h-10 w-10 text-gray-600 animate-pulse" />
                      <p className="text-xs">اضغط على زر التحسين للحصول على هيكل متميز للنبذة الشخصية.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 3. Experience Tab ==================== */}
      {activeTab === 'experience' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-400" /> صياغة الخبرات المهنية القائمة على النتائج
              </h3>
              <button
                onClick={addExperience}
                className="flex items-center gap-1 bg-white/5 border border-white/15 hover:bg-white/10 text-white font-bold text-[10px] px-3 py-1.5 rounded-xl transition-all"
              >
                <Plus className="h-3.5 w-3.5" /> إضافة خبرة جديدة
              </button>
            </div>
            
            <p className="text-xs text-gray-400 leading-relaxed">
              تجنب كتابة قائمة بالمسؤوليات اليومية الروتينية. ركز على الإنجازات باستخدام نموذج: <strong>أنجزت [س] مقاساً بـ [ص] عن طريق عمل [ع]</strong>.
            </p>

            <div className="space-y-6">
              {experiences.map((exp, index) => (
                <div key={exp.id} className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-sky-300">الخبرة المهنية #{index + 1}</span>
                    {experiences.length > 1 && (
                      <button
                        onClick={() => removeExperience(exp.id)}
                        className="text-gray-500 hover:text-brandRed transition-all p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* الإدخال */}
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">المسمى الوظيفي والشركة:</label>
                        <input
                          type="text"
                          value={exp.title}
                          onChange={(e) => handleUpdateExp(exp.id, 'title', e.target.value)}
                          placeholder="مثال: Data Analyst في شركة مستقل للحلول التقنية"
                          className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">المهام أو المسؤوليات المسودة:</label>
                        <textarea
                          value={exp.duties}
                          onChange={(e) => handleUpdateExp(exp.id, 'duties', e.target.value)}
                          placeholder="اكتب المهام التي قمت بها باختصار (مثال: بناء نموذج تنبؤ وتوزيع المهام على الفريق وتحديث البيانات)"
                          className="w-full glass-input p-3 rounded-xl text-xs text-white h-24 resize-none"
                        />
                      </div>
                      <button
                        onClick={() => handleOptimizeExperience(exp.id, exp.title, exp.duties)}
                        disabled={isLoading || !exp.title.trim() || !exp.duties.trim()}
                        className="w-full bg-amber-600 text-white font-bold py-2 rounded-xl text-xs hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> صياغة وتحويل إلى إنجازات رقمية
                      </button>
                    </div>

                    {/* النتيجة */}
                    <div className="flex flex-col justify-between p-4 rounded-xl bg-black/20 border border-white/5 min-h-[160px]">
                      <div className="space-y-2">
                        <span className="text-[10px] font-bold text-gray-500 block">الإنجازات المصاغة بالذكاء الاصطناعي:</span>
                        {optimizedExperiences[exp.id] ? (
                          <pre className="text-xs leading-relaxed text-gray-300 whitespace-pre-wrap font-tajawal text-right">
                            {optimizedExperiences[exp.id]}
                          </pre>
                        ) : (
                          <p className="text-[11px] text-gray-600 text-center py-8">اضغط "صياغة" لتحويل مسؤولياتك إلى أرقام وإنجازات جذابة.</p>
                        )}
                      </div>
                      
                      {optimizedExperiences[exp.id] && (
                        <div className="flex justify-end pt-2 border-t border-white/5 mt-3">
                          <button
                            onClick={() => handleCopy(optimizedExperiences[exp.id], exp.id)}
                            className={`text-[9px] font-bold px-2 py-1 rounded border transition-all flex items-center gap-1 ${
                              copiedIndex === exp.id ? 'bg-brandGreen/10 border-brandGreen/35 text-brandGreen' : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                            }`}
                          >
                            {copiedIndex === exp.id ? <CheckCircle className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                            {copiedIndex === exp.id ? 'تم النسخ' : 'نسخ الإنجازات'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 4. Skills Tab ==================== */}
      {activeTab === 'skills' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-purple-400" /> مهارات ملف LinkedIn
              </h3>
              
              {/* اختيار Niche */}
              <div>
                <label className="text-xs text-gray-500 block mb-2 font-bold">التخصص المستهدف:</label>
                <select
                  value={selectedNiche}
                  onChange={(e) => setSelectedNiche(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-xs text-white"
                >
                  <option value="Data Science & Analytics">علم البيانات والتحليل (Data Science & Analytics)</option>
                  <option value="Machine Learning & Deep Learning">التعلم الآلي والعميق (ML & Deep Learning)</option>
                  <option value="Data Engineering & Database Admin">هندسة البيانات وقواعد البيانات</option>
                  <option value="Business Intelligence & Dashboard Developer">ذكاء الأعمال وتصميم اللوحات (BI)</option>
                </select>
              </div>

              {/* المهارات الحالية */}
              <div className="space-y-2">
                <label className="text-xs text-gray-500 block font-bold">المهارات المضافة حالياً:</label>
                <div className="flex flex-wrap gap-2 p-3 bg-black/10 rounded-xl border border-white/5 min-h-[80px]">
                  {currentSkills.map(skill => (
                    <span 
                      key={skill} 
                      className="text-[10px] bg-sky-500/10 border border-sky-500/20 text-sky-300 px-2 py-1 rounded-lg flex items-center gap-1.5 font-mono"
                    >
                      {skill}
                      <button 
                        onClick={() => removeSkill(skill)}
                        className="text-gray-500 hover:text-brandRed text-[9px] font-bold"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  {currentSkills.length === 0 && (
                    <span className="text-xs text-gray-600 py-2">لا توجد مهارات مضافة حالياً.</span>
                  )}
                </div>
              </div>

              {/* إضافة مهارة يدوياً */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  placeholder="أضف مهارة جديدة يدوياً..."
                  className="flex-1 glass-input p-2.5 rounded-xl text-xs"
                  onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                />
                <button
                  onClick={addSkill}
                  className="px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-bold"
                >
                  إضافة
                </button>
              </div>

              <button
                onClick={handleSuggestSkills}
                disabled={isLoading}
                className="w-full btn-accent py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5"
              >
                <Sparkles className="h-4 w-4 text-purple-300" /> اقتراح مهارات إضافية مطلوبة
              </button>
            </div>

            {/* المهارات المقترحة */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-gray-400 block">مهارات مقترحة لتخصصك لم تذكرها بعد:</span>
              
              <div className="bg-black/20 rounded-2xl border border-white/5 p-5 min-h-[300px] overflow-y-auto space-y-2">
                {isLoading ? (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500">
                    <div className="h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-xs">جاري تحليل المجال والمهارات الحالية...</p>
                  </div>
                ) : suggestedSkills.length > 0 ? (
                  suggestedSkills.map((skill, idx) => (
                    <div 
                      key={idx} 
                      className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between text-xs group hover:border-purple-500/25 transition-all"
                    >
                      <span className="text-gray-300 text-[11px] leading-relaxed">{skill}</span>
                      <button
                        onClick={() => addSuggestedSkill(skill)}
                        className="px-2 py-1 rounded bg-purple-500/10 hover:bg-purple-500/25 text-purple-300 text-[10px] font-bold transition-all flex items-center gap-0.5"
                      >
                        <Plus className="h-3 w-3" /> إضافة
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500 space-y-3">
                    <BarChart3 className="h-10 w-10 text-gray-600 animate-pulse" />
                    <p className="text-xs">اضغط على زر الاقتراح لاستخراج أهم الكلمات المفتاحية والمهارات لمجالك.</p>
                  </div>
                )}
              </div>

              {/* نصيحة تأييد المهارات */}
              <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/10 text-xs text-gray-400 flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-purple-400 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span className="font-bold text-purple-300 block">نصيحة لتأكيدات المهارات (Endorsements):</span>
                  <p className="text-[11px] leading-relaxed">
                    قم بتثبيت أهم 3 مهارات في أعلى قائمة المهارات بملفك. تفاعل مع الزملاء وأصحاب المشاريع وقم بتأكيد مهاراتهم، فغالباً ما يقومون بالمثل لك.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 5. SSI Tab ==================== */}
      {activeTab === 'ssi' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="glass-panel p-6 rounded-3xl grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* مقاييس SSI والعداد */}
            <div className="lg:col-span-2 space-y-6">
              <h3 className="text-sm font-bold text-white font-cairo flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-pink-400 animate-bounce" /> مؤشر البيع الاجتماعي (Social Selling Index - SSI)
              </h3>
              
              <p className="text-xs text-gray-400 leading-relaxed">
                يقيس مؤشر SSI مدى فعاليتك في بناء هويتك المهنية والعثور على الأشخاص المناسبين والتفاعل مع الأفكار وبناء العلاقات. النسبة المستهدفة للظهور القوي هي <strong>70+ من 100</strong>.
              </p>

              <div className="space-y-4">
                {/* 1. Brand */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">1. بناء هوية مهنية محترفة (Professional Brand)</span>
                    <span className="text-pink-300 font-mono font-bold">{ssiScores.brand} / 25</span>
                  </div>
                  <input
                    type="range" min="1" max="25"
                    value={ssiScores.brand}
                    onChange={(e) => setSsiScores({ ...ssiScores, brand: Number(e.target.value) })}
                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>

                {/* 2. People */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">2. إيجاد الأشخاص المناسبين (Find the Right People)</span>
                    <span className="text-pink-300 font-mono font-bold">{ssiScores.people} / 25</span>
                  </div>
                  <input
                    type="range" min="1" max="25"
                    value={ssiScores.people}
                    onChange={(e) => setSsiScores({ ...ssiScores, people: Number(e.target.value) })}
                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>

                {/* 3. Insights */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">3. التفاعل والتجاوب مع الأفكار (Engage with Insights)</span>
                    <span className="text-pink-300 font-mono font-bold">{ssiScores.insights} / 25</span>
                  </div>
                  <input
                    type="range" min="1" max="25"
                    value={ssiScores.insights}
                    onChange={(e) => setSsiScores({ ...ssiScores, insights: Number(e.target.value) })}
                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>

                {/* 4. Relationships */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-white">4. بناء العلاقات المهنية المتينة (Build Relationships)</span>
                    <span className="text-pink-300 font-mono font-bold">{ssiScores.relationships} / 25</span>
                  </div>
                  <input
                    type="range" min="1" max="25"
                    value={ssiScores.relationships}
                    onChange={(e) => setSsiScores({ ...ssiScores, relationships: Number(e.target.value) })}
                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-pink-500"
                  />
                </div>
              </div>

              <button
                onClick={handleAnalyzeSsi}
                disabled={isLoading}
                className="w-full btn-accent py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4 text-pink-300" /> تحليل المؤشرات وتقديم خطة التطوير
              </button>
            </div>

            {/* العداد الجانبي والتحليل */}
            <div className="flex flex-col space-y-4 text-center items-center justify-center">
              <div className="p-6 rounded-3xl bg-white/5 border border-white/5 w-full space-y-3">
                <span className="text-xs text-gray-500 block">إجمالي مؤشر SSI التقريبي:</span>
                <p className={`text-5xl font-mono font-bold ${
                  totalSsi >= 70 ? 'text-brandGreen' : totalSsi >= 50 ? 'text-brandGold' : 'text-brandRed'
                }`}>
                  {totalSsi} <span className="text-sm text-gray-500 font-normal">/ 100</span>
                </p>
                <span className={`text-[10px] font-bold px-3 py-1 rounded-lg border inline-block ${
                  totalSsi >= 70 ? 'bg-brandGreen/10 text-brandGreen border-brandGreen/25' :
                  totalSsi >= 50 ? 'bg-brandGold/10 text-brandGold border-brandGold/25' :
                  'bg-brandRed/10 text-brandRed border-brandRed/25'
                }`}>
                  {totalSsi >= 70 ? 'مظهر مهني استثنائي 🚀' : totalSsi >= 50 ? 'بحاجة لتحسين التفاعل' : 'مستوى ظهور منخفض جداً ⚠️'}
                </span>
                
                <a 
                  href="https://www.linkedin.com/sales/ssi" 
                  target="_blank" 
                  rel="noreferrer"
                  className="text-[10px] text-sky-400 hover:text-sky-300 flex items-center justify-center gap-1 pt-2"
                >
                  رابط فحص SSI الحقيقي من LinkedIn <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex-1 bg-black/25 rounded-2xl border border-white/5 p-4 text-right w-full overflow-y-auto max-h-[220px]">
                {isLoading ? (
                  <div className="h-full flex flex-col justify-center items-center text-center p-6 text-gray-500">
                    <div className="h-5 w-5 border-2 border-pink-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                    <p className="text-xs">جاري دراسة البيانات وصياغة توصيات النمو...</p>
                  </div>
                ) : ssiAdvice ? (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-pink-300 flex items-center gap-1">
                      <Info className="h-3.5 w-3.5" /> نصائح وفاء المخصصة لتطوير الـ SSI:
                    </span>
                    <pre className="text-[11px] leading-relaxed text-gray-300 whitespace-pre-wrap font-tajawal text-right">
                      {ssiAdvice}
                    </pre>
                  </div>
                ) : (
                  <p className="text-xs text-gray-600 text-center py-10">اضغط على زر التحليل للحصول على نصائح مخصصة لرفع نقاط ضعفك في LinkedIn.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default LinkedInOptimizer;
