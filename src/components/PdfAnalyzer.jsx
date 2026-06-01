import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import { 
  FileText, 
  Upload, 
  Sparkles, 
  Search, 
  Globe, 
  FileWarning, 
  CheckCircle,
  HelpCircle,
  FileCheck
} from 'lucide-react';

function PdfAnalyzer() {
  const store = useLifeStore();
  const settings = store.settings;

  // حالة الملف المرفوع
  const [pdfData, setPdfData] = useState(null);
  const [loadingFile, setLoadingFile] = useState(false);
  const [analysisResult, setAnalysisResult] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  // حالة البحث عن الويب
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState('');
  const [searching, setSearching] = useState(false);

  const handleSelectPDF = async () => {
    if (!window.electronAPI) {
      alert('ميزة قراءة الملفات متاحة فقط في نسخة سطح المكتب.');
      return;
    }
    
    setLoadingFile(true);
    setAnalysisResult('');
    try {
      const result = await window.electronAPI.selectAndParsePDF();
      if (result) {
        setPdfData(result);
      }
    } catch (e) {
      alert(`خطأ أثناء قراءة الملف: ${e.message}`);
    }
    setLoadingFile(false);
  };

  const handleAnalyzeDocument = async (analysisType) => {
    if (!pdfData) return;
    setAnalyzing(true);
    setAnalysisResult('جاري تحليل المستند واستخراج البيانات المطلوبة من قبل الوكيلة "ريم"...');

    try {
      let command = '';
      if (analysisType === 'contract') {
        command = `حلل هذا العقد واستخرج شروط الدفع، البنود التعسفية والخطرة بلون أحمر ⛔، والفرص والامتيازات بلون أخضر ✅، والتوصية النهائية:\n\n${pdfData.text.substring(0, 12000)}`;
      } else if (analysisType === 'invoice') {
        command = `استخرج بيانات هذه الفاتورة: إجمالي المبلغ، ضريبة القيمة المضافة، تاريخ الاستحقاق، والجهة المصدرة:\n\n${pdfData.text.substring(0, 8000)}`;
      } else {
        command = `لخص هذا المستند وأعطني أهم النقاط المستفادة والملخص التنفيذي (TL;DR):\n\n${pdfData.text.substring(0, 12000)}`;
      }

      const response = await askWafaa(command, store);
      setAnalysisResult(response);
    } catch (e) {
      setAnalysisResult(`❌ فشل الاتصال بالوكلاء: ${e.message}`);
    }
    setAnalyzing(false);
  };

  const handleWebSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setSearching(true);
    setSearchResult('جاري البحث في شبكة الويب واستخلاص أحدث النتائج من قبل الوكيلة "ريم"...');

    try {
      const command = `/ابحث في الويب عن: ${searchQuery}`;
      const response = await askWafaa(command, store);
      setSearchResult(response);
    } catch (e) {
      setSearchResult(`❌ فشل البحث: ${e.message}`);
    }
    setSearching(false);
  };

  // دالة مخصصة لتحويل تنسيقات الـ Markdown البسيطة لـ HTML
  const renderAnalysisMarkdown = (text) => {
    if (!text) return '';
    let html = text;
    
    // الأسطر العريضة
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>');
    // القوائم المنقطة
    html = html.replace(/^\s*-\s+(.*)$/gm, '<li class="list-disc mr-5 mb-1 text-gray-300">$1</li>');
    html = html.replace(/^\s*•\s+(.*)$/gm, '<li class="list-disc mr-5 mb-1 text-gray-300">$1</li>');
    // المخاطر والفرص
    html = html.replace(/(⛔.*?$)/gm, '<span class="text-brandRed font-bold">$1</span>');
    html = html.replace(/(✅.*?$)/gm, '<span class="text-brandGreen font-bold">$1</span>');
    
    // العناوين الفرعية
    html = html.replace(/^### (.*)$/gm, '<h4 class="text-xs font-bold text-accent font-cairo mt-3 mb-1">$1</h4>');
    html = html.replace(/^## (.*)$/gm, '<h3 class="text-sm font-bold text-white border-r-2 border-accent pr-2 font-cairo mt-4 mb-2">$1</h3>');

    html = html.split('\n').map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('<li') || trimmed.startsWith('<h') || trimmed.startsWith('<span') || trimmed === '') {
        return line;
      }
      return `<p class="mb-2 leading-relaxed text-gray-200 text-xs">${line}</p>`;
    }).join('\n');

    return <div dangerouslySetInnerHTML={{ __html: html }} className="space-y-1 select-text" />;
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* رأس الصفحة */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white flex items-center gap-2">
            <Search className="h-6 w-6 text-brandPurple" /> الباحثة الذكية وتحليل المستندات (ريم)
          </h2>
          <p className="text-sm text-gray-400">ارفع عقود الفريلانس والفواتير بصيغة PDF لمراجعتها تلقائياً، أو ابحث في الويب عن أحدث أسعار الخدمات.</p>
        </div>
      </div>

      {/* لوحة التحكم الثنائية: ملفات PDF والبحث */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* قسم رفع وتحليل ملفات الـ PDF */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between h-fit">
          <div className="space-y-4">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
              <FileText className="h-5 w-5 text-brandPurple" /> فحص ملفات وعقود الـ PDF
            </h3>
            
            {/* صندوق الرفع الفعلي */}
            {!pdfData ? (
              <div 
                onClick={handleSelectPDF}
                className="border-2 border-dashed border-white/10 hover:border-brandPurple/60 rounded-2xl p-8 text-center cursor-pointer transition-all bg-white/5 flex flex-col items-center justify-center space-y-3"
              >
                <div className="p-4 bg-brandPurple/10 rounded-full text-brandPurple">
                  <Upload className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{loadingFile ? 'جاري قراءة الملف...' : 'اضغط لاختيار ملف PDF من جهازك'}</p>
                  <p className="text-[10px] text-gray-500 mt-1">يتم قراءة الملف وتحليله محلياً وبسرية تامة</p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-brandPurple/20 bg-brandPurple/5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileCheck className="h-8 w-8 text-brandPurple" />
                  <div>
                    <h4 className="text-xs font-bold text-white truncate max-w-xs">{pdfData.fileName}</h4>
                    <span className="text-[10px] text-gray-500 font-mono">عدد الصفحات: {pdfData.numpages}</span>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    setPdfData(null);
                    setAnalysisResult('');
                  }}
                  className="text-[10px] text-brandRed hover:underline font-bold"
                >
                  إزالة الملف
                </button>
              </div>
            )}

            {/* أزرار التحليل الذكية */}
            {pdfData && (
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => handleAnalyzeDocument('contract')}
                  disabled={analyzing}
                  className="p-2.5 rounded-xl border border-brandRed/20 bg-brandRed/5 text-brandRed font-bold text-[10px] hover:bg-brandRed/10 transition-all flex items-center justify-center gap-1"
                >
                  <FileWarning className="h-3.5 w-3.5" /> فحص بنود العقد
                </button>
                <button 
                  onClick={() => handleAnalyzeDocument('invoice')}
                  disabled={analyzing}
                  className="p-2.5 rounded-xl border border-brandGreen/20 bg-brandGreen/5 text-brandGreen font-bold text-[10px] hover:bg-brandGreen/10 transition-all flex items-center justify-center gap-1"
                >
                  <CheckCircle className="h-3.5 w-3.5" /> تفكيك الفاتورة
                </button>
                <button 
                  onClick={() => handleAnalyzeDocument('tldr')}
                  disabled={analyzing}
                  className="p-2.5 rounded-xl border border-brandSky/20 bg-brandSky/5 text-brandSky font-bold text-[10px] hover:bg-brandSky/10 transition-all flex items-center justify-center gap-1"
                >
                  <FileText className="h-3.5 w-3.5" /> تلخيص سريع
                </button>
              </div>
            )}
          </div>

          {analysisResult && (
            <div className="mt-4 p-5 rounded-2xl border border-white/5 bg-black/30 space-y-3 animate-fadeIn">
              <span className="text-[10px] text-brandPurple font-bold block mb-1">نتائج تحليل ريم:</span>
              <div className="max-h-[300px] overflow-y-auto pr-1">
                {renderAnalysisMarkdown(analysisResult)}
              </div>
            </div>
          )}
        </div>

        {/* قسم البحث الفوري عن الويب (Web Search) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between h-fit">
          <div className="space-y-4">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
              <Globe className="h-5 w-5 text-brandSky animate-pulse" /> استقصاء وبحث الويب اللحظي
            </h3>
            <p className="text-xs text-gray-400">ابحث عن أحدث أسعار الخدمات، معلومات تقنية جديدة، أو أخبار الأسهم المالية في الوقت الفعلي.</p>

            <form onSubmit={handleWebSearch} className="flex gap-2">
              <input 
                type="text" 
                required
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 glass-input p-3 rounded-xl text-xs"
                placeholder="ابحث عن: أحدث إصدارات Streamlit، أسعار الأسهم..."
              />
              <button 
                type="submit"
                disabled={searching}
                className="p-3 rounded-xl bg-brandSky text-white hover:opacity-90 shadow-lg shadow-brandSky/20 transition-all disabled:opacity-40"
              >
                <Search className="h-4 w-4" />
              </button>
            </form>
          </div>

          {searchResult && (
            <div className="mt-4 p-5 rounded-2xl border border-white/5 bg-black/30 space-y-3 animate-fadeIn">
              <span className="text-[10px] text-brandSky font-bold block mb-1">نتائج البحث من الويب:</span>
              <div className="max-h-[300px] overflow-y-auto pr-1 select-text">
                {renderAnalysisMarkdown(searchResult)}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default PdfAnalyzer;
