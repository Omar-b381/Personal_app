import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Plus, 
  Trash2, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  PieChart as PieIcon,
  PiggyBank,
  CheckCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

function Finance() {
  const { transactions, addTransaction, deleteTransaction } = useLifeStore();
  const [showAddForm, setShowAddForm] = useState(false);

  // حقول إضافة معاملة جديدة
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('المعيشة');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [tagsStr, setTagsStr] = useState('');

  // 1. حسابات التلخيص المالي
  const incomeTransactions = transactions.filter(t => t.type === 'income');
  const expenseTransactions = transactions.filter(t => t.type === 'expense');

  const totalIncome = incomeTransactions.reduce((acc, t) => acc + Number(t.amount), 0);
  const totalExpense = expenseTransactions.reduce((acc, t) => acc + Number(t.amount), 0);
  const netSavings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? Math.round((netSavings / totalIncome) * 100) : 0;

  // 2. توزيع المصاريف حسب الفئات لرسم الدائرة البيانية
  const expenseByCategory = expenseTransactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
    return acc;
  }, {});

  const pieData = Object.keys(expenseByCategory).map(key => ({
    name: key,
    value: expenseByCategory[key]
  }));

  const COLORS = ['#EF4444', '#F59E0B', '#6366F1', '#EC4899', '#8B5CF6', '#10B981', '#0EA5E9'];

  // 3. محاكاة بيانات التراكم المالي على مدار الأيام الـ 7 الأخيرة
  const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  let runningBalance = 0;
  const areaChartData = sortedTransactions.map(t => {
    if (t.type === 'income') runningBalance += Number(t.amount);
    else runningBalance -= Number(t.amount);
    return {
      date: t.date,
      'الرصيد التراكمي': runningBalance
    };
  });

  const handleAddTransaction = (e) => {
    e.preventDefault();
    if (!amount || isNaN(amount) || Number(amount) <= 0) return;

    addTransaction({
      amount: Number(amount),
      type,
      category,
      description,
      date: date || new Date().toISOString().split('T')[0],
      tags: tagsStr ? tagsStr.split(',').map(t => t.trim()) : [],
      currency: 'EGP'
    });

    setAmount('');
    setDescription('');
    setDate('');
    setTagsStr('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* الترويسة و زر الإضافة */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white">الصحة المالية وتتبع الميزانية</h2>
          <p className="text-sm text-gray-400">تابع تدفقك المالي وصافي التوفير والاستثمار وتجنب التسريبات المالية.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> تسجيل معاملة جديدة
        </button>
      </div>

      {/* نموذج إضافة معاملة جديدة */}
      {showAddForm && (
        <form onSubmit={handleAddTransaction} className="glass-panel p-6 rounded-2xl space-y-4 max-w-2xl animate-fadeIn">
          <h3 className="text-lg font-bold font-cairo text-white">تفاصيل المعاملة المالية</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">المبلغ (ج.م) *</label>
              <input 
                type="number" 
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">نوع المعاملة</label>
              <select 
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
              >
                <option value="expense">مصروف (خارج)</option>
                <option value="income">إيراد / دخل (داخل)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الفئة</label>
              {type === 'expense' ? (
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-sm"
                >
                  <option value="المعيشة">المعيشة والطعام</option>
                  <option value="الاشتراكات">الاشتراكات والبرمجيات</option>
                  <option value="التسويق">التسويق والإعلانات</option>
                  <option value="الصحة">الصحة والرياضة</option>
                  <option value="التعليم">التعليم والكتب</option>
                  <option value="طوارئ">أخرى وطوارئ</option>
                </select>
              ) : (
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-sm"
                >
                  <option value="راتب">الراتب الأساسي</option>
                  <option value="العمل الحر">العمل الحر والمشاريع</option>
                  <option value="استثمارات">عوائد واستثمارات</option>
                  <option value="أخرى">مصادر دخل أخرى</option>
                </select>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">التاريخ</label>
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 mb-1">البيان / الوصف *</label>
              <input 
                type="text" 
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
                placeholder="مثال: شراء كورس الذكاء الاصطناعي..."
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 mb-1">الوسوم (مفصولة بفاصلة)</label>
              <input 
                type="text" 
                value={tagsStr}
                onChange={(e) => setTagsStr(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
                placeholder="مثال: برمجيات، ترفيه، عملاء"
              />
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
              تسجيل المعاملة
            </button>
          </div>
        </form>
      )}

      {/* بطاقات المؤشرات المالية الثلاثة */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border border-brandGreen/20 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">إجمالي الدخل الوارد</span>
            <p className="text-2xl font-bold font-mono text-brandGreen">+{totalIncome.toLocaleString()} ج.م</p>
            <span className="text-[11px] text-gray-400">إجمالي التدفقات المالية الداخلة</span>
          </div>
          <div className="p-3.5 rounded-xl bg-brandGreen/10 text-brandGreen">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-brandRed/20 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">إجمالي المصاريف الصادرة</span>
            <p className="text-2xl font-bold font-mono text-brandRed">-{totalExpense.toLocaleString()}  ج.م</p>
            <span className="text-[11px] text-gray-400">إجمالي الهدر والمدفوعات</span>
          </div>
          <div className="p-3.5 rounded-xl bg-brandRed/10 text-brandRed">
            <TrendingDown className="h-6 w-6" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-white/5 flex items-center justify-between bg-gradient-to-br from-primary/10 to-transparent">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">صافي المدخرات / التوفير</span>
            <p className={`text-2xl font-bold font-mono ${netSavings >= 0 ? 'text-brandGreen' : 'text-brandRed'}`}>
              {netSavings >= 0 ? '+' : ''}{netSavings.toLocaleString()} ج.م
            </p>
            <span className="text-[11px] text-accent font-bold">معدل التوفير الحالي: {savingsRate}%</span>
          </div>
          <div className="p-3.5 rounded-xl bg-accent/10 text-accent">
            <PiggyBank className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* الرسوم البيانية */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* مخطط رصيد الحساب التراكمي */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <div>
            <h3 className="text-lg font-bold font-cairo text-white">الرصيد المالي التراكمي</h3>
            <p className="text-xs text-gray-400">تتبع نمو رصيدك المالي الصافي على مدار المعاملات الزمنية.</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={areaChartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <defs>
                  <linearGradient id="balanceGlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1B4FE4" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#1B4FE4" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={10} tickLine={false} />
                <Tooltip 
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-surface border border-white/10 p-3 rounded-lg text-xs shadow-xl font-mono">
                          <p className="font-bold text-gray-400">{payload[0].payload.date}</p>
                          <p className="text-accent mt-1">{payload[0].value.toLocaleString()} ج.م</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="الرصيد التراكمي" stroke="#1B4FE4" strokeWidth={2} fillOpacity={1} fill="url(#balanceGlow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* مخطط كعكة توزيع المصاريف */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold font-cairo text-white">توزيع المصاريف حسب الفئة</h3>
            <p className="text-xs text-gray-400">تحليل فئات الصرف للحد من الهدر المالي والاشتراكات.</p>
          </div>

          <div className="h-44 w-full flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-surface border border-white/10 p-2.5 rounded-lg text-xs shadow-xl">
                            <p className="font-bold text-white">{payload[0].name}</p>
                            <p className="text-brandRed mt-1">{payload[0].value.toLocaleString()} ج.م</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-gray-500">لا توجد مصاريف مسجلة هذا الشهر.</p>
            )}
          </div>

          <div className="space-y-1.5 overflow-y-auto max-h-36 pr-1">
            {pieData.map((data, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="text-gray-300 font-semibold">{data.name}</span>
                </div>
                <span className="text-gray-400 font-mono">{data.value.toLocaleString()} ج.م</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* جدول المعاملات التاريخية */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <h3 className="text-lg font-bold font-cairo text-white">سجل المعاملات المالية</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/5 text-gray-400 font-bold">
                <th className="pb-3 pt-2">البيان</th>
                <th className="pb-3 pt-2">التاريخ</th>
                <th className="pb-3 pt-2">الفئة</th>
                <th className="pb-3 pt-2">الوسوم</th>
                <th className="pb-3 pt-2">المبلغ</th>
                <th className="pb-3 pt-2 text-left pl-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {transactions.map(t => (
                <tr key={t.id} className="hover:bg-white/5 transition-all">
                  <td className="py-3.5 text-white font-semibold">{t.description}</td>
                  <td className="py-3.5 font-mono text-gray-400">{t.date}</td>
                  <td className="py-3.5">
                    <span className={`px-2 py-0.5 rounded-md ${
                      t.type === 'income' ? 'bg-brandGreen/10 text-brandGreen' : 'bg-brandRed/10 text-brandRed'
                    }`}>
                      {t.category}
                    </span>
                  </td>
                  <td className="py-3.5">
                    <div className="flex gap-1">
                      {t.tags.map((tag, idx) => (
                        <span key={idx} className="text-[9px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className={`py-3.5 font-mono font-bold ${
                    t.type === 'income' ? 'text-brandGreen' : 'text-brandRed'
                  }`}>
                    {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()} ج.م
                  </td>
                  <td className="py-3.5 text-left pl-4">
                    <button 
                      onClick={() => deleteTransaction(t.id)}
                      className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {transactions.length === 0 && (
            <p className="text-center py-8 text-gray-500">لا توجد معاملات مسجلة حالياً.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Finance;
