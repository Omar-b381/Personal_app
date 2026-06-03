import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import { 
  GraduationCap, 
  Code, 
  Brain, 
  BarChart3, 
  Database, 
  Users, 
  Briefcase, 
  Play, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ArrowLeft, 
  SkipForward,
  Trophy,
  Target,
  Sparkles,
  ChevronLeft
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

// بنك الأسئلة المحلي (5 أسئلة لكل فئة - مستوى متوسط)
const QUESTIONS = {
  'python-data': [
    { q: 'ما الفرق بين List Comprehension و Generator Expression في Python؟ ومتى تستخدم كلاً منهما؟', difficulty: 'متوسط' },
    { q: 'اشرح الفرق بين merge و join و concat في مكتبة Pandas مع أمثلة عملية.', difficulty: 'متوسط' },
    { q: 'كيف تتعامل مع القيم المفقودة (Missing Values) في DataFrame؟ اذكر 3 استراتيجيات مختلفة.', difficulty: 'متوسط' },
    { q: 'ما هو الفرق بين Deep Copy و Shallow Copy في Python؟ وما علاقتهما بالـ Mutable Objects؟', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم الـ Decorators في Python وكيف يمكن استخدامها في مشاريع علم البيانات.', difficulty: 'متوسط' }
  ],
  'machine-learning': [
    { q: 'ما الفرق بين Overfitting و Underfitting؟ وكيف تكتشف وتعالج كلاً منهما؟', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم Cross-Validation ولماذا نستخدمه بدلاً من تقسيم البيانات البسيط (Train/Test Split)؟', difficulty: 'متوسط' },
    { q: 'ما الفرق بين Random Forest و Gradient Boosting؟ ومتى تفضل استخدام كل منهما؟', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم Feature Importance وكيف تحدد أهم المتغيرات في نموذج التعلم الآلي.', difficulty: 'متوسط' },
    { q: 'ما هو الفرق بين Classification و Regression؟ أعطِ مثالاً عملياً لكل منهما.', difficulty: 'متوسط' }
  ],
  'statistics': [
    { q: 'ما الفرق بين الارتباط (Correlation) والسببية (Causation)؟ أعطِ مثالاً يوضح ذلك.', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم p-value وكيف تستخدمه لاتخاذ قرار بشأن الفرضيات الإحصائية.', difficulty: 'متوسط' },
    { q: 'ما الفرق بين التوزيع الطبيعي (Normal Distribution) والتوزيع المنحرف (Skewed Distribution)؟', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم A/B Testing وكيف تصمم تجربة لاختبار تأثير ميزة جديدة في موقع إلكتروني.', difficulty: 'متوسط' },
    { q: 'ما هو الفرق بين Mean و Median و Mode؟ ومتى يكون كل منها الأنسب لوصف البيانات؟', difficulty: 'متوسط' }
  ],
  'sql': [
    { q: 'ما الفرق بين INNER JOIN و LEFT JOIN و FULL OUTER JOIN؟ اكتب مثالاً لكل منها.', difficulty: 'متوسط' },
    { q: 'اشرح مفهوم Window Functions في SQL وأعطِ مثالاً باستخدام ROW_NUMBER و RANK.', difficulty: 'متوسط' },
    { q: 'كيف تحسن أداء استعلام SQL بطيء؟ اذكر 4 تقنيات مختلفة للتحسين.', difficulty: 'متوسط' },
    { q: 'ما الفرق بين WHERE و HAVING في SQL؟ ومتى تستخدم كلاً منهما؟', difficulty: 'متوسط' },
    { q: 'اكتب استعلام SQL لإيجاد ثاني أعلى راتب في جدول الموظفين بطريقتين مختلفتين.', difficulty: 'متوسط' }
  ],
  'behavioral': [
    { q: 'أخبرني عن مشروع تحليل بيانات واجهت فيه تحدياً كبيراً. كيف تعاملت معه؟ (استخدم نموذج STAR)', difficulty: 'متوسط' },
    { q: 'كيف تتعامل مع عميل أو زميل يريد استنتاجات معينة من البيانات لا تدعمها الأرقام الفعلية؟', difficulty: 'متوسط' },
    { q: 'صف موقفاً احتجت فيه لتعلم تقنية جديدة بسرعة لإنجاز مشروع. كيف نظمت وقتك؟', difficulty: 'متوسط' },
    { q: 'كيف تشرح نتائج نموذج تعلم آلي معقد لشخص غير تقني؟ أعطِ مثالاً عملياً.', difficulty: 'متوسط' },
    { q: 'أخبرني عن خطأ ارتكبته في تحليل بيانات وكيف اكتشفته وعالجته.', difficulty: 'متوسط' }
  ],
  'case-studies': [
    { q: 'شركة تجارة إلكترونية لاحظت انخفاض المبيعات بنسبة 20% في الربع الأخير. كيف ستحلل المشكلة وتقترح حلولاً؟', difficulty: 'متوسط' },
    { q: 'مطعم يريد تحسين عملياته. ما البيانات التي ستجمعها وكيف ستستخدم التحليل لتقديم توصيات؟', difficulty: 'متوسط' },
    { q: 'شركة اتصالات تريد تقليل معدل فقدان العملاء (Churn Rate). صمم خطة تحليلية كاملة.', difficulty: 'متوسط' },
    { q: 'منصة تعليمية تريد التنبؤ بالطلاب المعرضين لخطر الرسوب. ما النموذج الذي ستبنيه وما البيانات المطلوبة؟', difficulty: 'متوسط' },
    { q: 'تطبيق توصيل يريد تحسين وقت التوصيل. كيف ستستخدم البيانات لتحقيق ذلك؟', difficulty: 'متوسط' }
  ]
};

const CATEGORIES = [
  { id: 'python-data', name: 'Python & Data', icon: Code, color: 'brandIndigo', questionsCount: 5 },
  { id: 'machine-learning', name: 'Machine Learning', icon: Brain, color: 'brandPurple', questionsCount: 5 },
  { id: 'statistics', name: 'الإحصاء', icon: BarChart3, color: 'brandSky', questionsCount: 5 },
  { id: 'sql', name: 'SQL', icon: Database, color: 'brandGreen', questionsCount: 5 },
  { id: 'behavioral', name: 'Behavioral STAR', icon: Users, color: 'brandGold', questionsCount: 5 },
  { id: 'case-studies', name: 'Case Studies', icon: Briefcase, color: 'brandPink', questionsCount: 5 }
];

const COLOR_MAP = {
  brandIndigo: { bg: 'bg-brandIndigo/10', border: 'border-brandIndigo/25', text: 'text-brandIndigo', hover: 'hover:border-brandIndigo/50', shadow: 'shadow-brandIndigo/10' },
  brandPurple: { bg: 'bg-brandPurple/10', border: 'border-brandPurple/25', text: 'text-brandPurple', hover: 'hover:border-brandPurple/50', shadow: 'shadow-brandPurple/10' },
  brandSky: { bg: 'bg-brandSky/10', border: 'border-brandSky/25', text: 'text-brandSky', hover: 'hover:border-brandSky/50', shadow: 'shadow-brandSky/10' },
  brandGreen: { bg: 'bg-brandGreen/10', border: 'border-brandGreen/25', text: 'text-brandGreen', hover: 'hover:border-brandGreen/50', shadow: 'shadow-brandGreen/10' },
  brandGold: { bg: 'bg-brandGold/10', border: 'border-brandGold/25', text: 'text-brandGold', hover: 'hover:border-brandGold/50', shadow: 'shadow-brandGold/10' },
  brandPink: { bg: 'bg-brandPink/10', border: 'border-brandPink/25', text: 'text-brandPink', hover: 'hover:border-brandPink/50', shadow: 'shadow-brandPink/10' }
};

function InterviewCoach() {
  const store = useLifeStore();
  const interviewSessions = store.interviewSessions || [];

  const [activeTab, setActiveTab] = useState('categories');
  
  // حالة الجلسة
  const [sessionCategory, setSessionCategory] = useState(null);
  const [sessionDifficulty, setSessionDifficulty] = useState('متوسط');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [userAnswer, setUserAnswer] = useState('');
  const [aiFeedback, setAiFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [questionTimer, setQuestionTimer] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [sessionAnswers, setSessionAnswers] = useState([]); // {question, answer, feedback, score}
  const [showSummary, setShowSummary] = useState(false);
  const [categoryDifficulties, setCategoryDifficulties] = useState({});

  const timerRef = useRef(null);

  // مؤقت السؤال
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setQuestionTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  const formatTime = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // بدء جلسة
  const startSession = (categoryId) => {
    const questions = QUESTIONS[categoryId] || [];
    setSessionCategory(categoryId);
    setSessionQuestions(questions);
    setCurrentQuestionIndex(0);
    setUserAnswer('');
    setAiFeedback('');
    setSessionAnswers([]);
    setQuestionTimer(0);
    setTimerActive(true);
    setShowSummary(false);
    setActiveTab('session');
  };

  // تقييم الإجابة
  const evaluateAnswer = async () => {
    if (!userAnswer.trim()) return;
    setLoadingFeedback(true);
    setAiFeedback('');
    
    const question = sessionQuestions[currentQuestionIndex]?.q;
    const categoryName = CATEGORIES.find(c => c.id === sessionCategory)?.name || sessionCategory;
    
    try {
      const feedback = await askWafaa(
        `/مقابلة-تقييم\nالسؤال: ${question}\nإجابة المستخدم: ${userAnswer}\nالفئة: ${categoryName}`,
        store
      );
      setAiFeedback(feedback);
      
      // حفظ الإجابة
      setSessionAnswers(prev => [...prev, {
        question,
        answer: userAnswer,
        feedback,
        timeSpent: questionTimer
      }]);
    } catch (err) {
      console.error(err);
      setAiFeedback(`⚠️ تعذر تقييم الإجابة: ${err.message}\n\nنصيحة عامة: تأكد من شمولية إجابتك وتقديم أمثلة عملية لتعزيز جوابك.`);
      setSessionAnswers(prev => [...prev, {
        question,
        answer: userAnswer,
        feedback: 'تقييم يدوي مطلوب',
        timeSpent: questionTimer
      }]);
    }
    setLoadingFeedback(false);
  };

  // السؤال التالي
  const nextQuestion = () => {
    if (currentQuestionIndex < sessionQuestions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setUserAnswer('');
      setAiFeedback('');
      setQuestionTimer(0);
    }
  };

  // إنهاء الجلسة
  const endSession = () => {
    setTimerActive(false);
    const answeredCount = sessionAnswers.length;
    const totalQuestions = sessionQuestions.length;
    const score = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

    const categoryName = CATEGORIES.find(c => c.id === sessionCategory)?.name || sessionCategory;

    // حفظ في الـ store
    if (store.addInterviewSession) {
      store.addInterviewSession({
        category: categoryName,
        difficulty: sessionDifficulty,
        questionsCount: totalQuestions,
        correctCount: answeredCount,
        score,
        weakAreas: [],
        details: sessionAnswers,
        created_at: new Date().toISOString()
      });
    }

    setShowSummary(true);
  };

  // بيانات الرسم البياني للتاريخ
  const historyChartData = useMemo(() => {
    return interviewSessions.slice(-10).map((session, idx) => ({
      name: `#${idx + 1}`,
      score: session.score || 0,
      category: session.category
    }));
  }, [interviewSessions]);

  const tabs = [
    { id: 'categories', label: 'الفئات' },
    { id: 'session', label: 'الجلسة' },
    { id: 'history', label: 'السجل' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <GraduationCap className="h-6.5 w-6.5 text-accent animate-pulse" /> مدرب المقابلات التقنية
          </h2>
          <p className="text-sm text-gray-400">تدرب على أسئلة مقابلات علم البيانات مع تقييم ذكي فوري من وفاء.</p>
        </div>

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

      {/* ==================== تبويب: الفئات ==================== */}
      {activeTab === 'categories' && (
        <div className="space-y-6 animate-fadeIn">
          <p className="text-xs text-gray-500">اختر فئة الأسئلة وابدأ جلسة تدريبية. كل جلسة تتضمن 5 أسئلة مع تقييم فوري بالذكاء الاصطناعي.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {CATEGORIES.map(cat => {
              const Icon = cat.icon;
              const colors = COLOR_MAP[cat.color];
              return (
                <div
                  key={cat.id}
                  className={`glass-card p-6 rounded-2xl border ${colors.border} ${colors.hover} transition-all space-y-4 group`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-3 rounded-xl ${colors.bg}`}>
                      <Icon className={`h-6 w-6 ${colors.text}`} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white font-cairo">{cat.name}</h3>
                      <span className="text-[10px] text-gray-500 font-mono">{cat.questionsCount} أسئلة</span>
                    </div>
                  </div>

                  {/* اختيار المستوى */}
                  <div>
                    <label className="text-[10px] text-gray-500 block mb-1.5">المستوى:</label>
                    <select
                      value={categoryDifficulties[cat.id] || 'متوسط'}
                      onChange={(e) => setCategoryDifficulties(prev => ({ ...prev, [cat.id]: e.target.value }))}
                      className="w-full glass-input p-2 rounded-lg text-[11px] text-white"
                    >
                      <option value="مبتدئ">مبتدئ</option>
                      <option value="متوسط">متوسط</option>
                      <option value="متقدم">متقدم</option>
                    </select>
                  </div>

                  <button
                    onClick={() => {
                      setSessionDifficulty(categoryDifficulties[cat.id] || 'متوسط');
                      startSession(cat.id);
                    }}
                    className={`w-full py-2.5 rounded-xl text-xs font-bold text-white ${colors.bg} border ${colors.border} ${colors.hover} transition-all flex items-center justify-center gap-2 group-hover:shadow-lg ${colors.shadow}`}
                  >
                    <Play className="h-3.5 w-3.5" /> ابدأ الجلسة
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== تبويب: الجلسة ==================== */}
      {activeTab === 'session' && (
        <div className="space-y-6 animate-fadeIn">
          {!sessionCategory ? (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <GraduationCap className="h-12 w-12 text-gray-600 mx-auto" />
              <p className="text-sm text-gray-500 font-bold">لم يتم بدء أي جلسة بعد.</p>
              <button
                onClick={() => setActiveTab('categories')}
                className="btn-accent px-6 py-2.5 rounded-xl text-xs font-bold text-white"
              >
                اختر فئة للبدء
              </button>
            </div>
          ) : showSummary ? (
            /* ملخص الجلسة */
            <div className="max-w-2xl mx-auto glass-panel p-8 rounded-3xl space-y-6 text-center">
              <Trophy className="h-14 w-14 text-brandGold mx-auto animate-bounce" />
              <h3 className="text-xl font-bold font-cairo text-white">تم إنهاء الجلسة! 🎉</h3>
              
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-gray-400 block">الأسئلة</span>
                  <p className="text-xl font-bold font-mono text-white">{sessionQuestions.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-gray-400 block">تمت الإجابة</span>
                  <p className="text-xl font-bold font-mono text-brandGreen">{sessionAnswers.length}</p>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-gray-400 block">النتيجة</span>
                  <p className="text-xl font-bold font-mono text-accent">
                    {sessionQuestions.length > 0 ? Math.round((sessionAnswers.length / sessionQuestions.length) * 100) : 0}%
                  </p>
                </div>
              </div>

              {sessionAnswers.length > 0 && (
                <div className="space-y-3 text-right max-h-[300px] overflow-y-auto">
                  {sessionAnswers.map((ans, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-black/20 border border-white/5 text-xs space-y-2">
                      <p className="font-bold text-white">س{idx + 1}: {ans.question}</p>
                      <p className="text-gray-400 text-[11px]">وقت الإجابة: {formatTime(ans.timeSpent)}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => {
                    setShowSummary(false);
                    setSessionCategory(null);
                    setActiveTab('categories');
                  }}
                  className="btn-primary px-6 py-2.5 rounded-xl text-xs font-bold text-white"
                >
                  جلسة جديدة
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold text-gray-400 bg-white/5 border border-white/10 hover:text-white"
                >
                  عرض السجل
                </button>
              </div>
            </div>
          ) : (
            /* الجلسة النشطة */
            <div className="space-y-6">
              {/* شريط التقدم والمؤقت */}
              <div className="glass-panel p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-white">
                    السؤال {currentQuestionIndex + 1} من {sessionQuestions.length}
                  </span>
                  <div className="w-48 h-2 bg-white/10 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-l from-accent to-primary rounded-full transition-all duration-500"
                      style={{ width: `${((currentQuestionIndex + 1) / sessionQuestions.length) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs font-mono text-gray-400">
                    <Clock className="h-4 w-4 text-accent" />
                    <span className="text-white font-bold">{formatTime(questionTimer)}</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                    sessionDifficulty === 'مبتدئ' ? 'bg-brandGreen/10 text-brandGreen border-brandGreen/25' :
                    sessionDifficulty === 'متقدم' ? 'bg-brandRed/10 text-brandRed border-brandRed/25' :
                    'bg-brandGold/10 text-brandGold border-brandGold/25'
                  }`}>
                    {sessionDifficulty}
                  </span>
                </div>
              </div>

              {/* بطاقة السؤال */}
              <div className="glass-panel p-6 rounded-3xl space-y-5">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10">
                  <p className="text-sm text-white leading-relaxed font-medium">
                    {sessionQuestions[currentQuestionIndex]?.q}
                  </p>
                </div>

                {/* منطقة الإجابة */}
                <div>
                  <label className="text-xs font-bold text-gray-400 block mb-2">إجابتك:</label>
                  <textarea
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    placeholder="اكتب إجابتك هنا بالتفصيل..."
                    className="w-full glass-input p-4 rounded-xl text-xs text-white h-36 resize-none leading-relaxed"
                    disabled={loadingFeedback}
                  />
                </div>

                {/* أزرار التحكم */}
                <div className="flex gap-3 flex-wrap">
                  <button
                    onClick={evaluateAnswer}
                    disabled={!userAnswer.trim() || loadingFeedback}
                    className="btn-accent px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {loadingFeedback ? (
                      <>
                        <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        جاري التقييم...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" /> تقييم إجابتي
                      </>
                    )}
                  </button>

                  {aiFeedback && currentQuestionIndex < sessionQuestions.length - 1 && (
                    <button
                      onClick={nextQuestion}
                      className="btn-primary px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
                    >
                      <SkipForward className="h-3.5 w-3.5" /> السؤال التالي
                    </button>
                  )}

                  <button
                    onClick={endSession}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-400 bg-white/5 border border-white/10 hover:text-brandRed hover:border-brandRed/30 transition-all flex items-center gap-1.5"
                  >
                    <XCircle className="h-3.5 w-3.5" /> إنهاء الجلسة
                  </button>
                </div>
              </div>

              {/* نتيجة التقييم */}
              {aiFeedback && (
                <div className="glass-panel p-6 rounded-3xl space-y-3 border border-accent/20 animate-fadeIn">
                  <h4 className="text-sm font-bold font-cairo text-accent flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> تقييم وفاء
                  </h4>
                  <pre className="text-xs leading-relaxed text-gray-200 whitespace-pre-wrap font-tajawal text-right">
                    {aiFeedback}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== تبويب: السجل ==================== */}
      {activeTab === 'history' && (
        <div className="space-y-6 animate-fadeIn">
          {interviewSessions.length > 0 ? (
            <>
              {/* الرسم البياني */}
              {historyChartData.length > 1 && (
                <div className="glass-panel p-6 rounded-3xl space-y-4">
                  <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-accent" /> تطور الأداء عبر الجلسات
                  </h3>
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={historyChartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                        <XAxis dataKey="name" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                        <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} domain={[0, 100]} />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-surface border border-white/10 p-3 rounded-lg text-xs shadow-xl">
                                  <p className="font-bold text-white">{payload[0].payload.category}</p>
                                  <p className="text-accent mt-1 font-mono">{payload[0].value}%</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                          {historyChartData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={entry.score >= 80 ? '#10B981' : entry.score >= 50 ? '#F59E0B' : '#EF4444'}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* قائمة الجلسات */}
              <div className="glass-panel p-6 rounded-3xl space-y-4">
                <h3 className="text-base font-bold font-cairo text-white">سجل الجلسات السابقة</h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {[...interviewSessions].reverse().map((session, idx) => (
                    <div key={session.id || idx} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{session.category}</span>
                          <span className="text-[9px] bg-white/5 text-gray-400 px-2 py-0.5 rounded-md font-mono">
                            {new Date(session.created_at).toLocaleDateString('ar-EG')}
                          </span>
                        </div>
                        <p className="text-gray-500">{session.questionsCount} أسئلة • مستوى {session.difficulty}</p>
                      </div>
                      <div className="text-left">
                        <span className={`text-lg font-bold font-mono ${
                          session.score >= 80 ? 'text-brandGreen' : session.score >= 50 ? 'text-brandGold' : 'text-brandRed'
                        }`}>
                          {session.score}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ملخص نقاط الضعف */}
              <div className="glass-panel p-6 rounded-3xl">
                <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2 mb-4">
                  <Target className="h-5 w-5 text-brandRed" /> مجالات التحسين
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {CATEGORIES.map(cat => {
                    const catSessions = interviewSessions.filter(s => s.category === cat.name);
                    const avgScore = catSessions.length > 0 
                      ? Math.round(catSessions.reduce((a, s) => a + (s.score || 0), 0) / catSessions.length)
                      : null;
                    const colors = COLOR_MAP[cat.color];
                    return (
                      <div key={cat.id} className={`p-3 rounded-xl border ${colors.border} ${colors.bg} text-center`}>
                        <span className="text-[10px] text-gray-400 block">{cat.name}</span>
                        <p className={`text-lg font-bold font-mono ${avgScore !== null ? colors.text : 'text-gray-600'}`}>
                          {avgScore !== null ? `${avgScore}%` : '—'}
                        </p>
                        <span className="text-[9px] text-gray-500">{catSessions.length} جلسات</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <div className="glass-panel p-12 rounded-3xl text-center space-y-4">
              <Trophy className="h-12 w-12 text-gray-600 mx-auto" />
              <p className="text-sm text-gray-500 font-bold">لم تكمل أي جلسة تدريبية بعد.</p>
              <p className="text-xs text-gray-600">ابدأ أول جلسة تدريبية من تبويب "الفئات" لتظهر نتائجك هنا.</p>
              <button
                onClick={() => setActiveTab('categories')}
                className="btn-accent px-6 py-2.5 rounded-xl text-xs font-bold text-white"
              >
                ابدأ التدريب
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default InterviewCoach;
