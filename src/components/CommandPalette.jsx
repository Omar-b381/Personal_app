import React, { useState, useEffect, useRef } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Search, 
  CheckSquare, 
  Wallet, 
  Activity, 
  Sparkles, 
  Plus, 
  X, 
  Command,
  ArrowRight,
  TrendingDown
} from 'lucide-react';

function CommandPalette({ isOpen, onClose, setActiveTab }) {
  const store = useLifeStore();
  const { tasks, addTask, addTransaction, habits } = store;
  
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [mode, setMode] = useState('main'); // 'main' | 'task' | 'expense' | 'search'
  
  // حقول الإدخال السريع
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState('important');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');
  
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // إبقاء التركيز على مربع الإدخال عند الفتح
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery('');
      setMode('main');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // إغلاق النافذة عند الضغط على Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // قائمة العناصر الأساسية
  const mainCommands = [
    { id: 'add_task', title: 'إضافة مهمة جديدة...', subtitle: 'إضافة مهمة إلى مصفوفة أيزنهاور', icon: CheckSquare, color: '#6366F1', action: () => setMode('task') },
    { id: 'add_expense', title: 'تسجيل مصروف سريع...', subtitle: 'إضافة معاملة مالية جديدة للميزانية', icon: Wallet, color: '#10B981', action: () => setMode('expense') },
    { id: 'nav_dashboard', title: 'الانتقال إلى لوحة التحكم', subtitle: 'عرض ملخص الحياة والإنتاجية اليومية', icon: Activity, color: '#3B82F6', action: () => { setActiveTab('dashboard'); onClose(); } },
    { id: 'nav_tasks', title: 'الانتقال إلى المهام والتركيز', subtitle: 'إدارة المهام ومؤقت البومودورو', icon: CheckSquare, color: '#6366F1', action: () => { setActiveTab('tasks'); onClose(); } },
    { id: 'nav_calendar', title: 'الانتقال إلى التقويم التفاعلي', subtitle: 'عرض المهام وجدول الأعمال شهرياً وأسبوعياً', icon: Command, color: '#EC4899', action: () => { setActiveTab('calendar-hub'); onClose(); } },
    { id: 'nav_finance', title: 'الانتقال إلى الشؤون المالية', subtitle: 'متابعة الدخل والمدخرات والميزانيات', icon: Wallet, color: '#10B981', action: () => { setActiveTab('finance'); onClose(); } },
    { id: 'nav_habits', title: 'الانتقال إلى العادات والنمو', subtitle: 'مراقبة التزامك اليومي بالأهداف', icon: Activity, color: '#EF4444', action: () => { setActiveTab('habits'); onClose(); } },
    { id: 'nav_ai', title: 'تحدث مع وفاء المساعدة الذكية', subtitle: 'سؤال وفاء بالذكاء الاصطناعي', icon: Sparkles, color: '#EC4899', action: () => { setActiveTab('ai-chat'); onClose(); } }
  ];

  // تصفية العناصر بناءً على البحث
  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
  const filteredMainCommands = mainCommands.filter(c => 
    c.title.toLowerCase().includes(query.toLowerCase()) || 
    c.subtitle.toLowerCase().includes(query.toLowerCase())
  );

  const currentItems = mode === 'main' ? filteredMainCommands : [];

  // التعامل مع الأسهم والإنتر للتنقل بلوحة المفاتيح
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (currentItems.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (currentItems.length || 1)) % (currentItems.length || 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (mode === 'main' && currentItems[selectedIndex]) {
          currentItems[selectedIndex].action();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, currentItems, mode]);

  // إضافة مهمة سريعة
  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    addTask({
      title: taskTitle,
      priority: taskPriority,
      estimated_minutes: 30,
      due_date: new Date().toISOString().split('T')[0],
      tags: ['سريع', 'شريط الأوامر'],
      status: 'todo'
    });
    setTaskTitle('');
    setMode('main');
    onClose();
    // إرسال إشعار
    if (store.addNotification) {
      store.addNotification({
        title: 'تمت إضافة مهمة ⚡',
        message: `تم إنشاء المهمة "${taskTitle}" عبر شريط الأوامر السريع.`,
        priority: 'MEDIUM'
      });
    }
  };

  // إضافة مصروف سريع
  const handleCreateExpense = (e) => {
    e.preventDefault();
    if (!expenseAmount || isNaN(expenseAmount)) return;
    addTransaction({
      amount: Number(expenseAmount),
      type: 'expense',
      category: 'المعيشة',
      description: expenseDesc || 'مصروف سريع من شريط الأوامر',
      date: new Date().toISOString().split('T')[0],
      tags: ['شريط الأوامر'],
      currency: 'EGP'
    });
    setExpenseAmount('');
    setExpenseDesc('');
    setMode('main');
    onClose();
    if (store.addNotification) {
      store.addNotification({
        title: 'مصروف جديد 💸',
        message: `تم تسجيل مصروف بقيمة ${expenseAmount} ج.م.`,
        priority: 'MEDIUM'
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4">
      {/* خلفية غامقة ضبابية */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>

      {/* لوحة الأوامر العائمة */}
      <div 
        ref={containerRef}
        className="w-full max-w-2xl bg-[#0F1117]/95 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-10 font-tajawal animate-slideUp text-right"
        dir="rtl"
      >
        {/* شريط البحث / العنوان للأنماط الفرعية */}
        <div className="flex items-center px-4 py-4 border-b border-white/5 bg-white/5">
          {mode === 'main' ? (
            <>
              <Search className="h-5 w-5 text-gray-400 ml-3" />
              <input 
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none"
                placeholder="اكتب أمراً أو ابحث عن صفحة لتذهب إليها... (اضغط Esc للإغلاق)"
              />
              <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-md px-1.5 py-0.5 text-[10px] text-gray-400 font-mono">
                <Command className="h-3 w-3" />
                <span>K</span>
              </div>
            </>
          ) : (
            <button 
              onClick={() => setMode('main')}
              className="flex items-center gap-1.5 text-xs text-accent hover:text-white transition-all font-bold"
            >
              <ArrowRight className="h-4 w-4" /> العودة للقائمة الرئيسية
            </button>
          )}
        </div>

        {/* جسم لوحة الأوامر حسب النمط */}
        <div className="max-h-96 overflow-y-auto p-2">
          {mode === 'main' && (
            <div className="space-y-1">
              {currentItems.map((item, idx) => {
                const Icon = item.icon;
                const isSelected = selectedIndex === idx;
                return (
                  <button
                    key={item.id}
                    onClick={item.action}
                    className={`w-full text-right p-3 rounded-xl flex items-center justify-between transition-all duration-150 ${
                      isSelected ? 'bg-white/10 border border-white/10' : 'bg-transparent border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${item.color}15`, color: item.color }}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{item.title}</p>
                        <p className="text-[10px] text-gray-400">{item.subtitle}</p>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="text-[10px] bg-accent/20 text-accent font-bold px-2 py-0.5 rounded-md">تنفيذ</span>
                    )}
                  </button>
                );
              })}
              {currentItems.length === 0 && (
                <p className="text-center text-xs text-gray-500 py-8">لا توجد نتائج مطابقة لبحثك.</p>
              )}
            </div>
          )}

          {/* نمط إضافة مهمة سريعة */}
          {mode === 'task' && (
            <form onSubmit={handleCreateTask} className="p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2 text-white">
                <CheckSquare className="h-5 w-5 text-brandIndigo" />
                <h3 className="text-sm font-bold font-cairo">إضافة مهمة سريعة جديدة</h3>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">عنوان المهمة</label>
                  <input 
                    type="text" 
                    required
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-xs"
                    placeholder="مثال: مراجعة البريد الإلكتروني للعملاء الجدد..."
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">أولوية أيزنهاور</label>
                  <select 
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-xs"
                  >
                    <option value="urgent_important">عاجل وهام (افعل فوراً)</option>
                    <option value="important">هام وغير عاجل (خطط له)</option>
                    <option value="urgent">عاجل وغير هام (فوضه)</option>
                    <option value="neither">غير هام وغير عاجل (تخلص منه)</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setMode('main')}
                    className="text-xs text-gray-400 hover:text-white px-4 py-2"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="btn-accent text-xs font-bold text-white px-5 py-2 rounded-xl"
                  >
                    حفظ المهمة ⚡
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* نمط تسجيل مصروف سريع */}
          {mode === 'expense' && (
            <form onSubmit={handleCreateExpense} className="p-4 space-y-4">
              <div className="flex items-center gap-2 mb-2 text-white">
                <TrendingDown className="h-5 w-5 text-brandGreen" />
                <h3 className="text-sm font-bold font-cairo">سجل مصروفاً مالياً سريعاً</h3>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1">المبلغ (ج.م)*</label>
                    <input 
                      type="number" 
                      required
                      value={expenseAmount}
                      onChange={(e) => setExpenseAmount(e.target.value)}
                      className="w-full glass-input p-3 rounded-xl text-xs font-mono"
                      placeholder="50"
                      autoFocus
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1">التفاصيل / الوصف</label>
                    <input 
                      type="text" 
                      value={expenseDesc}
                      onChange={(e) => setExpenseDesc(e.target.value)}
                      className="w-full glass-input p-3 rounded-xl text-xs"
                      placeholder="مثال: غداء عمل، اشتراك سحابي..."
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setMode('main')}
                    className="text-xs text-gray-400 hover:text-white px-4 py-2"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="btn-primary text-xs font-bold text-white px-5 py-2 rounded-xl"
                  >
                    تسجيل المصروف 💸
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
