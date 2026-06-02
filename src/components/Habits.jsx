import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Plus, 
  Trash2, 
  Check, 
  Flame, 
  Smile, 
  Frown, 
  Meh, 
  SmilePlus, 
  Heart,
  Sparkles
} from 'lucide-react';

function Habits() {
  const { habits, habitLogs, addHabit, deleteHabit, toggleHabitComplete } = useLifeStore();
  const [showAddForm, setShowAddForm] = useState(false);

  // حقول إضافة عادة جديدة
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('health');
  const [newColor, setNewColor] = useState('#EF4444');

  // حقول تسجيل الحالة المزاجية لليوم
  const [todayMood, setTodayMood] = useState(4);
  const [todayNote, setTodayNote] = useState('');
  const [moodSaved, setMoodSaved] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  const handleAddHabit = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    addHabit({
      name: newName,
      category: newCategory,
      color: newColor,
      frequency: 'daily'
    });

    setNewName('');
    setNewCategory('health');
    setNewColor('#EF4444');
    setShowAddForm(false);
  };

  // حساب سلاسل الالتزام (Streaks) بشكل تقريبي
  const calculateStreak = (habitId) => {
    const logs = habitLogs
      .filter(log => log.habit_id === habitId && log.completed_count > 0)
      .map(log => log.date)
      .sort((a, b) => new Date(b) - new Date(a)); // الأحدث أولاً
    
    if (logs.length === 0) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    
    // فحص التاريخ الحالي والأمس
    for (let i = 0; i < logs.length; i++) {
      const logDate = new Date(logs[i]);
      const diffTime = Math.abs(currentDate - logDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays <= i + 1) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  const handleSaveMood = (e) => {
    e.preventDefault();
    setMoodSaved(true);
    setTimeout(() => setMoodSaved(false), 3000);
  };

  const moodEmojis = [
    { value: 1, label: 'سيء جداً 😭', color: 'text-red-500 bg-red-500/10' },
    { value: 2, label: 'سيء 😞', color: 'text-orange-500 bg-orange-500/10' },
    { value: 3, label: 'عادي 😐', color: 'text-yellow-500 bg-yellow-500/10' },
    { value: 4, label: 'جيد 🙂', color: 'text-green-500 bg-green-500/10' },
    { value: 5, label: 'ممتاز 😄', color: 'text-emerald-500 bg-emerald-500/10' }
  ];

  const renderHeatmap = () => {
    const today = new Date();
    const daysToShow = 182; // 26 أسبوعاً تقريباً
    const dates = [];
    
    // توليد الأيام
    for (let i = daysToShow - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d);
    }
    
    // تقسيم الأيام إلى أسابيع (أعمدة)
    const weeks = [];
    let currentWeek = [];
    
    dates.forEach((date, idx) => {
      currentWeek.push(date);
      if (currentWeek.length === 7 || idx === dates.length - 1) {
        weeks.push(currentWeek);
        currentWeek = [];
      }
    });

    return (
      <div className="overflow-x-auto pb-4 flex flex-row-reverse gap-1.5 justify-start" style={{ direction: 'ltr' }}>
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="flex flex-col gap-1.5">
            {week.map((date, dIdx) => {
              const dateStr = date.toISOString().split('T')[0];
              const completedCount = habitLogs.filter(log => log.date === dateStr && log.completed_count > 0).length;
              
              let colorClass = 'bg-white/5 border border-white/5 hover:border-white/20';
              if (completedCount === 1) colorClass = 'bg-brandGreen/25 text-white';
              else if (completedCount === 2) colorClass = 'bg-brandGreen/50 text-white';
              else if (completedCount === 3) colorClass = 'bg-brandGreen/75 text-white';
              else if (completedCount >= 4) colorClass = 'bg-brandGreen text-white';
              
              const formattedDate = date.toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' });
              
              return (
                <div 
                  key={dIdx}
                  title={`${formattedDate}: ${completedCount} عادات`}
                  className={`h-3 w-3 rounded-[3px] transition-all cursor-pointer relative group ${colorClass}`}
                >
                  {/* Tooltip عائم */}
                  <div className="absolute bottom-5 left-1/2 -translate-x-1/2 bg-[#0F1117] border border-white/10 px-2 py-1 rounded text-[9px] text-white shadow-2xl scale-0 group-hover:scale-100 transition-all pointer-events-none whitespace-nowrap z-20">
                    {formattedDate}: {completedCount} عادات
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* الترويسة و زر الإضافة */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white">تتبع العادات والنمو الشخصي</h2>
          <p className="text-sm text-gray-400">تابع التزامك بالعادات اليومية وسجل حالتك المزاجية لفهم نمط حياتك بصورة أعمق.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> إضافة عادة جديدة
        </button>
      </div>

      {/* خريطة حرارة الالتزام على غرار GitHub */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold font-cairo text-white flex items-center gap-2">
            <Sparkles className="h-4.5 w-4.5 text-accent animate-pulse" /> خريطة الالتزام بنشاط العادات
          </h3>
          <span className="text-[10px] text-gray-400">آخر 26 أسبوعاً من الالتزام اليومي</span>
        </div>
        
        {renderHeatmap()}
        
        <div className="flex items-center gap-1.5 text-[9px] text-gray-500 justify-end">
          <span>أقل</span>
          <span className="h-3 w-3 rounded-[3px] bg-white/5 border border-white/5"></span>
          <span className="h-3 w-3 rounded-[3px] bg-brandGreen/25"></span>
          <span className="h-3 w-3 rounded-[3px] bg-brandGreen/50"></span>
          <span className="h-3 w-3 rounded-[3px] bg-brandGreen/75"></span>
          <span className="h-3 w-3 rounded-[3px] bg-brandGreen"></span>
          <span>أكثر</span>
        </div>
      </div>

      {/* نموذج إضافة عادة جديدة */}
      {showAddForm && (
        <form onSubmit={handleAddHabit} className="glass-panel p-6 rounded-2xl space-y-4 max-w-2xl animate-fadeIn">
          <h3 className="text-lg font-bold font-cairo text-white">إضافة عادة للروتين اليومي</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 mb-1">اسم العادة *</label>
              <input 
                type="text" 
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
                placeholder="مثال: القراءة الصباحية 20 دقيقة..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الفئة</label>
              <select 
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
              >
                <option value="health">صحة ورياضة 🍎</option>
                <option value="learning">تعلم وتطوير 🧠</option>
                <option value="journal">يوميات ونفسي 📔</option>
                <option value="crm">نتورك وعلاقات 🤝</option>
                <option value="work">العمل والمشاريع 💼</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">اللون المحدد للعرض</label>
              <select 
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
              >
                <option value="#EF4444">أحمر</option>
                <option value="#6366F1">أزرق نيون</option>
                <option value="#10B981">أخضر زمردي</option>
                <option value="#EC4899">وردي</option>
                <option value="#8B5CF6">بنفسجي</option>
                <option value="#F59E0B">ذهبي</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              className="text-xs font-bold text-gray-400 hover:text-white px-4 py-2.5"
            >
              إلغاء
            </button>
            <button 
              type="submit" 
              className="btn-accent text-xs font-bold text-white px-6 py-2.5 rounded-xl"
            >
              حفظ العادة
            </button>
          </div>
        </form>
      )}

      {/* شاشتي العادات والمزاج */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* قائمة العادات وتفعيل إكمالها (RTL) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <h3 className="text-lg font-bold font-cairo text-white">العادات اليومية</h3>
          
          <div className="grid grid-cols-1 gap-4">
            {habits.map(habit => {
              const isCompletedToday = habitLogs.some(log => log.habit_id === habit.id && log.date === todayStr && log.completed_count > 0);
              const streak = calculateStreak(habit.id);
              
              return (
                <div 
                  key={habit.id}
                  className="glass-card p-5 rounded-2xl flex items-center justify-between border border-white/5 transition-all"
                  style={{ borderRight: `4px solid ${habit.color}` }}
                >
                  <div className="flex items-center gap-4">
                    {/* مربع إتمام العادة */}
                    <button 
                      onClick={() => toggleHabitComplete(habit.id, todayStr, todayMood, todayNote)}
                      className={`h-7 w-7 rounded-xl border flex items-center justify-center transition-all ${
                        isCompletedToday 
                          ? 'bg-gradient-to-tr from-brandGreen to-emerald-500 border-transparent text-white shadow-lg shadow-brandGreen/20' 
                          : 'border-white/20 hover:border-brandGreen/60 text-transparent'
                      }`}
                    >
                      <Check className="h-4.5 w-4.5 font-bold" />
                    </button>

                    <div>
                      <p className={`text-sm font-semibold text-white ${isCompletedToday ? 'line-through text-gray-400' : ''}`}>
                        {habit.name}
                      </p>
                      <span className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded-md mt-1.5 inline-block capitalize">
                        {habit.category === 'health' ? 'صحة' : habit.category === 'learning' ? 'تعلم' : habit.category === 'journal' ? 'يوميات' : 'علاقات'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    {/* سلسلة الالتزام (Streak) */}
                    <div className="flex items-center gap-1 text-xs text-brandGold font-bold font-mono">
                      <Flame className={`h-4.5 w-4.5 ${streak > 0 ? 'animate-pulse text-brandGold' : 'text-gray-500'}`} />
                      <span>{streak} أيام</span>
                    </div>

                    <button 
                      onClick={() => deleteHabit(habit.id)}
                      className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
            {habits.length === 0 && (
              <p className="text-center py-8 text-gray-500">لا توجد عادات مسجلة للروتين اليومي حالياً.</p>
            )}
          </div>
        </div>

        {/* كبسولة تسجيل الحالة المزاجية واليوميات */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 h-fit">
          <div className="text-center">
            <h3 className="text-lg font-bold font-cairo text-white">تتبع المزاج والامتنان اليومي</h3>
            <p className="text-xs text-gray-400">سجل حالتك الذهنية لربطها بالإنتاجية المالية والعملية لاحقاً.</p>
          </div>

          <form onSubmit={handleSaveMood} className="space-y-6">
            {/* اختيار الوجه المزاجي */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-gray-400 block">كيف تشعر اليوم؟</span>
              <div className="grid grid-cols-5 gap-2">
                {moodEmojis.map(emoji => (
                  <button 
                    key={emoji.value}
                    type="button"
                    onClick={() => setTodayMood(emoji.value)}
                    className={`p-2 rounded-xl flex flex-col items-center justify-center text-[10px] gap-1 transition-all ${
                      todayMood === emoji.value 
                        ? `${emoji.color} border border-white/20 scale-105 font-bold` 
                        : 'bg-white/5 border border-transparent text-gray-400'
                    }`}
                  >
                    <span className="text-base">{emoji.label.split(' ')[0]}</span>
                    <span>{emoji.label.split(' ')[1]}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* اليوميات / الملاحظات اليومية */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-400">تدوينة اليوم الممتنة / الملاحظة:</label>
              <textarea 
                rows="4" 
                value={todayNote}
                onChange={(e) => setTodayNote(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-xs font-tajawal placeholder:text-gray-600"
                placeholder="أنا ممتن لـ... كيف سارت الأمور اليوم؟"
              />
            </div>

            <button 
              type="submit"
              className="btn-primary text-xs font-bold text-white px-5 py-3 rounded-xl w-full flex items-center justify-center gap-2"
            >
              <Heart className="h-4 w-4 text-white" /> حفظ الحالة اليومية
            </button>

            {moodSaved && (
              <div className="p-3 bg-brandGreen/10 border border-brandGreen/20 text-brandGreen rounded-xl text-center text-xs font-bold animate-fadeIn">
                ✓ تم تسجيل حالتك النفسية بنجاح لمراجعات وفاء القادمة!
              </div>
            )}
          </form>
        </div>

      </div>
    </div>
  );
}

export default Habits;
