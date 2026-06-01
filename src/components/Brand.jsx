import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import { 
  Sparkles, 
  Save, 
  Plus, 
  Calendar, 
  ExternalLink, 
  Share2, 
  PenTool, 
  BookOpen, 
  BarChart, 
  Trash2 
} from 'lucide-react';

function Brand() {
  const { brandProfile, updateBrandProfile, contentItems, addContentItem, deleteContentItem, updateContentItem } = useLifeStore();
  const store = useLifeStore();

  const [editMode, setEditMode] = useState(false);
  const [profileName, setProfileName] = useState(brandProfile.name || '');
  const [profileNiche, setProfileNiche] = useState(brandProfile.niche || '');
  const [profileAudience, setProfileAudience] = useState(brandProfile.target_audience || '');
  const [profileValProp, setProfileValProp] = useState(brandProfile.value_proposition || '');
  const [newPillar, setNewPillar] = useState('');
  const [pillars, setPillars] = useState(brandProfile.content_pillars || []);

  // حقول كاتب المحتوى الذكي بالذكاء الاصطناعي (AI Writer)
  const [aiTopic, setAiTopic] = useState('');
  const [aiPlatform, setAiPlatform] = useState('LinkedIn');
  const [writingAi, setWritingAi] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [generatedTitle, setGeneratedTitle] = useState('');

  // حقول إضافة منشور يدوي
  const [showAddForm, setShowAddForm] = useState(false);
  const [manualTitle, setManualTitle] = useState('');
  const [manualPlatform, setManualPlatform] = useState('LinkedIn');
  const [manualText, setManualText] = useState('');
  const [manualPillar, setManualPillar] = useState('');
  const [manualSchedule, setManualSchedule] = useState('');

  // حقول تعديل وعرض المسودة (Modal)
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalTitle, setModalTitle] = useState('');
  const [modalText, setModalText] = useState('');
  const [modalPlatform, setModalPlatform] = useState('LinkedIn');
  const [modalSchedule, setModalSchedule] = useState('');
  const [modalCopied, setModalCopied] = useState(false);

  const handleOpenItemForEdit = (item) => {
    setSelectedItem(item);
    setModalTitle(item.title);
    setModalText(item.content_text);
    setModalPlatform(item.platform);
    setModalSchedule(item.scheduled_date ? item.scheduled_date.substring(0, 16) : '');
    setModalCopied(false);
  };

  const handleSaveModalItem = (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    updateContentItem(selectedItem.id, {
      title: modalTitle,
      content_text: modalText,
      platform: modalPlatform,
      scheduled_date: modalSchedule ? new Date(modalSchedule).toISOString() : new Date().toISOString()
    });
    setSelectedItem(null);
    alert('تم تحديث المنشور بنجاح! 💾');
  };

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    alert('تم نسخ نص المنشور بنجاح! 📋');
  };

  const handleSaveProfile = () => {
    updateBrandProfile({
      name: profileName,
      niche: profileNiche,
      target_audience: profileAudience,
      value_proposition: profileValProp,
      content_pillars: pillars
    });
    setEditMode(false);
  };

  const handleAddPillar = () => {
    if (!newPillar.trim()) return;
    const updated = [...pillars, newPillar.trim()];
    setPillars(updated);
    setNewPillar('');
  };

  const handleRemovePillar = (idx) => {
    const updated = pillars.filter((_, i) => i !== idx);
    setPillars(updated);
  };

  const handleWriteWithAi = async () => {
    if (!aiTopic.trim()) return;
    setWritingAi(true);
    setGeneratedText('جاري صياغة المحتوى الذكي بأسلوب "وفاء"... يرجى الانتظار.');
    
    try {
      const command = `/بوست ${aiPlatform}: ${aiTopic}`;
      const response = await askWafaa(command, store);
      setGeneratedText(response);
      setGeneratedTitle(`منشور ذكي عن: ${aiTopic.substring(0, 25)}...`);
    } catch (error) {
      setGeneratedText(`❌ فشل الاتصال بالذكاء الاصطناعي: ${error.message}`);
    }
    setWritingAi(false);
  };

  const handleSaveGeneratedToCalendar = () => {
    if (!generatedText) return;
    addContentItem({
      title: generatedTitle || 'منشور ذكي غير معنون',
      platform: aiPlatform,
      content_text: generatedText,
      status: 'draft',
      ai_generated: true,
      scheduled_date: new Date().toISOString(),
      content_pillar: pillars[0] || 'عام'
    });
    alert('تم حفظ المسودة بنجاح في تقويم المحتوى الخاص بك!');
    setGeneratedText('');
    setAiTopic('');
  };

  const handleAddManualItem = (e) => {
    e.preventDefault();
    if (!manualTitle || !manualText) return;

    addContentItem({
      title: manualTitle,
      platform: manualPlatform,
      content_text: manualText,
      status: 'scheduled',
      scheduled_date: manualSchedule || new Date().toISOString(),
      content_pillar: manualPillar,
      ai_generated: false
    });

    setManualTitle('');
    setManualText('');
    setManualPillar('');
    setManualSchedule('');
    setShowAddForm(false);
  };

  const togglePublishStatus = (item) => {
    const nextStatus = item.status === 'published' ? 'scheduled' : 'published';
    updateContentItem(item.id, { 
      status: nextStatus,
      published_url: nextStatus === 'published' ? 'https://linkedin.com' : '' 
    });
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* الترويسة العليا */}
      <div>
        <h2 className="text-2xl font-bold font-cairo text-white">مركز البراند الشخصي وصناعة المحتوى</h2>
        <p className="text-sm text-gray-400">حدد هويتك المهنية، وانشر محتوى استراتيجياً يجذب العملاء، وتابع تقويم النشر الخاص بك.</p>
      </div>

      {/* لوحتين رئيسيتين: ملف البراند الشخصي والكاتب الذكي */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* ملف البراند الشخصي (Personal Brand Profile) */}
        <div className="glass-panel p-6 rounded-3xl space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-4">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-accent" /> الهوية والبراند المهني
            </h3>
            <button 
              onClick={() => {
                if (editMode) handleSaveProfile();
                else setEditMode(true);
              }}
              className="text-xs font-bold bg-white/5 border border-white/10 hover:border-accent p-2 rounded-xl flex items-center gap-1 text-gray-300 hover:text-white"
            >
              {editMode ? <Save className="h-3.5 w-3.5" /> : <PenTool className="h-3.5 w-3.5" />}
              {editMode ? 'حفظ' : 'تعديل'}
            </button>
          </div>

          <div className="space-y-4 text-xs">
            {editMode ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">اسم الهوية / البراند</label>
                  <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className="w-full glass-input p-2.5 rounded-xl" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">المجال الدقيق (Niche)</label>
                  <input type="text" value={profileNiche} onChange={(e) => setProfileNiche(e.target.value)} className="w-full glass-input p-2.5 rounded-xl" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">الجمهور المستهدف</label>
                  <input type="text" value={profileAudience} onChange={(e) => setProfileAudience(e.target.value)} className="w-full glass-input p-2.5 rounded-xl" />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">القيمة المقترحة (Value Proposition)</label>
                  <textarea rows="3" value={profileValProp} onChange={(e) => setProfileValProp(e.target.value)} className="w-full glass-input p-2.5 rounded-xl" />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-gray-400 mb-1">أعمدة المحتوى (Content Pillars)</label>
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input type="text" value={newPillar} onChange={(e) => setNewPillar(e.target.value)} className="w-full glass-input p-2.5 rounded-xl" placeholder="أضف عمود جديد..." />
                      <button type="button" onClick={handleAddPillar} className="p-2.5 rounded-xl bg-accent text-white font-bold"><Plus className="h-4 w-4" /></button>
                    </div>
                    <div className="space-y-1 mt-2">
                      {pillars.map((pillar, idx) => (
                        <div key={idx} className="flex justify-between items-center p-2 rounded bg-black/10">
                          <span className="truncate">{pillar}</span>
                          <button type="button" onClick={() => handleRemovePillar(idx)} className="text-brandRed">×</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <span className="text-gray-400 font-bold block mb-1">الاسم:</span>
                  <p className="text-sm font-semibold text-white">{brandProfile.name}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block mb-1">المجال الدقيق (Niche):</span>
                  <p className="text-sm font-semibold text-white">{brandProfile.niche}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block mb-1">الجمهور المستهدف:</span>
                  <p className="text-sm font-semibold text-white">{brandProfile.target_audience}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block mb-1">القيمة المقترحة:</span>
                  <p className="text-sm font-semibold text-white leading-relaxed">{brandProfile.value_proposition}</p>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block mb-1">أعمدة المحتوى الرئيسية:</span>
                  <div className="space-y-1.5 mt-1">
                    {brandProfile.content_pillars?.map((p, idx) => (
                      <div key={idx} className="p-2.5 rounded-lg bg-white/5 border border-white/5 text-gray-300">
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* كاتب المحتوى الذكي بـ AI (AI Writer Panel) */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <h3 className="text-base font-bold font-cairo text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-accent animate-pulse" /> مصمم المحتوى وصانع الأفكار الذكي
            </h3>
            <p className="text-xs text-gray-400">دع "وفاء" تصوغ منشورات وحملات تسويقية بناءً على أعمدة محتواك وجمهورك المستهدف تلقائياً.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1">الموضوع الأساسي للمنشور</label>
                <input 
                  type="text" 
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-sm"
                  placeholder="مثال: هندسة البيانات، أهمية العادات، الفشل كمستقل..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">المنصة المستهدفة</label>
                <select 
                  value={aiPlatform}
                  onChange={(e) => setAiPlatform(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-sm"
                >
                  <option value="LinkedIn">LinkedIn بوست</option>
                  <option value="Twitter/X">Twitter/X خيط (Thread)</option>
                  <option value="Instagram">Instagram كابشن</option>
                  <option value="Shorts">نص فيديو قصير (Shorts/Reels)</option>
                </select>
              </div>
            </div>

            <button 
              onClick={handleWriteWithAi}
              disabled={writingAi || !aiTopic.trim()}
              className="btn-accent text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2 w-full justify-center disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4 text-white" /> {writingAi ? 'جاري صياغة النص...' : 'صياغة المحتوى بالذكاء الاصطناعي'}
            </button>
          </div>

          {generatedText && (
            <div className="mt-4 p-4 rounded-xl border border-accent/20 bg-accent/5 space-y-4 animate-fadeIn">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-accent">المحتوى المقترح من "وفاء":</span>
                <button 
                  onClick={handleSaveGeneratedToCalendar}
                  className="text-xs font-bold bg-accent text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <Calendar className="h-3.5 w-3.5" /> حفظ للمسودات
                </button>
              </div>
              <textarea 
                rows="6" 
                value={generatedText}
                onChange={(e) => setGeneratedText(e.target.value)}
                className="w-full bg-black/30 border border-white/5 rounded-xl p-3 text-xs font-tajawal text-gray-200 leading-relaxed focus:outline-none"
              />
            </div>
          )}
        </div>

      </div>

      {/* تقويم المحتوى والجدولة */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-lg font-bold font-cairo text-white">تقويم المحتوى وجدولة المنشورات</h3>
            <p className="text-xs text-gray-400">إدارة الأفكار والمنشورات المجدولة للتأكد من استمرارية تواجدك الرقمي.</p>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="text-xs font-bold bg-white/5 border border-white/10 hover:border-accent p-3 rounded-xl text-gray-300 hover:text-white"
          >
            + إضافة منشور يدوي
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddManualItem} className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4 max-w-xl animate-fadeIn">
            <h4 className="text-sm font-bold text-white">منشور يدوي جديد</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1">العنوان أو الفكرة الرئيسية</label>
                <input type="text" required value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">المنصة</label>
                <select value={manualPlatform} onChange={(e) => setManualPlatform(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs">
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Twitter/X">Twitter/X</option>
                  <option value="Instagram">Instagram</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">تاريخ الجدولة</label>
                <input type="datetime-local" value={manualSchedule} onChange={(e) => setManualSchedule(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs font-mono" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">العمود الداعم للمحتوى</label>
                <input type="text" value={manualPillar} onChange={(e) => setManualPillar(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="مثال: أدوات، رحلة مستقل" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1">نص المنشور</label>
                <textarea rows="4" required value={manualText} onChange={(e) => setManualText(e.target.value)} className="w-full glass-input p-2.5 rounded-xl text-xs" placeholder="اكتب محتوى المنشور هنا..." />
              </div>
            </div>

            <div className="flex justify-end gap-2 text-xs">
              <button type="button" onClick={() => setShowAddForm(false)} className="text-gray-400 px-3 py-1.5">إلغاء</button>
              <button type="submit" className="btn-accent px-5 py-1.5 rounded-lg text-white font-bold">إضافة</button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {contentItems.map(item => (
            <div key={item.id} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-bold font-mono text-accent">{item.platform}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                    item.status === 'published' ? 'bg-brandGreen/10 text-brandGreen' : 'bg-brandGold/10 text-brandGold'
                  }`}>
                    {item.status === 'published' ? 'تم النشر' : 'مسودة / مجدول'}
                  </span>
                </div>
                
                <h4 className="text-sm font-bold text-white mb-2">{item.title}</h4>
                <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed whitespace-pre-wrap">{item.content_text}</p>
              </div>

              <div className="border-t border-white/5 pt-4 flex justify-between items-center">
                <div className="text-[10px] text-gray-500 font-mono">
                  {item.scheduled_date ? new Date(item.scheduled_date).toLocaleDateString('ar-EG') : 'غير محدد'}
                </div>

                <div className="flex gap-1.5">
                  <button 
                    onClick={() => handleCopyText(item.content_text)}
                    title="نسخ النص كامل"
                    className="p-1.5 bg-white/5 text-gray-400 hover:text-white rounded-lg transition-all"
                  >
                    📋
                  </button>
                  <button 
                    onClick={() => handleOpenItemForEdit(item)}
                    title="تعديل المنشور"
                    className="p-1.5 bg-white/5 text-gray-400 hover:text-white rounded-lg transition-all"
                  >
                    ✏️
                  </button>
                  <button 
                    onClick={() => togglePublishStatus(item)}
                    className={`p-1.5 rounded-lg text-[10px] font-bold transition-all ${
                      item.status === 'published' ? 'bg-brandGreen/10 text-brandGreen' : 'bg-white/5 text-gray-400 hover:text-white'
                    }`}
                  >
                    {item.status === 'published' ? 'تم النشر ✓' : 'نشر'}
                  </button>
                  <button 
                    onClick={() => deleteContentItem(item.id)}
                    title="حذف"
                    className="p-1.5 bg-brandRed/10 text-brandRed hover:bg-brandRed/20 rounded-lg transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {contentItems.length === 0 && (
            <div className="col-span-full py-8 text-center glass-card">
              <p className="text-xs text-gray-500">لا توجد عناصر مجدولة حالياً. استخدم الكاتب الذكي لبدء صناعة المحتوى!</p>
            </div>
          )}
        </div>
      </div>

      {/* نافذة تعديل وعرض المنشور المنبثقة (Edit Modal) */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="glass-panel max-w-2xl w-full p-6 rounded-3xl space-y-6 border border-white/10 shadow-2xl relative text-right">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-base font-bold font-cairo text-white">📝 عرض وتعديل المنشور</h3>
              <button 
                onClick={() => setSelectedItem(null)}
                className="text-gray-400 hover:text-white text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveModalItem} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1.5">العنوان / الفكرة</label>
                  <input 
                    type="text" 
                    required 
                    value={modalTitle} 
                    onChange={(e) => setModalTitle(e.target.value)} 
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1.5">المنصة</label>
                  <select 
                    value={modalPlatform} 
                    onChange={(e) => setModalPlatform(e.target.value)} 
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white"
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Twitter/X">Twitter/X</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Shorts">Shorts/Reels</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 mb-1.5">تاريخ الجدولة</label>
                  <input 
                    type="datetime-local" 
                    value={modalSchedule} 
                    onChange={(e) => setModalSchedule(e.target.value)} 
                    className="w-full glass-input p-2.5 rounded-xl text-xs text-white font-mono" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1.5">محتوى المنشور بالكامل</label>
                <textarea 
                  rows="10" 
                  required 
                  value={modalText} 
                  onChange={(e) => setModalText(e.target.value)} 
                  className="w-full glass-input p-3 rounded-xl text-xs text-white font-tajawal leading-relaxed resize-none focus:outline-none" 
                  placeholder="محتوى المنشور..."
                />
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-white/5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(modalText);
                    setModalCopied(true);
                    setTimeout(() => setModalCopied(false), 2000);
                  }}
                  className={`px-4 py-2 rounded-xl border transition-all ${
                    modalCopied 
                      ? 'bg-brandGreen/10 border-brandGreen/30 text-brandGreen' 
                      : 'bg-white/5 border-white/10 hover:border-accent text-gray-300 hover:text-white'
                  }`}
                >
                  {modalCopied ? '✓ تم النسخ!' : '📋 نسخ النص كاملاً'}
                </button>

                <div className="flex gap-2">
                  <button 
                    type="button" 
                    onClick={() => setSelectedItem(null)} 
                    className="text-gray-400 px-4 py-2 hover:text-white"
                  >
                    إلغاء
                  </button>
                  <button 
                    type="submit" 
                    className="btn-accent px-6 py-2 rounded-xl text-white font-bold shadow-lg shadow-accent/20"
                  >
                    حفظ التعديلات 💾
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Brand;
