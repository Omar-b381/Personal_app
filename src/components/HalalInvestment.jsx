import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  HelpCircle, 
  TrendingUp, 
  Sparkles,
  ExternalLink,
  ShieldCheck,
  AlertOctagon,
  Percent
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip, 
  Legend 
} from 'recharts';

function HalalInvestment() {
  const { stocks, addStock, deleteStock } = useLifeStore();
  const [showAddForm, setShowAddForm] = useState(false);

  // حقول السهم في المحفظة
  const [stockSymbol, setStockSymbol] = useState('');
  const [stockCompany, setStockCompany] = useState('');
  const [stockShares, setStockShares] = useState('');
  const [stockPrice, setStockPrice] = useState('');
  const [stockStatus, setStockStatus] = useState('pure');

  // حقول حاسبة تصفية الأسهم التفاعلية (AAOIFI Screener)
  const [screenSymbol, setScreenSymbol] = useState('');
  const [screenActivity, setScreenActivity] = useState('halal');
  const [screenDebt, setScreenDebt] = useState('');
  const [screenAssets, setScreenAssets] = useState('');
  const [screenHaramRevenue, setScreenHaramRevenue] = useState('');
  const [screenTotalRevenue, setScreenTotalRevenue] = useState('');
  
  const [screenResult, setScreenResult] = useState(null);

  const [profitAmount, setProfitAmount] = useState('');
  const [haramPercent, setHaramPercent] = useState('');
  const [purifyResult, setPurifyResult] = useState(null);

  // V3: حقول وحاسبات إضافية
  const [rightTab, setRightTab] = useState('purify');
  
  // حاسبة الزكاة
  const [zakatMethod, setZakatMethod] = useState('longTerm');
  
  // محاكي النمو
  const [initAmount, setInitAmount] = useState(10000);
  const [monthlyCont, setMonthlyCont] = useState(1000);
  const [expectedReturn, setExpectedReturn] = useState(10);
  const [durationYears, setDurationYears] = useState(10);

  const getComplianceData = () => {
    let pureVal = 0;
    let mixedVal = 0;
    let haramVal = 0;

    stocks.forEach(s => {
      const val = s.shares * s.price;
      if (s.status === 'pure') pureVal += val;
      else if (s.status === 'mixed') mixedVal += val;
      else if (s.status === 'haram') haramVal += val;
    });

    return [
      { name: 'أسهم نقية حلال', value: pureVal, color: '#10B981' },
      { name: 'أسهم مختلطة', value: mixedVal, color: '#F59E0B' },
      { name: 'أسهم محرمة', value: haramVal, color: '#EF4444' }
    ].filter(item => item.value > 0);
  };

  const getPortfolioScore = () => {
    const totalVal = stocks.reduce((acc, s) => acc + (s.shares * s.price), 0);
    if (totalVal === 0) return 100;
    const pureAndMixedVal = stocks.filter(s => s.status !== 'haram').reduce((acc, s) => acc + (s.shares * s.price), 0);
    return Math.round((pureAndMixedVal / totalVal) * 100);
  };

  const calculateTotalZakat = () => {
    const totalVal = stocks.reduce((acc, s) => acc + (s.shares * s.price), 0);
    if (zakatMethod === 'trading') {
      return totalVal * 0.025;
    } else {
      return totalVal * 0.25 * 0.025;
    }
  };

  const generateProjectionData = () => {
    const data = [];
    let balance = Number(initAmount);
    const rate = expectedReturn / 100 / 12;
    const cont = Number(monthlyCont);

    data.push({ year: 'البدء', balance: Math.round(balance) });

    for (let yr = 1; yr <= durationYears; yr++) {
      for (let mo = 1; mo <= 12; mo++) {
        balance = (balance + cont) * (1 + rate);
      }
      data.push({ year: `${yr}س`, balance: Math.round(balance) });
    }
    return data;
  };

  const handleAddStock = (e) => {
    e.preventDefault();
    if (!stockSymbol || !stockShares || !stockPrice) return;

    addStock({
      symbol: stockSymbol.toUpperCase(),
      company: stockCompany || stockSymbol.toUpperCase(),
      shares: Number(stockShares),
      price: Number(stockPrice),
      status: stockStatus // 'pure', 'mixed', 'haram'
    });

    setStockSymbol('');
    setStockCompany('');
    setStockShares('');
    setStockPrice('');
    setStockStatus('pure');
    setShowAddForm(false);
  };

  const handleScreenStock = (e) => {
    e.preventDefault();
    if (!screenSymbol || !screenAssets || !screenDebt || !screenTotalRevenue || !screenHaramRevenue) return;

    const assetsVal = Number(screenAssets);
    const debtVal = Number(screenDebt);
    const revenueVal = Number(screenTotalRevenue);
    const haramVal = Number(screenHaramRevenue);

    // حساب النسب المئوية وفق معايير AAOIFI
    const debtRatio = (debtVal / assetsVal) * 100;
    const haramRatio = (haramVal / revenueVal) * 100;

    let verdict = 'pure';
    let details = '';

    if (screenActivity === 'haram') {
      verdict = 'haram';
      details = 'نشاط الشركة الأساسي غير متوافق مع الشريعة الإسلامية.';
    } else if (debtRatio > 33) {
      verdict = 'haram';
      details = `تجاوزت الشركة نسبة الديون المقبولة شرعاً (${debtRatio.toFixed(1)}% من الأصول، والحد الأقصى هو 33%).`;
    } else if (haramRatio > 5) {
      verdict = 'haram';
      details = `تجاوزت الشركة نسبة الإيرادات المحرمة العارضة (${haramRatio.toFixed(1)}% من الإيرادات، والحد الأقصى هو 5%).`;
    } else if (haramRatio > 0) {
      verdict = 'mixed';
      details = `سهم مختلط جائز الاستثمار فيه بشرط التطهير. نسبة الدخل المحرم هي ${haramRatio.toFixed(2)}%، ونسبة الديون هي ${debtRatio.toFixed(1)}% (متوافقة).`;
    } else {
      verdict = 'pure';
      details = `سهم نقي متوافق تماماً مع الضوابط الشرعية لـ AAOIFI. الديون: ${debtRatio.toFixed(1)}%، الدخل المحرم: 0%.`;
    }

    setScreenResult({
      symbol: screenSymbol.toUpperCase(),
      verdict,
      debtRatio,
      haramRatio,
      details
    });
  };

  const handleCalculatePurification = (e) => {
    e.preventDefault();
    if (!profitAmount || !haramPercent) return;
    
    const profit = Number(profitAmount);
    const percent = Number(haramPercent);
    const amountToPurify = (profit * percent) / 100;

    setPurifyResult({
      amount: amountToPurify,
      profit,
      percent
    });
  };

  const getVerdictLabel = (verdict) => {
    switch (verdict) {
      case 'pure': return { text: 'سهم نقي حلال', color: 'text-brandGreen bg-brandGreen/10 border-brandGreen/20' };
      case 'mixed': return { text: 'مختلط (يحتاج تطهير)', color: 'text-brandGold bg-brandGold/10 border-brandGold/20' };
      case 'haram': return { text: 'سهم غير جائز (حرام)', color: 'text-brandRed bg-brandRed/10 border-brandRed/20' };
      default: return { text: 'غير محدد', color: 'bg-white/5 text-white' };
    }
  };

  const resourceLinks = [
    { name: 'هيئة المحاسبة والمراجعة (AAOIFI)', desc: 'المعايير والضوابط المالية الإسلامية الرسمية.', url: 'https://aaoifi.com' },
    { name: 'منصة Zoya Finance', desc: 'تطبيق رائد لفحص شرعية الأسهم العالمية والأمريكية.', url: 'https://zoya.finance' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* رأس الصفحة */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-brandGreen" /> مستشار الاستثمار الحلال (سلمى)
          </h2>
          <p className="text-sm text-gray-400">راجع توافق أسهم محفظتك الاستثمارية مع ضوابط الشريعة الإسلامية واحسب التطهير المالي بسهولة.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> إضافة سهم للمحفظة
        </button>
      </div>

      {/* نموذج إضافة سهم للمحفظة */}
      {showAddForm && (
        <form onSubmit={handleAddStock} className="glass-panel p-6 rounded-2xl space-y-4 max-w-2xl animate-fadeIn">
          <h3 className="text-lg font-bold font-cairo text-white">إضافة سهم للمحفظة</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">رمز السهم (Symbol) *</label>
              <input type="text" required value={stockSymbol} onChange={(e) => setStockSymbol(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="مثال: AAPL, AMD..." />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">اسم الشركة</label>
              <input type="text" value={stockCompany} onChange={(e) => setStockCompany(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="اسم الشركة" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">عدد الأسهم المملوكة *</label>
              <input type="number" required value={stockShares} onChange={(e) => setStockShares(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">سعر الشراء الحالي (ج.م / دولار) *</label>
              <input type="number" required value={stockPrice} onChange={(e) => setStockPrice(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0.00" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 mb-1">حالة التوافق الشرعي</label>
              <select value={stockStatus} onChange={(e) => setStockStatus(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs">
                <option value="pure">سهم نقي (حلال بالكامل)</option>
                <option value="mixed">سهم مختلط (يحتاج تطهير)</option>
                <option value="haram">سهم محرم (تجنبه)</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 text-xs">
            <button type="button" onClick={() => setShowAddForm(false)} className="text-gray-400 px-4 py-2">إلغاء</button>
            <button type="submit" className="btn-accent px-6 py-2 rounded-xl text-white font-bold">حفظ في المحفظة</button>
          </div>
        </form>
      )}

      {/* حاسبة فحص توافق الأسهم حلال/حرام (AAOIFI Screener) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* أداة فحص السهم */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6">
          <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-accent animate-pulse" /> حاسبة فحص توافق السهم (AAOIFI Validator)
          </h3>
          <p className="text-xs text-gray-400">أدخل البيانات المالية للسهم من تقريره السنوي لحساب توافقه مع الضوابط الإسلامية تلقائياً.</p>

          <form onSubmit={handleScreenStock} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">رمز السهم المراد فحصه</label>
              <input type="text" required value={screenSymbol} onChange={(e) => setScreenSymbol(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="مثال: TSLA" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">طبيعة نشاط الشركة التجاري</label>
              <select value={screenActivity} onChange={(e) => setScreenActivity(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs">
                <option value="halal">نشاط حلال (تكنولوجيا، رعاية صحية، عقارات، أغذية حلال...)</option>
                <option value="haram">نشاط محرم (ربا، خنزير، مسكرات، قمار، أسلحة محرمة...)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">إجمالي ديون الشركة (Total Debt)</label>
              <input type="number" required value={screenDebt} onChange={(e) => setScreenDebt(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">إجمالي الأصول (Total Assets)</label>
              <input type="number" required value={screenAssets} onChange={(e) => setScreenAssets(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الإيرادات المحرمة / الفوائد العارضة</label>
              <input type="number" required value={screenHaramRevenue} onChange={(e) => setScreenHaramRevenue(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">إجمالي إيرادات الشركة (Total Revenue)</label>
              <input type="number" required value={screenTotalRevenue} onChange={(e) => setScreenTotalRevenue(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" placeholder="0" />
            </div>

            <button type="submit" className="btn-accent p-3 rounded-xl font-bold text-xs text-white md:col-span-2">تحليل سهم الشركة فورا 📊</button>
          </form>

          {screenResult && (
            <div className={`p-5 rounded-2xl border text-xs space-y-3 animate-fadeIn ${
              screenResult.verdict === 'pure' ? 'bg-brandGreen/5 border-brandGreen/25 text-brandGreen' 
              : screenResult.verdict === 'mixed' ? 'bg-brandGold/5 border-brandGold/25 text-brandGold' 
              : 'bg-brandRed/5 border-brandRed/25 text-brandRed'
            }`}>
              <div className="flex justify-between items-center border-b border-white/5 pb-2">
                <span className="font-bold text-sm">نتائج فحص سهم: {screenResult.symbol}</span>
                <span className="font-bold font-mono">
                  {screenResult.verdict === 'pure' ? '✅ نقي وحلال' 
                   : screenResult.verdict === 'mixed' ? '⚠️ مختلط ويحتاج تطهير' 
                   : '❌ محرم وتجنبه'}
                </span>
              </div>
              <p className="leading-relaxed text-gray-300">{screenResult.details}</p>
              <div className="grid grid-cols-2 gap-4 text-[10px] text-gray-400 pt-2 font-mono" style={{ direction: 'ltr' }}>
                <span>نسبة الديون للأصول: {screenResult.debtRatio.toFixed(2)}% (الأقصى 33%)</span>
                <span>نسبة الإيرادات المحرمة: {screenResult.haramRatio.toFixed(2)}% (الأقصى 5%)</span>
              </div>
            </div>
          )}
        </div>

        {/* V3: لوحة الحاسبات والمحاكاة الذكية (Multi-tab panel) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 h-fit text-right" dir="rtl">
          {/* أزرار التبويبات المصغرة */}
          <div className="flex border-b border-white/5 pb-2 justify-between">
            <button 
              type="button"
              onClick={() => setRightTab('purify')} 
              className={`text-[11px] font-bold font-cairo pb-1 ${rightTab === 'purify' ? 'text-accent border-b-2 border-accent font-extrabold' : 'text-gray-400 hover:text-white'}`}
            >
              تطهير الأرباح
            </button>
            <button 
              type="button"
              onClick={() => setRightTab('zakat')} 
              className={`text-[11px] font-bold font-cairo pb-1 ${rightTab === 'zakat' ? 'text-accent border-b-2 border-accent font-extrabold' : 'text-gray-400 hover:text-white'}`}
            >
              زكاة المحفظة
            </button>
            <button 
              type="button"
              onClick={() => setRightTab('project')} 
              className={`text-[11px] font-bold font-cairo pb-1 ${rightTab === 'project' ? 'text-accent border-b-2 border-accent font-extrabold' : 'text-gray-400 hover:text-white'}`}
            >
              محاكاة النمو
            </button>
          </div>

          {/* التبويب الأول: التطهير المالي */}
          {rightTab === 'purify' && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-[11px] text-gray-400">احسب الجزء الربحي الواجب إخراجه للتبرع وتطهير محفظتك الاستثمارية.</p>
              <form onSubmit={handleCalculatePurification} className="space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">المبلغ الربحي المحقق (ج.م)</label>
                  <input type="number" required value={profitAmount} onChange={(e) => setProfitAmount(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">نسبة الدخل المحرم للسهم (%)</label>
                  <input type="number" step="0.01" required value={haramPercent} onChange={(e) => setHaramPercent(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono" placeholder="مثال: 2.5" />
                </div>
                <button type="submit" className="btn-primary w-full p-2.5 rounded-xl text-white font-bold">احسب التطهير الواجب إخراجه</button>
              </form>

              {purifyResult && (
                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center text-xs space-y-2 animate-fadeIn">
                  <span className="text-[10px] text-gray-400">مبلغ التطهير الواجب إخراجه للأعمال الخيرية:</span>
                  <p className="text-lg font-bold font-mono text-brandGold">{purifyResult.amount.toFixed(2)} ج.م</p>
                  <p className="text-[9px] text-gray-500 italic">بناءً على ربح {purifyResult.profit} ج.م ونسبة تطهير {purifyResult.percent}%</p>
                </div>
              )}
            </div>
          )}

          {/* التبويب الثاني: حاسبة زكاة الأسهم */}
          {rightTab === 'zakat' && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-[11px] text-gray-400">احسب الزكاة السنوية المفروضة على أسهم محفظتك وفقاً لمعايير الهيئة الشرعية.</p>
              
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 mb-1">نية الاستثمار والامتلاك</label>
                  <select 
                    value={zakatMethod} 
                    onChange={(e) => setZakatMethod(e.target.value)} 
                    className="w-full glass-input p-2.5 rounded-xl text-xs"
                  >
                    <option value="longTerm">استثمار طويل المدى (زكاة على 25% من قيمة السهم)</option>
                    <option value="trading">مضاربة وتجارة سريعة (زكاة على كامل القيمة السوقية)</option>
                  </select>
                </div>

                <div className="p-4 rounded-xl bg-white/5 border border-white/5 text-center space-y-2">
                  <span className="text-[10px] text-gray-400">إجمالي الزكاة المستحقة على المحفظة:</span>
                  <p className="text-lg font-bold font-mono text-brandGreen">
                    {calculateTotalZakat().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ج.م
                  </p>
                  <p className="text-[9px] text-gray-500 italic">
                    تم حسابها بنسبة 2.5% على وعاء الزكاة المحدد للمحفظة.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* التبويب الثالث: محاكي النمو التراكمي */}
          {rightTab === 'project' && (
            <div className="space-y-4 animate-fadeIn">
              <p className="text-[11px] text-gray-400">محاكي الأرباح المركبة والنمو طويل الأجل لمدخراتك الاستثمارية.</p>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 mb-1">المبلغ المبدئي</label>
                  <input type="number" value={initAmount} onChange={(e) => setInitAmount(e.target.value)} className="w-full glass-input p-2 rounded-lg font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 mb-1">الادخار الشهري</label>
                  <input type="number" value={monthlyCont} onChange={(e) => setMonthlyCont(e.target.value)} className="w-full glass-input p-2 rounded-lg font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 mb-1">العائد السنوي (%)</label>
                  <input type="number" value={expectedReturn} onChange={(e) => setExpectedReturn(e.target.value)} className="w-full glass-input p-2 rounded-lg font-mono text-xs" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-gray-400 mb-1">المدة (سنوات)</label>
                  <input type="number" value={durationYears} onChange={(e) => setDurationYears(e.target.value)} className="w-full glass-input p-2 rounded-lg font-mono text-xs" />
                </div>
              </div>

              {/* مخطط الخط البياني الصغير للنمو */}
              <div className="h-28 w-full mt-2" style={{ direction: 'ltr' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={generateProjectionData()}>
                    <XAxis dataKey="year" stroke="#4B5563" fontSize={8} tickLine={false} />
                    <ChartTooltip 
                      contentStyle={{ backgroundColor: '#0F1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                      labelStyle={{ fontSize: '8px', color: '#9CA3AF' }}
                      itemStyle={{ color: '#10B981', fontSize: '9px' }}
                    />
                    <Line type="monotone" dataKey="balance" stroke="#10B981" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* المحفظة الاستثمارية للأسهم */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <div className="flex justify-between items-center border-b border-white/5 pb-3">
          <h3 className="text-lg font-bold font-cairo text-white">محفظتي الاستثمارية الإسلامية ({stocks.length})</h3>
        </div>

        {/* V3: لوحة مؤشرات المحفظة البصرية */}
        {stocks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/5 p-5 rounded-2xl border border-white/5 text-right" dir="rtl">
            {/* مؤشر التوافق العام */}
            <div className="flex flex-col justify-center items-center text-center p-4">
              <span className="text-xs font-bold text-gray-400 mb-2">معدل توافق المحفظة الشرعي</span>
              <div className="relative flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="transparent" />
                  <circle cx="48" cy="48" r="40" stroke="#10B981" strokeWidth="8" fill="transparent"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - getPortfolioScore() / 100)}
                    className="transition-all duration-500"
                  />
                </svg>
                <span className="absolute text-xl font-bold font-mono text-white">{getPortfolioScore()}%</span>
              </div>
              <p className="text-[10px] text-gray-400 mt-3">من إجمالي أصول المحفظة يتوافق مع الضوابط الشرعية.</p>
            </div>

            {/* رسم بياني دائري لتوزيع الأصول */}
            <div className="md:col-span-2 h-44 flex items-center justify-center">
              <div className="w-1/2 h-full" style={{ direction: 'ltr' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={getComplianceData()}
                      cx="50%"
                      cy="50%"
                      innerRadius={30}
                      outerRadius={45}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {getComplianceData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip 
                      contentStyle={{ backgroundColor: '#0F1117', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff', fontSize: '10px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-1/2 space-y-2 text-right">
                {getComplianceData().map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 justify-end text-[10px]">
                    <span className="text-gray-300 font-bold font-mono">{item.value.toLocaleString()} ج.م</span>
                    <span className="text-gray-400 font-semibold">{item.name}</span>
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-white/5 text-gray-400 font-bold">
                <th className="pb-3 pt-2">الرمز</th>
                <th className="pb-3 pt-2">الشركة</th>
                <th className="pb-3 pt-2">الأسهم المملوكة</th>
                <th className="pb-3 pt-2">سعر الشراء</th>
                <th className="pb-3 pt-2">إجمالي القيمة</th>
                <th className="pb-3 pt-2">الحالة الشرعية</th>
                <th className="pb-3 pt-2 text-left pl-4">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {stocks.map(s => {
                const totalVal = s.shares * s.price;
                const statusDetails = getVerdictLabel(s.status);
                return (
                  <tr key={s.id} className="hover:bg-white/5 transition-all">
                    <td className="py-3.5 font-bold font-mono text-white">{s.symbol}</td>
                    <td className="py-3.5 text-gray-300 font-semibold">{s.company}</td>
                    <td className="py-3.5 font-mono text-gray-400">{s.shares}</td>
                    <td className="py-3.5 font-mono text-gray-400">{s.price.toLocaleString()}</td>
                    <td className="py-3.5 font-mono font-bold text-accent">{totalVal.toLocaleString()}</td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-md font-bold text-[10px] ${statusDetails.color}`}>
                        {statusDetails.text}
                      </span>
                    </td>
                    <td className="py-3.5 text-left pl-4">
                      <button 
                        onClick={() => deleteStock(s.id)}
                        className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {stocks.length === 0 && (
            <p className="text-center py-8 text-gray-500">المحفظة فارغة حالياً. أضف أسهمك لتدقيقها وحساب قيمتها.</p>
          )}
        </div>
      </div>

      {/* موارد إضافية */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <h3 className="text-lg font-bold font-cairo text-white">مصادر وموارد الاستثمار الحلال</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resourceLinks.map((res, idx) => (
            <div 
              key={idx}
              onClick={() => window.electronAPI && window.electronAPI.openExternal(res.url)}
              className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-accent/40 cursor-pointer flex justify-between items-center transition-all"
            >
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1">
                  {res.name}
                </h4>
                <p className="text-[10px] text-gray-400 mt-1">{res.desc}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-gray-500" />
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default HalalInvestment;
