import React, { useState, useEffect } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  CheckSquare, 
  Wallet, 
  Activity, 
  Users, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Play
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

function Dashboard({ setActiveTab }) {
  const { tasks, transactions, habits, habitLogs, contacts, settings } = useLifeStore();
  const [loadingAi, setLoadingAi] = useState(false);
  const [aiTip, setAiTip] = useState('');

  // 1. حسابات المهام
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'done').length;
  const taskProgress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const urgentTasks = tasks.filter(t => t.priority === 'urgent_important' && t.status !== 'done').slice(0, 3);

  // 2. حسابات المالية
  const monthlyIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const monthlyExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const netSavings = monthlyIncome - monthlyExpense;

  // إعداد بيانات التخطيط البياني
  const chartData = [
    { name: 'الإيرادات', amount: monthlyIncome, color: '#10B981' },
    { name: 'المصاريف', amount: monthlyExpense, color: '#EF4444' }
  ];

  // 3. حسابات العادات
  const todayStr = new Date().toISOString().split('T')[0];
  const activeHabitsCount = habits.filter(h => h.is_active).length;
  const completedHabitsToday = habitLogs.filter(log => log.date === todayStr && log.completed_count > 0).length;
  const habitsProgress = activeHabitsCount > 0 ? Math.round((completedHabitsToday / activeHabitsCount) * 100) : 0;

  // 4. نصيحة وفاء التلقائية الأولى
  useEffect(() => {
    // توليد نصيحة محاكاة ذكية أولية بناء على الأرقام الحقيقية في حال لم تكن الـ API متصلة بعد،
    // لتوفير تجربة مستخدم رائعة وفورية.
    let tip = `مرحباً بك يا ${settings.userName || 'أحمد'}! أنا وفاء، مساحتك الإرشادية الذكية. `;
    if (urgentTasks.length > 0) {
      tip += `لديك مهام عاجلة وهامة معلقة اليوم مثل "${urgentTasks[0].title}". دعنا نركز عليها أولاً. `;
    } else {
      tip += `رائع! قائمة مهامك العاجلة نظيفة اليوم. حان الوقت للتخطيط للمستقبل. `;
    }
    
    if (netSavings < 0) {
      tip += `⚠️ تنبيه مالي: مصاريفك هذا الشهر تفوق إيراداتك بـ ${Math.abs(netSavings).toLocaleString()} ج.م. لنراجع قائمة الاشتراكات أو نؤجل المصاريف التسويقية غير العاجلة.`;
    } else if (netSavings > 0) {
      tip += `💰 وضعك المالي ممتاز! صافي التوفير الحالي هو ${netSavings.toLocaleString()} ج.م (ما يعادل نسبة ادخار ${Math.round((netSavings / monthlyIncome) * 100)}%).`;
    }
    setAiTip(tip);
  }, [tasks, transactions, settings.userName]);

  const handleFetchAiTip = async () => {
    setLoadingAi(true);
    try {
      if (!window.electronAPI) {
        throw new Error("بيئة سطح المكتب غير متصلة.");
      }
      
      const provider = settings.activeAiProvider || 'anthropic';
      const apiKey = provider === 'anthropic' ? settings.anthropicApiKey 
                   : provider === 'openai' ? settings.openaiApiKey 
                   : settings.googleApiKey;

      if (provider !== 'ollama' && !apiKey) {
        setAiTip(`❌ لم نتمكن من الاتصال بالذكاء الاصطناعي الفعلي. 
يرجى إضافة مفتاح الـ API الخاص بـ (${provider}) في صفحة الإعدادات لتفعيل التحليل اللحظي لـ "وفاء".`);
        setLoadingAi(false);
        return;
      }

      // إعداد برومبت خاص للتشخيص السريع للوحة التحكم
      const context = `اسم المستخدم: ${settings.userName}
إجمالي الدخل: ${monthlyIncome} ج.م، إجمالي المصاريف: ${monthlyExpense} ج.م.
المهام المعلقة العاجلة: ${urgentTasks.map(t => t.title).join(', ')}.
العادات المكتملة اليوم: ${completedHabitsToday} من أصل ${activeHabitsCount}.`;

      const prompt = `قم بعمل تحليل تشخيصي ذكي سريع ومختصر جداً (في سطرين أو ثلاثة كحد أقصى) لوضع المستخدم الحالي المذكور في السياق أدناه.
وجه المستخدم بخطوة فورية اليوم لتحسين إنتاجيته وصحته المالية. كوني متجاوبة كـ "وفاء" بنبرة داعمة ومباشرة.

السياق:
${context}`;

      const response = await window.electronAPI.sendAIRequest('quick_task', prompt, provider, apiKey, settings.activeAiModel);
      setAiTip(response);
    } catch (error) {
      console.error(error);
      setAiTip(`⚠️ فشل الاتصال بالخادم. تفاصيل: ${error.message}`);
    }
    setLoadingAi(false);
  };

  const statCards = [
    { title: 'الإنتاجية وإنجاز المهام', value: `${completedTasks}/${totalTasks}`, sub: `نسبة إنجاز ${taskProgress}%`, icon: CheckSquare, color: 'text-brandIndigo bg-brandIndigo/10 hover:border-brandIndigo/40', tab: 'tasks' },
    { title: 'التدفق المالي والصافي', value: `${netSavings.toLocaleString()} ج.م`, sub: `مصاريف: ${monthlyExpense.toLocaleString()} ج.م`, icon: Wallet, color: 'text-brandGreen bg-brandGreen/10 hover:border-brandGreen/40', tab: 'finance' },
    { title: 'الالتزام بالعادات اليوم', value: `${completedHabitsToday}/${activeHabitsCount}`, sub: `إتمام بنسبة ${habitsProgress}%`, icon: Activity, color: 'text-brandRed bg-brandRed/10 hover:border-brandRed/40', tab: 'habits' },
    { title: 'جهات الاتصال الفعالة', value: `${contacts.length}`, sub: `متابعات نشطة`, icon: Users, color: 'text-brandPurple bg-brandPurple/10 hover:border-brandPurple/40', tab: 'crm' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* الترحيب الأنيق ومؤشر وفاء الذكي */}
      <div className="flex flex-col md:flex-row gap-6 items-stretch justify-between">
        <div className="flex-1 glass-panel p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 left-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl"></div>
          
          <div className="flex items-center gap-3 text-accent mb-4">
            <Sparkles className="h-5 w-5 animate-pulse" />
            <h3 className="text-sm font-bold font-cairo tracking-wide">توصية وفاء اليومية لكِ</h3>
          </div>

          <p className="text-sm text-gray-200 leading-relaxed mb-6 font-tajawal">
            {aiTip || 'جاري تحليل بياناتك الحالية...'}
          </p>

          <div className="flex justify-between items-center">
            <button 
              onClick={handleFetchAiTip}
              disabled={loadingAi}
              className="text-xs font-bold bg-white/5 border border-white/10 hover:border-accent hover:text-accent p-2.5 rounded-xl flex items-center gap-2 transition-all disabled:opacity-50"
            >
              {loadingAi ? 'جاري التحليل...' : 'تحديث التحليل الذكي 🔄'}
            </button>
            
            <button 
              onClick={() => setActiveTab('ai-chat')}
              className="text-xs font-bold text-accent hover:underline flex items-center gap-1"
            >
              استشيري وفاء بالتفصيل <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* بطاقات الإحصاءات الأربعة السريعة */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div 
              key={i}
              onClick={() => setActiveTab(card.tab)}
              className={`glass-card p-6 rounded-2xl cursor-pointer flex items-center justify-between border border-white/5 ${card.color}`}
            >
              <div className="space-y-1">
                <span className="text-xs text-gray-400 font-semibold">{card.title}</span>
                <p className="text-xl font-bold text-white font-mono">{card.value}</p>
                <p className="text-[11px] text-gray-400 font-tajawal">{card.sub}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/5">
                <Icon className="h-6 w-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* لوحات التحليل الأعمق والمهام العاجلة */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* المهام العاجلة */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-bold font-cairo text-white">التركيز الأبرز اليوم</h3>
              <p className="text-xs text-gray-400">المهام ذات الأولوية القصوى (عاجل وهام) التي يجب الانتهاء منها.</p>
            </div>
            <button 
              onClick={() => setActiveTab('tasks')}
              className="text-xs text-brandIndigo font-bold hover:underline flex items-center gap-1"
            >
              إدارة المهام <ArrowRight className="h-3 w-3" />
            </button>
          </div>

          <div className="space-y-3">
            {urgentTasks.length > 0 ? (
              urgentTasks.map(task => (
                <div key={task.id} className="glass-card p-4 rounded-xl flex items-center justify-between hover:border-brandIndigo/30">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-brandRed animate-ping"></span>
                    <div>
                      <p className="text-sm font-semibold text-white">{task.title}</p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-md font-mono">{task.due_date || 'بدون تاريخ استحقاق'}</span>
                        {task.tags.map((t, idx) => (
                          <span key={idx} className="text-[9px] text-brandIndigo bg-brandIndigo/5 px-1.5 py-0.5 rounded-md">{t}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab('tasks')}
                    className="p-2 rounded-lg bg-brandIndigo/10 text-brandIndigo hover:bg-brandIndigo/20"
                  >
                    <Play className="h-3 w-3" />
                  </button>
                </div>
              ))
            ) : (
              <div className="py-8 text-center glass-card rounded-xl">
                <p className="text-sm text-gray-400">لا توجد مهام عاجلة وهامة معلقة. أحسنت!</p>
              </div>
            )}
          </div>
        </div>

        {/* المخطط المالي البسيط */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold font-cairo text-white">الملخص المالي السريع</h3>
            <p className="text-xs text-gray-400">مقارنة الإيرادات والمصاريف الكلية لهذا الشهر.</p>
          </div>

          <div className="h-44 w-full my-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-surface border border-white/10 p-3 rounded-lg text-xs shadow-xl">
                          <p className="font-bold text-white">{payload[0].name}</p>
                          <p className="text-accent mt-1">{payload[0].value.toLocaleString()} ج.م</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-between items-center border-t border-white/5 pt-4">
            <div className="text-right">
              <span className="text-[10px] text-gray-400 block">صافي التوفير</span>
              <p className={`text-base font-bold font-mono ${netSavings >= 0 ? 'text-brandGreen' : 'text-brandRed'}`}>
                {netSavings >= 0 ? '+' : ''}{netSavings.toLocaleString()} ج.م
              </p>
            </div>
            <button 
              onClick={() => setActiveTab('finance')}
              className="text-xs font-bold bg-white/5 hover:bg-white/10 p-2 rounded-lg"
            >
              التفاصيل 💰
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
