import React, { useState, useEffect } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  ChevronRight, 
  ChevronLeft, 
  Calendar as CalendarIcon, 
  Plus, 
  Check, 
  Clock, 
  AlertCircle,
  Activity
} from 'lucide-react';

function CalendarHub() {
  const store = useLifeStore();
  const { tasks, habits, habitLogs, addTask, updateTask } = store;
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewType, setViewType] = useState('month'); // 'month' | 'week'
  
  // حقول إضافة مهمة جديدة
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('important');
  const [newEstMinutes, setNewEstMinutes] = useState(30);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // الحصول على أسماء الأيام والشهور بالعربية
  const monthNamesArabic = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  
  const daysOfWeekArabic = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  // حساب الأيام لعرض الشهر الحالي
  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  // الأيام للشهر السابق لملء الفراغات
  const prevMonthDays = getDaysInMonth(year, month - 1);

  const calendarDays = [];

  // ملء فراغات بداية الشهر من الشهر السابق
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const prevDate = new Date(year, month - 1, prevMonthDays - i);
    calendarDays.push({
      date: prevDate,
      isCurrentMonth: false,
      dayNumber: prevMonthDays - i
    });
  }

  // ملء أيام الشهر الحالي
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(year, month, i);
    calendarDays.push({
      date,
      isCurrentMonth: true,
      dayNumber: i
    });
  }

  // ملء فراغات نهاية الشهر من الشهر القادم
  const totalCells = 42; // 6 صفوف * 7 أيام
  const remainingCells = totalCells - calendarDays.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextDate = new Date(year, month + 1, i);
    calendarDays.push({
      date: nextDate,
      isCurrentMonth: false,
      dayNumber: i
    });
  }

  // تصفية المهام والعادات لليوم المختار
  const getTasksForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return tasks.filter(t => t.due_date === dateStr);
  };

  const getCompletedHabitsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    const logs = habitLogs.filter(log => log.date === dateStr && log.completed_count > 0);
    return logs.map(log => habits.find(h => h.id === log.habit_id)).filter(Boolean);
  };

  // التنقل بين الشهور
  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleGoToToday = () => {
    setCurrentDate(new Date());
  };

  // فتح مودال إضافة مهمة ليوم محدد
  const handleDayClick = (day) => {
    setSelectedDay(day.date);
    setShowAddModal(true);
  };

  const handleAddTaskSubmit = (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !selectedDay) return;

    const dueStr = selectedDay.toISOString().split('T')[0];
    addTask({
      title: newTitle,
      priority: newPriority,
      estimated_minutes: Number(newEstMinutes),
      due_date: dueStr,
      tags: ['تقويم'],
      status: 'todo'
    });

    setNewTitle('');
    setNewPriority('important');
    setNewEstMinutes(30);
    setShowAddModal(false);
    
    if (store.addNotification) {
      store.addNotification({
        title: 'مهمة مجدولة في التقويم 📅',
        message: `تم جدولة المهمة "${newTitle}" بنجاح ليوم ${dueStr}.`,
        priority: 'LOW'
      });
    }
  };

  const toggleTaskStatus = (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    updateTask(task.id, { status: nextStatus });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent_important': return 'bg-brandRed text-white';
      case 'important': return 'bg-brandGold text-black';
      case 'urgent': return 'bg-brandIndigo text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityBorder = (priority) => {
    switch (priority) {
      case 'urgent_important': return 'border-brandRed/50';
      case 'important': return 'border-brandGold/50';
      case 'urgent': return 'border-brandIndigo/50';
      default: return 'border-gray-500/30';
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right" dir="rtl">
      {/* العنوان العلوي والتنقل */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <CalendarIcon className="h-6 w-6 text-accent" /> تقويم التخطيط وجدول الأعمال
          </h2>
          <p className="text-sm text-gray-400">تصفح وجدول مهامك وعاداتك اليومية بطريقة تفاعلية وبصرية.</p>
        </div>

        {/* أزرار التنقل والتحكم */}
        <div className="flex items-center gap-3">
          <button 
            onClick={handleGoToToday}
            className="text-xs font-bold bg-white/5 border border-white/10 text-gray-300 hover:text-white px-4 py-2.5 rounded-xl transition-all"
          >
            اليوم
          </button>
          
          <div className="flex items-center rounded-xl bg-white/5 border border-white/10 overflow-hidden">
            <button onClick={handlePrevMonth} className="p-2.5 hover:bg-white/5 text-gray-400 hover:text-white"><ChevronRight className="h-4 w-4" /></button>
            <span className="px-4 text-xs font-bold text-white font-cairo min-w-[120px] text-center">
              {monthNamesArabic[month]} {year}
            </span>
            <button onClick={handleNextMonth} className="p-2.5 hover:bg-white/5 text-gray-400 hover:text-white"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      </div>

      {/* واجهة الشبكة الرئيسية للتقويم */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        
        {/* أسماء الأيام للشبكة */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-gray-400 pb-2 border-b border-white/5">
          {daysOfWeekArabic.map((day, idx) => (
            <div key={idx} className="py-2">{day}</div>
          ))}
        </div>

        {/* خلايا الأيام في الشهر */}
        <div className="grid grid-cols-7 gap-2.5">
          {calendarDays.map((day, idx) => {
            const dayTasks = getTasksForDate(day.date);
            const dayHabits = getCompletedHabitsForDate(day.date);
            const isToday = new Date().toDateString() === day.date.toDateString();
            
            return (
              <div 
                key={idx}
                onClick={() => handleDayClick(day)}
                className={`min-h-[110px] p-2.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  day.isCurrentMonth 
                    ? isToday 
                      ? 'bg-accent/10 border-accent shadow-lg shadow-accent/5' 
                      : 'bg-black/20 hover:bg-white/5 border-white/5 hover:border-white/10'
                    : 'bg-transparent border-transparent opacity-30 pointer-events-none'
                }`}
              >
                {/* رقم اليوم والهالات المصاحبة */}
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-bold font-mono h-6 w-6 rounded-full flex items-center justify-center ${
                    isToday ? 'bg-accent text-white font-bold' : 'text-gray-400'
                  }`}>
                    {day.dayNumber}
                  </span>
                  
                  {/* مؤشر العادات المنجزة */}
                  {dayHabits.length > 0 && (
                    <div className="flex items-center gap-1 text-[9px] text-brandGreen font-bold bg-brandGreen/10 px-1.5 py-0.5 rounded-full">
                      <Activity className="h-2.5 w-2.5" />
                      <span>{dayHabits.length}</span>
                    </div>
                  )}
                </div>

                {/* قائمة المهام المصغرة داخل اليوم */}
                <div className="flex-1 mt-2 space-y-1 overflow-y-auto max-h-[64px] pr-0.5 select-none">
                  {dayTasks.slice(0, 3).map(task => (
                    <div 
                      key={task.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTaskStatus(task);
                      }}
                      className={`text-[9px] font-semibold p-1 rounded-md border flex items-center justify-between transition-all ${
                        task.status === 'done'
                          ? 'bg-green-500/10 border-green-500/20 text-gray-500 line-through'
                          : `bg-white/5 ${getPriorityBorder(task.priority)} text-white`
                      }`}
                    >
                      <span className="truncate pr-1">{task.title}</span>
                      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                        task.status === 'done' ? 'bg-green-500' : getPriorityColor(task.priority).split(' ')[0]
                      }`}></span>
                    </div>
                  ))}
                  {dayTasks.length > 3 && (
                    <p className="text-[8px] text-gray-500 text-center font-bold font-mono">+{dayTasks.length - 3} مهام أخرى</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* مودال إضافة مهمة جديدة ليوم محدد */}
      {showAddModal && selectedDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowAddModal(false)}></div>
          
          <form 
            onSubmit={handleAddTaskSubmit} 
            className="w-full max-w-md bg-[#0F1117]/95 border border-white/10 rounded-3xl p-6 space-y-4 z-10 animate-slideUp text-right"
          >
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <h3 className="text-md font-bold font-cairo text-white">
                جدولة مهمة ليوم {selectedDay.toISOString().split('T')[0]}
              </h3>
              <button 
                type="button"
                onClick={() => setShowAddModal(false)} 
                className="text-gray-500 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">اسم المهمة *</label>
                <input 
                  type="text" 
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-xs"
                  placeholder="مثال: مراجعة التقرير المالي النصف السنوي..."
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">الأولوية</label>
                  <select 
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-xs"
                  >
                    <option value="urgent_important">عاجل وهام</option>
                    <option value="important">هام وغير عاجل</option>
                    <option value="urgent">عاجل وغير هام</option>
                    <option value="neither">غير هام وغير عاجل</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1">الزمن التقديري (دقائق)</label>
                  <input 
                    type="number" 
                    value={newEstMinutes}
                    onChange={(e) => setNewEstMinutes(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-white/5">
              <button 
                type="button" 
                onClick={() => setShowAddModal(false)}
                className="text-xs text-gray-400 hover:text-white px-4 py-2"
              >
                إلغاء
              </button>
              <button 
                type="submit" 
                className="btn-accent text-xs font-bold text-white px-5 py-2.5 rounded-xl"
              >
                جدولة المهمة 📅
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default CalendarHub;
