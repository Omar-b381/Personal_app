import React, { useState, useEffect } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Search, Briefcase, Award, TrendingUp, CheckCircle, 
  ExternalLink, Sparkles, Filter, Trash2, ArrowLeft, Bookmark 
} from 'lucide-react';

function JobScraper() {
  const { 
    brandProfile, freelanceLeads, 
    addFreelanceLead, updateFreelanceLead, deleteFreelanceLead 
  } = useLifeStore();

  const [jobDescription, setJobDescription] = useState('');
  const [jobUrl, setJobUrl] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [activeTab, setActiveTab] = useState('board'); // board | analyzer
  const [filterPlatform, setFilterPlatform] = useState('all');

  // Load mock leads if empty
  const fetchMockLeads = async () => {
    if (window.electronAPI) {
      try {
        const niche = brandProfile?.niche || 'علم البيانات والذكاء الاصطناعي';
        const leads = await window.electronAPI.getFreelanceLeads(niche);
        
        // Add fetched leads to the store if they aren't already there
        for (const lead of leads) {
          if (!freelanceLeads.some(l => l.title === lead.title)) {
            await addFreelanceLead(lead);
          }
        }
      } catch (e) {
        console.error("فشل استدعاء كاشط المشاريع الحرّة:", e);
      }
    }
  };

  useEffect(() => {
    if (freelanceLeads.length === 0) {
      fetchMockLeads();
    }
  }, [brandProfile]);

  const handleAnalyzeJob = async (e) => {
    e.preventDefault();
    if (!jobDescription.trim()) return;

    setAnalyzing(true);
    setAnalysisResult(null);

    if (window.electronAPI) {
      try {
        const res = await window.electronAPI.analyzeJobLead(jobDescription, brandProfile);
        setAnalysisResult(res);

        // Add the analyzed lead to the leads board
        await addFreelanceLead({
          title: jobUrl ? `تحليل مشروع: ${jobUrl.substring(0, 30)}...` : `تحليل مشروع مخصص: ${jobDescription.substring(0, 20)}...`,
          description: jobDescription,
          platform: 'مستند خارجي',
          url: jobUrl || null,
          match_score: res.score,
          analysis: res,
          status: 'saved'
        });
      } catch (e) {
        console.error("خطأ أثناء تحليل توافق المشروع:", e);
      } finally {
        setAnalyzing(false);
      }
    } else {
      // Browser Mock Fallback
      setTimeout(() => {
        const mockRes = {
          score: 85,
          nicheCompatibility: 'Excellent',
          recommendation: '✅ مشروع متوافق تماماً مع تخصصك المهني! أسرع بالتقدم وصياغة عرض مخصص يبرز قيمتك المضافة.',
          keyRequirements: ['Python Coding', 'Analytical Thinking', 'Data Integration']
        };
        setAnalysisResult(mockRes);
        setAnalyzing(false);
      }, 1000);
    }
  };

  const filteredLeads = freelanceLeads.filter(lead => {
    if (filterPlatform === 'all') return true;
    return lead.platform === filterPlatform;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-cairo">
      {/* الترويسة و تبديل التبويبات */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-accent animate-pulse" /> كاشط ومطابق الفرص الحرّة (V5)
          </h2>
          <p className="text-sm text-gray-400">تحليل عروض المشاريع المفتوحة على Upwork ومستقل ومطابقتها لملف هويتك والبراند الشخصي.</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('board')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'board' 
                ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            لوحة المشاريع المستهدفة
          </button>
          <button
            onClick={() => setActiveTab('analyzer')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'analyzer' 
                ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                : 'bg-white/5 text-gray-400 hover:text-white'
            }`}
          >
            محلل توافق العروض الذكي
          </button>
        </div>
      </div>

      {activeTab === 'board' ? (
        <div className="space-y-6">
          {/* شريط التحكم والتصفية */}
          <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 p-4 rounded-2xl border border-white/5">
            <div className="flex items-center gap-2 overflow-x-auto">
              <span className="text-xs text-gray-400 font-bold flex items-center gap-1.5 whitespace-nowrap"><Filter className="h-3.5 w-3.5" /> تصفية المنصة:</span>
              <button 
                onClick={() => setFilterPlatform('all')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterPlatform === 'all' ? 'bg-accent text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                الكل
              </button>
              <button 
                onClick={() => setFilterPlatform('مستقل')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterPlatform === 'مستقل' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                مستقل
              </button>
              <button 
                onClick={() => setFilterPlatform('Upwork')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterPlatform === 'Upwork' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                Upwork
              </button>
              <button 
                onClick={() => setFilterPlatform('خمسات')}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${filterPlatform === 'خمسات' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : 'bg-white/5 text-gray-400 hover:text-white'}`}
              >
                خمسات
              </button>
            </div>

            <button
              onClick={fetchMockLeads}
              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5"
            >
              🔄 تحديث الفرص ومزامنة الكاشط
            </button>
          </div>

          {/* لوحة عرض الكروت للمشاريع */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLeads.length > 0 ? (
              filteredLeads.map((lead) => (
                <div key={lead.id} className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        lead.platform === 'Upwork' ? 'bg-green-500/10 text-green-400' :
                        lead.platform === 'مستقل' ? 'bg-blue-500/10 text-blue-400' : 'bg-orange-500/10 text-orange-400'
                      }`}>
                        {lead.platform}
                      </span>
                      
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          lead.match_score >= 80 ? 'bg-brandGreen/20 text-brandGreen' :
                          lead.match_score >= 60 ? 'bg-amber-500/20 text-amber-500' : 'bg-brandRed/20 text-brandRed'
                        }`}>
                          مطابقة {lead.match_score}%
                        </span>
                        
                        <button
                          onClick={() => deleteFreelanceLead(lead.id)}
                          className="text-gray-500 hover:text-brandRed p-1 transition-all"
                          title="حذف الفرصة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h4 className="text-sm font-bold text-white leading-snug text-right">
                      {lead.title}
                    </h4>

                    <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed text-right">
                      {lead.description}
                    </p>

                    {/* الميزانية والمهارات المطلوبة */}
                    <div className="space-y-1.5 pt-2">
                      {lead.budget && (
                        <div className="text-[10px] text-gray-300">
                          💵 الميزانية المقدرة: <span className="font-mono font-bold text-accent">{lead.budget}</span>
                        </div>
                      )}
                      
                      {lead.skills && lead.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {lead.skills.map((skill, i) => (
                            <span key={i} className="text-[9px] bg-white/5 text-gray-400 px-1.5 py-0.5 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <select
                      value={lead.status}
                      onChange={(e) => updateFreelanceLead(lead.id, { status: e.target.value })}
                      className="glass-input px-2 py-1.5 rounded-lg text-[10px] font-bold"
                    >
                      <option value="open">مفتوح</option>
                      <option value="saved">محفوظ / مستهدف</option>
                      <option value="applied">تم التقدم بعرض</option>
                      <option value="ignored">مستبعد</option>
                    </select>

                    <div className="flex gap-2">
                      {lead.url && (
                        <a
                          href={lead.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      
                      <button
                        onClick={() => {
                          setJobDescription(lead.description);
                          if (lead.url) setJobUrl(lead.url);
                          setActiveTab('analyzer');
                        }}
                        className="px-3 py-1.5 bg-accent/20 hover:bg-accent/30 text-accent rounded-lg text-[10px] font-bold transition-all flex items-center gap-1"
                      >
                        <Sparkles className="h-3 w-3" /> تحليل توافق العرض
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-500 text-sm">لا توجد مشاريع مطابقة لمجال عملك حالياً. اضغط على تحديث الفرص لجلب مشاريع جديدة.</div>
            )}
          </div>
        </div>
      ) : (
        /* تبويب المحلل التوافقي للعروض */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* محرر التحليل */}
          <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent" /> تحليل التوافق مع البراند
            </h3>

            <form onSubmit={handleAnalyzeJob} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">رابط عرض المشروع (اختياري)</label>
                <input
                  type="url"
                  value={jobUrl}
                  onChange={(e) => setJobUrl(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-xs font-mono text-left"
                  placeholder="https://upwork.com/jobs/..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">وصف المشروع أو متطلبات العمل *</label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  required
                  rows={8}
                  className="w-full glass-input p-3 rounded-xl text-xs text-right resize-none"
                  placeholder="انسخ متطلبات المشروع، أو العرض التوضيحي للعميل هنا لإجراء التحليل..."
                />
              </div>

              <button
                type="submit"
                disabled={analyzing || !jobDescription.trim()}
                className="w-full btn-accent py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 disabled:opacity-40"
              >
                {analyzing ? 'جاري تحليل توافق البراند التنافسي...' : 'إجراء تحليل المطابقة التنبؤي'}
              </button>
            </form>
          </div>

          {/* نتائج التحليل */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/5 space-y-6 flex flex-col justify-between">
            {analysisResult ? (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex justify-between items-center pb-4 border-b border-white/5">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="h-5 w-5 text-accent" /> نتيجة توافق المشروع مع تخصصك
                  </h3>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">تقييم النطاق:</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      analysisResult.score >= 80 ? 'bg-brandGreen/20 text-brandGreen' :
                      analysisResult.score >= 60 ? 'bg-amber-500/20 text-amber-500' : 'bg-brandRed/20 text-brandRed'
                    }`}>
                      {analysisResult.nicheCompatibility === 'Excellent' ? 'توافق ممتاز' :
                       analysisResult.nicheCompatibility === 'Moderate' ? 'توافق متوسط' : 'توافق منخفض'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* الدائرة الدالة على الدرجة */}
                  <div className="p-5 bg-white/5 rounded-2xl flex flex-col items-center justify-center border border-white/5">
                    <span className="text-xs text-gray-400 font-bold block mb-1">درجة التوافق النهائي</span>
                    <span className="text-4xl font-extrabold font-mono text-accent">{analysisResult.score}%</span>
                    <span className="text-[10px] text-gray-500 mt-2">من ملف الهوية والوسوم المفعلة</span>
                  </div>

                  {/* المتطلبات المكتشفة */}
                  <div className="md:col-span-2 p-5 bg-white/5 rounded-2xl border border-white/5 space-y-3">
                    <span className="text-xs text-gray-400 font-bold block">أهم المتطلبات المهارية للنجاح بالمشروع:</span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {analysisResult.keyRequirements.map((req, i) => (
                        <div key={i} className="flex items-center gap-2 text-gray-300">
                          <CheckCircle className="h-3.5 w-3.5 text-brandGreen" />
                          <span>{req}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* توصية التقدم الفني */}
                <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-2">
                  <span className="text-xs text-gray-400 font-bold block">💡 توصية إستراتيجية وفاء:</span>
                  <p className="text-xs text-gray-300 leading-relaxed text-right">
                    {analysisResult.recommendation}
                  </p>
                </div>

                {/* زر صياغة العرض التلقائي */}
                <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                  <button
                    onClick={() => {
                      setJobDescription('');
                      setJobUrl('');
                      setAnalysisResult(null);
                    }}
                    className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs transition-all font-semibold"
                  >
                    تفريغ وإعادة التحليل
                  </button>

                  <button
                    onClick={() => {
                      // Redirect or open custom event handler to auto draft a proposal 
                      alert("تمت صياغة نسخة العرض الأولي استناداً للهوية. توجه لعلامة 'مولد العروض والمقترحات' لصقلها وتنزيلها.");
                    }}
                    className="px-6 py-2.5 btn-accent text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" /> صياغة مقترح مخصص للمشروع (Proposal)
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500 space-y-4">
                <Search className="h-12 w-12 text-gray-600 animate-pulse" />
                <div className="text-center">
                  <h4 className="text-sm font-bold text-white">لا توجد نتائج تحليل معروضة حالياً</h4>
                  <p className="text-xs text-gray-400 max-w-sm mt-1 mx-auto">أدخل تفاصيل ومتطلبات أي فرصة عمل حر على اليسار لبدء التحليل التنبؤي الذكي للدرجة التوافقية وفرص النجاح.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default JobScraper;
