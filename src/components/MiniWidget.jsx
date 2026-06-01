import React, { useState, useEffect } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  CheckSquare, 
  Wallet, 
  Activity, 
  Sparkles, 
  X, 
  Plus, 
  DollarSign 
} from 'lucide-react';

function MiniWidget() {
  const store = useLifeStore();
  const { tasks, transactions, habits, habitLogs, settings, addTask, addTransaction, toggleHabitComplete } = store;
  
  const [activeSection, setActiveSection] = useState(0);

  // حقول الإدخال السريع
  const [quickTaskText, setQuickTaskText] = useState('');
  const [quickExpenseAmount, setQuickExpenseAmount] = useState('');

  // إحصائيات سريعة لليوم
  const todayStr = new Date().toISOString().split('T')[0];
  const pendingTasks = tasks.filter(t => t.status !== 'done');
  const completedTasks = tasks.filter(t => t.status === 'done');
  
  const monthlyIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + Number(t.amount), 0);
  const monthlyExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + Number(t.amount), 0);
  const netSavings = monthlyIncome - monthlyExpense;

  const activeHabits = habits.filter(h => h.is_active);
  const completedHabitsToday = habitLogs.filter(log => log.date === todayStr && log.completed_count > 0);

  // دوران التبويبات تلقائياً كل 10 ثوانٍ لتوفير عرض ديناميكي
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSection(prev => (prev + 1) % 4);
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  const handleAddQuickTask = (e) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;
    addTask({
      title: quickTaskText,
      priority: 'important',
      estimated_minutes: 30,
      due_date: todayStr,
      tags: ['سريع'],
      status: 'todo'
    });
    setQuickTaskText('');
    alert('✓ تمت إضافة المهمة!');
  };

  const handleAddQuickExpense = (e) => {
    e.preventDefault();
    if (!quickExpenseAmount || isNaN(quickExpenseAmount)) return;
    addTransaction({
      amount: Number(quickExpenseAmount),
      type: 'expense',
      category: 'المعيشة',
      description: 'مصروف سريع من الويدجت',
      date: todayStr,
      tags: ['ويدجت'],
      currency: 'EGP'
    });
    setQuickExpenseAmount('');
    alert('✓ تم تسجيل المصروف!');
  };

  const handleCloseWidget = () => {
    if (window.electronAPI) {
      window.electronAPI.closeWidget();
    }
  };

  return (
    <div className="w-[320px] h-[485px] bg-[#0F1117]/95 border border-white/10 rounded-2xl p-4 flex flex-col justify-between select-none relative overflow-hidden font-tajawal text-xs text-textMain">
      
      {/* رأس الويدجت */}
      <div className="flex justify-between items-center border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4.5 w-4.5 text-accent animate-pulse" />
          <span className="font-bold font-cairo text-sm text-white">LifeOS Mini</span>
        </div>
        <button 
          onClick={handleCloseWidget}
          className="p-1 rounded-lg hover:bg-white/5 text-gray-500 hover:text-brandRed transition-all"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* قسم الإحصاء الدوار */}
      <div className="flex-1 my-3 flex flex-col justify-center">
        {activeSection === 0 && (
          <div className="space-y-2 animate-fadeIn">
            <span className="text-[10px] text-brandIndigo font-bold flex items-center gap-1.5"><CheckSquare className="h-3.5 w-3.5" /> الإنتاجية اليوم</span>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <p className="font-bold text-white text-sm">{pendingTasks.length} مهام معلقة</p>
              <p className="text-gray-400 text-[10px] mt-1">أنجزت {completedTasks.length} مهام اليوم بنجاح.</p>
            </div>
          </div>
        )}

        {activeSection === 1 && (
          <div className="space-y-2 animate-fadeIn">
            <span className="text-[10px] text-brandGreen font-bold flex items-center gap-1.5"><Wallet className="h-3.5 w-3.5" /> الصحة المالية</span>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 font-mono">
              <p className={`font-bold text-sm ${netSavings >= 0 ? 'text-brandGreen' : 'text-brandRed'}`}>
                {netSavings >= 0 ? '+' : ''}{netSavings.toLocaleString()} ج.م
              </p>
              <p className="text-gray-400 text-[10px] mt-1 font-tajawal">صافي التوفير والمدخرات الحالي.</p>
            </div>
          </div>
        )}

        {activeSection === 2 && (
          <div className="space-y-2 animate-fadeIn">
            <span className="text-[10px] text-brandRed font-bold flex items-center gap-1.5"><Activity className="h-3.5 w-3.5" /> العادات والامتناع</span>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
              <p className="font-bold text-white text-sm">{completedHabitsToday.length} عادات مكتملة</p>
              <p className="text-gray-400 text-[10px] mt-1">تتبع التزامك اليومي من أصل {activeHabits.length} عادات نشطة.</p>
            </div>
          </div>
        )}

        {activeSection === 3 && (
          <div className="space-y-2 animate-fadeIn">
            <span className="text-[10px] text-accent font-bold flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> وفاء تقول</span>
            <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 italic leading-relaxed text-gray-300">
              "ركز على المهمة العاجلة، وحافظ على تدفقك المالي بذكاء!"
            </div>
          </div>
        )}

        {/* نقاط التنقل الدائري السفلي */}
        <div className="flex justify-center gap-1.5 mt-3">
          {[0, 1, 2, 3].map(idx => (
            <span 
              key={idx} 
              onClick={() => setActiveSection(idx)}
              className={`h-1.5 w-1.5 rounded-full cursor-pointer transition-all ${
                activeSection === idx ? 'w-3.5 bg-accent' : 'bg-gray-600'
              }`}
            ></span>
          ))}
        </div>
      </div>

      {/* قسم المدخلات السريعة (Quick Actions Form) */}
      <div className="space-y-3 border-t border-white/5 pt-3">
        {/* إضافة مهمة سريعة */}
        <form onSubmit={handleAddQuickTask} className="flex gap-2">
          <input 
            type="text" 
            required
            value={quickTaskText}
            onChange={(e) => setQuickTaskText(e.target.value)}
            className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 text-[10px] text-white focus:outline-none"
            placeholder="مهمة سريعة لليوم..."
          />
          <button type="submit" className="p-2 rounded-lg bg-brandIndigo text-white font-bold"><Plus className="h-3.5 w-3.5" /></button>
        </form>

        {/* إضافة مصروف سريع */}
        <form onSubmit={handleAddQuickExpense} className="flex gap-2">
          <input 
            type="number" 
            required
            value={quickExpenseAmount}
            onChange={(e) => setQuickExpenseAmount(e.target.value)}
            className="flex-1 bg-black/40 border border-white/10 rounded-lg p-2 text-[10px] font-mono text-white focus:outline-none"
            placeholder="تسجيل مصروف سريع..."
          />
          <button type="submit" className="p-2 rounded-lg bg-brandGreen text-white font-bold"><DollarSign className="h-3.5 w-3.5" /></button>
        </form>
      </div>

    </div>
  );
}

export default MiniWidget;
