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

  // حقول حاسبة التطهير السريعة
  const [profitAmount, setProfitAmount] = useState('');
  const [haramPercent, setHaramPercent] = useState('');
  const [purifyResult, setPurifyResult] = useState(null);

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
              <div className="grid grid-cols-2 gap-4 text-[10px] text-gray-400 pt-2 font-mono">
                <span>نسبة الديون للأصول: {screenResult.debtRatio.toFixed(2)}% (الأقصى 33%)</span>
                <span>نسبة الإيرادات المحرمة: {screenResult.haramRatio.toFixed(2)}% (الأقصى 5%)</span>
              </div>
            </div>
          )}
        </div>

        {/* حاسبة التطهير المالي والامتنان (Salma Calculator) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 h-fit">
          <div className="text-center">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2 justify-center">
              <Percent className="h-5 w-5 text-accent" /> حاسبة تطهير الأرباح المختلطة
            </h3>
            <p className="text-xs text-gray-400">احسب الجزء الربحي الواجب إخراجه للتبرع وتطهير محفظتك الاستثمارية.</p>
          </div>

          <form onSubmit={handleCalculatePurification} className="space-y-4 text-xs">
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">المبلغ الربحي المحقق (ج.م)</label>
              <input type="number" required value={profitAmount} onChange={(e) => setProfitAmount(e.target.value)} className="w-full glass-input p-2.5 rounded-xl font-mono" placeholder="0.00" />
            </div>
            <div>
              <label className="block text-[11px] text-gray-400 mb-1">نسبة الدخل المحرم للسهم (%)</label>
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

      </div>

      {/* المحفظة الاستثمارية للأسهم */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <h3 className="text-lg font-bold font-cairo text-white">محفظتي الاستثمارية الإسلامية ({stocks.length})</h3>
        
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
