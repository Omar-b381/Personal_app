import React, { useState, useEffect, useRef } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Calculator, 
  FileText, 
  Clock, 
  Share2, 
  Plus, 
  Trash2, 
  Printer, 
  Play, 
  Pause, 
  RotateCcw, 
  Check, 
  DollarSign,
  TrendingUp,
  User,
  Calendar,
  Sparkles,
  CheckCircle,
  Copy
} from 'lucide-react';

function FreelancerHub() {
  const store = useLifeStore();
  const { invoices, workSessions, addInvoice, deleteInvoice, updateInvoice, addWorkSession, deleteWorkSession } = store;
  
  const [activeTab, setActiveTab] = useState('rate-calc'); // 'rate-calc' | 'invoices' | 'timesheets' | 'portal'
  
  // ==================== 1. حاسبة تسعير الخدمات ====================
  const [monthlyExpenses, setMonthlyExpenses] = useState(15000);
  const [desiredSavings, setDesiredSavings] = useState(5000);
  const [workHoursPerWeek, setWorkHoursPerWeek] = useState(30);
  const [efficiencyRate, setEfficiencyRate] = useState(70); // % of hours billable
  const [vacationDays, setVacationDays] = useState(30);
  
  const calculateRate = () => {
    const totalMonthlyNeed = Number(monthlyExpenses) + Number(desiredSavings);
    const totalAnnualNeed = totalMonthlyNeed * 12;
    
    // حساب أسابيع العمل الفعلية
    const vacationWeeks = Number(vacationDays) / 5;
    const workingWeeks = 52 - vacationWeeks;
    
    // إجمالي ساعات العمل الكلية والمدفوعة سنوياً
    const totalHoursRaw = workingWeeks * Number(workHoursPerWeek);
    const billableHours = totalHoursRaw * (Number(efficiencyRate) / 100);
    
    const hourlyRate = totalAnnualNeed / (billableHours || 1);
    
    return {
      annualNeed: totalAnnualNeed,
      billableHours: Math.round(billableHours),
      hourlyRate: Math.round(hourlyRate),
      dailyRate: Math.round(hourlyRate * 8),
      projectBuffer: Math.round(hourlyRate * 1.25) // سعر ساعة محمي للمشاريع
    };
  };

  const rates = calculateRate();

  // ==================== 2. منشئ وإدارة الفواتير ====================
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(`INV-${Date.now().toString().slice(-6)}`);
  const [dueDate, setDueDate] = useState('');
  const [invoiceItems, setInvoiceItems] = useState([{ desc: '', qty: 1, rate: 100 }]);
  const [taxRate, setTaxRate] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [currency, setCurrency] = useState('EGP');
  
  const [selectedInvoice, setSelectedInvoice] = useState(null); // لعرض الفاتورة وتصديرها للطباعة

  const handleAddItem = () => {
    setInvoiceItems([...invoiceItems, { desc: '', qty: 1, rate: 100 }]);
  };

  const handleRemoveItem = (index) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceItems];
    newItems[index][field] = value;
    setInvoiceItems(newItems);
  };

  const handleCreateInvoice = (e) => {
    e.preventDefault();
    if (!clientName.trim() || invoiceItems.some(item => !item.desc.trim())) return;
    
    const subtotal = invoiceItems.reduce((acc, item) => acc + (Number(item.qty) * Number(item.rate)), 0);
    const tax = subtotal * (Number(taxRate) / 100);
    const total = subtotal + tax - Number(discountAmount);

    addInvoice({
      invoiceNumber,
      clientName,
      clientEmail,
      dueDate: dueDate || new Date(Date.now() + 7*24*60*60*1000).toISOString().split('T')[0],
      items: invoiceItems,
      subtotal,
      taxRate: Number(taxRate),
      tax,
      discount: Number(discountAmount),
      total,
      currency,
      status: 'unpaid' // 'paid' | 'unpaid' | 'overdue'
    });

    // إعادة ضبط الحقول
    setClientName('');
    setClientEmail('');
    setInvoiceNumber(`INV-${Date.now().toString().slice(-6)}`);
    setInvoiceItems([{ desc: '', qty: 1, rate: 100 }]);
    setTaxRate(0);
    setDiscountAmount(0);
    setShowInvoiceForm(false);
  };

  const handleToggleInvoiceStatus = (id, currentStatus) => {
    const nextStatus = currentStatus === 'paid' ? 'unpaid' : 'paid';
    updateInvoice(id, { status: nextStatus });
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  // ==================== 3. متعقب ساعات العمل ====================
  const [sessionClient, setSessionClient] = useState('');
  const [sessionDesc, setSessionDesc] = useState('');
  const [timeSeconds, setTimeSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimeSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive]);

  const formatTimer = (totalSecs) => {
    const hrs = String(Math.floor(totalSecs / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSecs % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSecs % 60).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  };

  const handleStartTimer = () => {
    if (!sessionClient.trim()) {
      alert('الرجاء إدخال اسم العميل/المشروع للبدء.');
      return;
    }
    setTimerActive(true);
  };

  const handlePauseTimer = () => {
    setTimerActive(false);
  };

  const handleSaveSession = () => {
    if (timeSeconds < 10) {
      alert('الجلسة قصيرة جداً (أقل من 10 ثوانٍ) للحفظ.');
      return;
    }
    setTimerActive(false);
    
    // تحويل الثواني لساعات ودقائق
    const durationMinutes = Math.round(timeSeconds / 60);

    addWorkSession({
      client: sessionClient,
      description: sessionDesc || 'جلسة عمل مسجلة بمؤقت التركيز',
      date: new Date().toISOString().split('T')[0],
      durationMinutes,
      status: 'unbilled' // 'unbilled' | 'billed'
    });

    setTimeSeconds(0);
    setSessionDesc('');
  };

  const handleResetTimer = () => {
    setTimerActive(false);
    setTimeSeconds(0);
  };

  // ==================== 4. مشاركة تقدم العمل ====================
  const [copiedLink, setCopiedLink] = useState(false);
  const generateShareReport = () => {
    const clients = [...new Set(workSessions.map(s => s.client))];
    if (clients.length === 0) return 'لا توجد بيانات عمل كافية لتوليد بوابة تقدم.';
    
    const targetClient = clients[0]; // نأخذ أول عميل كمثال
    const clientSessions = workSessions.filter(s => s.client === targetClient);
    const clientInvoices = invoices.filter(inv => inv.clientName === targetClient);

    const totalHours = Math.round(clientSessions.reduce((acc, s) => acc + s.durationMinutes, 0) / 60);
    const pendingInvoices = clientInvoices.filter(inv => inv.status !== 'paid').length;
    const completedTasksCount = clientSessions.length; // عدد حصص العمل المكتملة

    return `### 📊 تقرير تقدم العمل للعميل: ${targetClient}
* **حالة المشروع:** نشط وفي تقدم مستمر.
* **إجمالي ساعات العمل الموثقة:** ${totalHours} ساعة.
* **إنجازات ومهام منتهية:** ${completedTasksCount} مهمة وجلسة عمل مراجعة.
* **الفواتير المعلقة:** ${pendingInvoices} فاتورة بانتظار الدفع.

---
### 🛠️ تفاصيل جلسات العمل المسجلة:
${clientSessions.map((s, idx) => `${idx + 1}. **${s.date}**: ${s.description} (${Math.round(s.durationMinutes / 60 * 100) / 100} ساعة)`).join('\n')}

*تم التوليد تلقائياً بواسطة LifeOS - مساعد المستقل الذكي*`;
  };

  const handleCopyReport = () => {
    navigator.clipboard.writeText(generateShareReport());
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 3000);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-tajawal text-right relative" dir="rtl">
      
      {/* رأس الصفحة مع شريط التنقل */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4 print:hidden">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2.5">
            <Calculator className="h-6.5 w-6.5 text-accent animate-pulse" /> مركز أدوات ومستلزمات المستقلين (Freelancer Hub)
          </h2>
          <p className="text-sm text-gray-400">سعر خدماتك، أصدر فواتيرك وصدّرها PDF، وتتبع جلسات عملك للعملاء محلياً وبكل سرية.</p>
        </div>

        {/* أزرار التبويبات الفاخرة */}
        <div className="flex gap-2 bg-white/5 p-1 rounded-2xl border border-white/5">
          <button 
            onClick={() => { setActiveTab('rate-calc'); setSelectedInvoice(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'rate-calc' ? 'bg-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            حاسبة التسعير
          </button>
          <button 
            onClick={() => { setActiveTab('invoices'); setSelectedInvoice(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'invoices' ? 'bg-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            الفواتير والـ PDF
          </button>
          <button 
            onClick={() => { setActiveTab('timesheets'); setSelectedInvoice(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'timesheets' ? 'bg-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            متعقب الساعات
          </button>
          <button 
            onClick={() => { setActiveTab('portal'); setSelectedInvoice(null); }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${activeTab === 'portal' ? 'bg-accent text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            مشاركة التقدم
          </button>
        </div>
      </div>

      {/* ==================== تبويب 1: حاسبة تسعير الخدمات ==================== */}
      {activeTab === 'rate-calc' && !selectedInvoice && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          {/* مدخلات الحاسبة */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
              <Calculator className="h-5 w-5 text-accent" /> ضبط نموذج المصاريف والعمل
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div>
                <label className="block text-gray-400 mb-2 font-semibold">المصاريف الشهرية الشخصية والمهنية (EGP)</label>
                <input 
                  type="number" 
                  value={monthlyExpenses} 
                  onChange={(e) => setMonthlyExpenses(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">تشمل: السكن، الطعام، اشتراكات البرامج، الإنترنت، والتأمين.</span>
              </div>

              <div>
                <label className="block text-gray-400 mb-2 font-semibold">الادخار أو الاستثمار الشهري المستهدف (EGP)</label>
                <input 
                  type="number" 
                  value={desiredSavings} 
                  onChange={(e) => setDesiredSavings(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">توفير للطوارئ أو للاستثمارات الحلال.</span>
              </div>

              <div>
                <label className="block text-gray-400 mb-2 font-semibold">عدد ساعات العمل المرغوبة في الأسبوع</label>
                <input 
                  type="number" 
                  value={workHoursPerWeek} 
                  onChange={(e) => setWorkHoursPerWeek(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">المعدل الطبيعي يتراوح بين 25 إلى 40 ساعة أسبوعياً.</span>
              </div>

              <div>
                <label className="block text-gray-400 mb-2 font-semibold">نسبة الساعات المدفوعة (Billable Efficiency %)</label>
                <input 
                  type="number" 
                  value={efficiencyRate} 
                  onChange={(e) => setEfficiencyRate(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">كم بالمئة من وقتك يذهب للمهام الفعلية للعميل؟ (الباقي إداريات وتسويق).</span>
              </div>

              <div className="md:col-span-2">
                <label className="block text-gray-400 mb-2 font-semibold">أيام الإجازات السنوية المستهدفة (أيام)</label>
                <input 
                  type="number" 
                  value={vacationDays} 
                  onChange={(e) => setVacationDays(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl font-mono text-white text-sm"
                />
                <span className="text-[10px] text-gray-500 mt-1 block">تشمل عطلات نهاية الأسبوع، الأعياد، الإجازات المرضية، والراحة الشخصية.</span>
              </div>
            </div>
          </div>

          {/* مخرجات التسعير */}
          <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold font-cairo text-white text-center mb-6">
                💡 سعر خدماتك المقترح
              </h3>

              <div className="space-y-4 text-center">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <span className="text-[10px] text-gray-400 block mb-1">سعر الساعة المقترح (خالص الرسوم)</span>
                  <p className="text-2xl font-bold font-mono text-brandGreen">{rates.hourlyRate.toLocaleString()} EGP</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] text-gray-400 block mb-1">سعر اليوم (8س)</span>
                    <p className="text-sm font-bold font-mono text-white">{rates.dailyRate.toLocaleString()} EGP</p>
                  </div>
                  <div className="p-3.5 rounded-xl bg-white/5 border border-white/5">
                    <span className="text-[9px] text-gray-400 block mb-1">سعر ساعة المشاريع</span>
                    <p className="text-sm font-bold font-mono text-brandGold">{rates.projectBuffer.toLocaleString()} EGP</p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white/5 border border-white/5 text-right space-y-2 text-xs text-gray-300">
                  <p>✔ **صافي الدخل السنوي المطلوب:** {rates.annualNeed.toLocaleString()} EGP</p>
                  <p>✔ **إجمالي الساعات المدفوعة سنوياً:** {rates.billableHours} ساعة عمل.</p>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 text-center italic">تعتمد الحسابات على نموذج العمل الفردي المتكامل وضمان تغطية الإجازات والمصاريف الإدارية.</p>
          </div>
        </div>
      )}

      {/* ==================== تبويب 2: إدارة الفواتير ==================== */}
      {activeTab === 'invoices' && !selectedInvoice && (
        <div className="space-y-6 animate-fadeIn">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold font-cairo text-white">إدارة وإصدار الفواتير</h3>
            <button 
              onClick={() => setShowInvoiceForm(!showInvoiceForm)}
              className="btn-accent px-4 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5"
            >
              <Plus className="h-4 w-4" /> فاتورة جديدة
            </button>
          </div>

          {/* فورم إضافة فاتورة */}
          {showInvoiceForm && (
            <form onSubmit={handleCreateInvoice} className="glass-panel p-6 rounded-3xl space-y-4 max-w-4xl animate-fadeIn">
              <h3 className="text-sm font-bold font-cairo text-white">تفاصيل الفاتورة الجديدة</h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1">رقم الفاتورة *</label>
                  <input type="text" required value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono text-white text-xs" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">اسم العميل *</label>
                  <input type="text" required value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-white text-xs" placeholder="اسم الشركة أو العميل" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">البريد الإلكتروني للعميل</label>
                  <input type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-white text-xs" placeholder="client@example.com" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">تاريخ الاستحقاق</label>
                  <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono text-white text-xs" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">العملة</label>
                  <select value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-white text-xs">
                    <option value="EGP">جنيه مصري (EGP)</option>
                    <option value="USD">دولار أمريكي (USD)</option>
                    <option value="EUR">يورو (EUR)</option>
                    <option value="SAR">ريال سعودي (SAR)</option>
                  </select>
                </div>
              </div>

              {/* عناصر الفاتورة */}
              <div className="space-y-3">
                <label className="block text-xs font-bold text-gray-400">بنود الفاتورة / الخدمات والأسعار *</label>
                {invoiceItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-3 items-center">
                    <div className="col-span-6">
                      <input 
                        type="text" required
                        placeholder="وصف البند / الخدمة المقدمة..." 
                        value={item.desc}
                        onChange={(e) => handleItemChange(idx, 'desc', e.target.value)}
                        className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <input 
                        type="number" min="1" required
                        placeholder="الكمية" 
                        value={item.qty}
                        onChange={(e) => handleItemChange(idx, 'qty', parseInt(e.target.value))}
                        className="w-full glass-input p-2.5 rounded-xl font-mono text-xs text-white text-center"
                      />
                    </div>
                    <div className="col-span-3">
                      <input 
                        type="number" min="1" required
                        placeholder="السعر" 
                        value={item.rate}
                        onChange={(e) => handleItemChange(idx, 'rate', parseFloat(e.target.value))}
                        className="w-full glass-input p-2.5 rounded-xl font-mono text-xs text-white text-center"
                      />
                    </div>
                    <div className="col-span-1 text-left">
                      <button 
                        type="button" 
                        disabled={invoiceItems.length === 1}
                        onClick={() => handleRemoveItem(idx)}
                        className="text-gray-500 hover:text-brandRed disabled:opacity-30 p-2"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
                
                <button 
                  type="button" 
                  onClick={handleAddItem}
                  className="text-xs font-bold text-accent hover:underline flex items-center gap-1"
                >
                  + إضافة بند جديد
                </button>
              </div>

              {/* خصم وضرائب */}
              <div className="grid grid-cols-2 gap-4 text-xs border-t border-white/5 pt-4">
                <div>
                  <label className="block text-gray-400 mb-1">الضريبة المضافة (%)</label>
                  <input type="number" value={taxRate} onChange={(e) => setTaxRate(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono text-white text-xs" />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">الخصم المباشر ({currency})</label>
                  <input type="number" value={discountAmount} onChange={(e) => setDiscountAmount(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono text-white text-xs" />
                </div>
              </div>

              <div className="flex justify-end gap-2 text-xs pt-2 border-t border-white/5">
                <button type="button" onClick={() => setShowInvoiceForm(false)} className="text-gray-400 px-4 py-2">إلغاء</button>
                <button type="submit" className="btn-accent px-6 py-2 rounded-xl text-white font-bold">حفظ الفاتورة</button>
              </div>
            </form>
          )}

          {/* قائمة الفواتير الصادرة */}
          <div className="glass-panel p-6 rounded-3xl">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-white/5 text-gray-400 font-bold">
                    <th className="pb-3 pt-2">الرقم</th>
                    <th className="pb-3 pt-2">العميل</th>
                    <th className="pb-3 pt-2">تاريخ الاستحقاق</th>
                    <th className="pb-3 pt-2">المبلغ الكلي</th>
                    <th className="pb-3 pt-2">الحالة</th>
                    <th className="pb-3 pt-2 text-left pl-4">التحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-white/5 transition-all cursor-pointer" onClick={() => setSelectedInvoice(inv)}>
                      <td className="py-4 font-bold font-mono text-white">{inv.invoiceNumber}</td>
                      <td className="py-4 font-semibold text-gray-300">{inv.clientName}</td>
                      <td className="py-4 font-mono text-gray-400">{inv.dueDate}</td>
                      <td className="py-4 font-mono font-bold text-accent">{inv.total.toLocaleString()} {inv.currency}</td>
                      <td className="py-4">
                        <span 
                          onClick={(e) => { e.stopPropagation(); handleToggleInvoiceStatus(inv.id, inv.status); }}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                            inv.status === 'paid' ? 'bg-brandGreen/10 text-brandGreen border border-brandGreen/25' : 'bg-brandRed/10 text-brandRed border border-brandRed/25'
                          }`}
                        >
                          {inv.status === 'paid' ? 'مدفوعة ✓' : 'معلقة ⏳'}
                        </span>
                      </td>
                      <td className="py-4 text-left pl-4" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => deleteInvoice(inv.id)}
                          className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {invoices.length === 0 && (
                <p className="text-center py-8 text-gray-500 font-bold">لا توجد فواتير مصدرة حالياً. اضغط على زر "فاتورة جديدة" للبدء.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== عرض الفاتورة المفردة والتصدير للـ PDF ==================== */}
      {selectedInvoice && (
        <div className="space-y-6 animate-fadeIn">
          {/* شريط الإجراءات للطباعة والتصدير - يختفي عند الطباعة الفعيلة */}
          <div className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5 print:hidden">
            <button 
              onClick={() => setSelectedInvoice(null)}
              className="text-xs font-bold text-gray-400 hover:text-white"
            >
              ← العودة لقائمة الفواتير
            </button>
            
            <button 
              onClick={handlePrintInvoice}
              className="btn-accent px-5 py-2.5 rounded-xl text-xs font-bold text-white flex items-center gap-1.5 shadow-lg shadow-accent/25"
            >
              <Printer className="h-4 w-4" /> تصدير PDF / طباعة
            </button>
          </div>

          {/* شكل الفاتورة المنسق للطباعة */}
          <div 
            className="w-full max-w-4xl mx-auto bg-white text-black p-10 rounded-2xl shadow-xl flex flex-col justify-between min-h-[700px] border border-gray-200 print:border-none print:shadow-none print:my-0 text-right print:p-0"
            dir="rtl"
          >
            <div className="space-y-8">
              {/* رأس الفاتورة */}
              <div className="flex justify-between items-start border-b border-gray-200 pb-6">
                <div>
                  <h1 className="text-2xl font-bold tracking-wide text-gray-800 font-cairo">فاتورة خدمات (Invoice)</h1>
                  <span className="text-xs text-gray-500 font-mono">الرقم المرجعي: {selectedInvoice.invoiceNumber}</span>
                </div>
                <div className="text-left font-tajawal text-xs text-gray-600">
                  <p className="font-bold text-black text-sm">مُصدّر الفاتورة (المستقل):</p>
                  <p className="mt-1">{store.settings.userName || 'أحمد مصطفى'}</p>
                  <p>Freelance Developer</p>
                </div>
              </div>

              {/* تفاصيل العميل والتواريخ */}
              <div className="grid grid-cols-2 gap-8 text-xs font-tajawal">
                <div className="space-y-1">
                  <p className="font-bold text-gray-500">مُوجهة إلى (العميل):</p>
                  <p className="font-bold text-sm text-black">{selectedInvoice.clientName}</p>
                  {selectedInvoice.clientEmail && <p className="text-gray-600 font-mono">{selectedInvoice.clientEmail}</p>}
                </div>
                <div className="space-y-1 text-left">
                  <p className="text-gray-500"><span className="font-bold">تاريخ الإصدار:</span> {new Date().toISOString().split('T')[0]}</p>
                  <p className="text-gray-500"><span className="font-bold">تاريخ الاستحقاق:</span> {selectedInvoice.dueDate}</p>
                </div>
              </div>

              {/* بنود الخدمات */}
              <table className="w-full text-right text-xs mt-6 border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-300 text-gray-700 font-bold bg-gray-50">
                    <th className="py-2.5 pr-2">وصف الخدمة / البند</th>
                    <th className="py-2.5 text-center">الكمية</th>
                    <th className="py-2.5 text-center">السعر الفردي</th>
                    <th className="py-2.5 text-left pl-2">الإجمالي</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-800">
                  {selectedInvoice.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 pr-2 font-semibold">{item.desc}</td>
                      <td className="py-3.5 text-center font-mono">{item.qty}</td>
                      <td className="py-3.5 text-center font-mono">{item.rate.toLocaleString()} {selectedInvoice.currency}</td>
                      <td className="py-3.5 text-left pl-2 font-mono font-bold">{(item.qty * item.rate).toLocaleString()} {selectedInvoice.currency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* الحساب النهائي للفاتورة */}
              <div className="w-1/2 mr-auto border-t border-gray-200 pt-4 space-y-2 text-xs font-tajawal">
                <div className="flex justify-between">
                  <span className="text-gray-500">المجموع الفرعي:</span>
                  <span className="font-mono font-bold text-black">{selectedInvoice.subtotal.toLocaleString()} {selectedInvoice.currency}</span>
                </div>
                {selectedInvoice.taxRate > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-500">الضريبة المضافة ({selectedInvoice.taxRate}%):</span>
                    <span className="font-mono font-bold text-black">{selectedInvoice.tax.toLocaleString()} {selectedInvoice.currency}</span>
                  </div>
                )}
                {selectedInvoice.discount > 0 && (
                  <div className="flex justify-between text-brandRed">
                    <span>الخصم الممنوح:</span>
                    <span className="font-mono font-bold">- {selectedInvoice.discount.toLocaleString()} {selectedInvoice.currency}</span>
                  </div>
                )}
                <div className="flex justify-between border-t-2 border-gray-300 pt-2 text-sm font-bold">
                  <span className="text-black font-cairo">الإجمالي الكلي:</span>
                  <span className="font-mono text-brandGreen text-base">{selectedInvoice.total.toLocaleString()} {selectedInvoice.currency}</span>
                </div>
              </div>
            </div>

            {/* ذيل الفاتورة للطباعة */}
            <div className="border-t border-gray-200 pt-6 mt-12 text-center text-[10px] text-gray-500 font-tajawal">
              <p>نشكركم لتعاملكم معنا. يُرجى سداد مستحقات الفاتورة قبل تاريخ الاستحقاق المحدد أعلاه.</p>
              <p className="mt-1 font-mono">Generated securely via LifeOS Desktop</p>
            </div>
          </div>
        </div>
      )}

      {/* ==================== تبويب 3: سجل الساعات والـ Timesheets ==================== */}
      {activeTab === 'timesheets' && !selectedInvoice && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          {/* لوحة تسجيل الوقت والمؤقت */}
          <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
                <Clock className="h-5 w-5 text-accent animate-pulse" /> مؤقت تتبع مهام العملاء
              </h3>
              <p className="text-xs text-gray-400 mt-1.5">اختر عميلاً لتشغيل المؤقت وتوثيق ساعات العمل بدقة.</p>

              {/* حقول العمل */}
              <div className="space-y-4 mt-6 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1 font-semibold">اسم العميل / المشروع *</label>
                  <input 
                    type="text" 
                    value={sessionClient} 
                    onChange={(e) => setSessionClient(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-white text-xs" 
                    placeholder="مثال: شركة النور، مشروع الويب..." 
                    disabled={timerActive}
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1 font-semibold">تفاصيل المهمة / الإجراء</label>
                  <input 
                    type="text" 
                    value={sessionDesc} 
                    onChange={(e) => setSessionDesc(e.target.value)}
                    className="w-full glass-input p-3 rounded-xl text-white text-xs" 
                    placeholder="مثال: تعديل الهيدر، كتابة الأكواد..." 
                  />
                </div>
              </div>
            </div>

            {/* شاشة عرض العداد الرقمي وأزرار التحكم */}
            <div className="text-center py-6 space-y-5 bg-white/5 border border-white/5 rounded-2xl">
              <p className="text-4xl font-mono font-bold text-white tracking-widest">{formatTimer(timeSeconds)}</p>
              
              <div className="flex justify-center gap-3">
                {timerActive ? (
                  <button 
                    onClick={handlePauseTimer}
                    className="p-3.5 rounded-full bg-brandGold text-white hover:opacity-90 shadow-lg shadow-brandGold/20"
                  >
                    <Pause className="h-4.5 w-4.5" />
                  </button>
                ) : (
                  <button 
                    onClick={handleStartTimer}
                    className="p-3.5 rounded-full bg-brandGreen text-white hover:opacity-90 shadow-lg shadow-brandGreen/20"
                  >
                    <Play className="h-4.5 w-4.5" />
                  </button>
                )}
                
                <button 
                  onClick={handleSaveSession}
                  className="p-3.5 rounded-full bg-accent text-white hover:opacity-90 shadow-lg shadow-accent/20"
                  title="حفظ جلسة العمل"
                >
                  <Check className="h-4.5 w-4.5" />
                </button>
                
                <button 
                  onClick={handleResetTimer}
                  className="p-3.5 rounded-full bg-white/10 text-white hover:bg-white/20"
                  title="إعادة تعيين"
                >
                  <RotateCcw className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          </div>

          {/* قائمة جلسات العمل المسجلة والـ Timesheet */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
            <h3 className="text-base font-bold font-cairo text-white">سجلات وجداول ساعات العمل المنتهية</h3>
            
            <div className="overflow-y-auto max-h-[350px] space-y-3">
              {workSessions.map(session => (
                <div key={session.id} className="p-4 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between text-xs transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{session.client}</span>
                      <span className="text-[9px] bg-accent/20 text-accent font-mono px-2 py-0.5 rounded-md">{session.date}</span>
                    </div>
                    <p className="text-gray-400">{session.description}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-mono font-bold text-brandGreen">{Math.round(session.durationMinutes / 60 * 100) / 100} ساعة</span>
                    <button 
                      onClick={() => deleteWorkSession(session.id)}
                      className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {workSessions.length === 0 && (
                <p className="text-center py-12 text-gray-500 font-bold">لم تسجل أي ساعات عمل حتى الآن.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== تبويب 4: مشاركة بوابة العميل ==================== */}
      {activeTab === 'portal' && !selectedInvoice && (
        <div className="max-w-3xl mx-auto glass-panel p-8 rounded-3xl space-y-6 animate-fadeIn">
          <div className="text-center">
            <h3 className="text-lg font-bold font-cairo text-white">توليد تقرير بوابة العميل (Client Share Portal)</h3>
            <p className="text-xs text-gray-400 mt-1">انسخ تقرير تقدم العمل بنقرة واحدة وشاركه مع عملائك عبر منصات التواصل لإظهار الاحترافية الكاملة.</p>
          </div>

          <div className="space-y-4">
            <textarea 
              readOnly 
              rows="12"
              value={generateShareReport()}
              className="w-full glass-input p-4 rounded-xl text-xs font-mono leading-relaxed text-gray-300"
            />
            
            <button 
              onClick={handleCopyReport}
              className="btn-primary w-full p-3.5 rounded-xl font-bold text-xs text-white flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
            >
              {copiedLink ? <CheckCircle className="h-4.5 w-4.5" /> : <Copy className="h-4.5 w-4.5" />}
              {copiedLink ? '✓ تم نسخ التقرير بنجاح!' : 'نسخ التقرير الفوري للذاكرة'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default FreelancerHub;
