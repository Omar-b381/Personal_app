import React, { useState } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Plus, Trash2, Calendar, Linkedin, Twitter, Instagram, 
  CheckCircle2, AlertCircle, Clock, Send, BarChart2, TrendingUp 
} from 'lucide-react';

function SocialScheduler() {
  const { socialQueue, addSocialPost, updateSocialPost, deleteSocialPost } = useLifeStore();
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState('linkedin');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Character limit based on platform
  const getCharLimit = () => {
    switch (platform) {
      case 'twitter': return 280;
      case 'linkedin': return 3000;
      case 'instagram': return 2200;
      default: return 1000;
    }
  };

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!content.trim() || !scheduledDate || !scheduledTime) return;

    const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString();
    addSocialPost({
      platform,
      content,
      scheduled_at: scheduledAt,
      status: 'queued',
      error_message: null
    });

    setContent('');
    setScheduledDate('');
    setScheduledTime('');
  };

  const handlePostNow = async (post) => {
    // Simulates executing the queue worker immediately
    updateSocialPost(post.id, {
      status: 'posted',
      error_message: null
    });
  };

  const handleSimulateFailure = async (post) => {
    // Simulates an API post failure
    updateSocialPost(post.id, {
      status: 'failed',
      error_message: 'API Error: Authentication token expired or invalid scopes.'
    });
  };

  const filteredQueue = socialQueue.filter(post => {
    if (filterStatus === 'all') return true;
    return post.status === filterStatus;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-cairo">
      {/* الترويسة */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Calendar className="h-6 w-6 text-accent" /> جدولة النشر التلقائي (V5)
        </h2>
        <p className="text-sm text-gray-400">صياغة وجدولة منشوراتك المهنية على شبكات التواصل الاجتماعي (LinkedIn, X/Twitter) وتفويض وفاء لإتمام النشر.</p>
      </div>

      {/* لوحة التحكم ومعدل الأداء */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">إجمالي المنشورات المجدولة</span>
            <p className="text-2xl font-bold font-mono text-white">
              {socialQueue.filter(p => p.status === 'queued').length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-accent/10 text-accent">
            <Clock className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">منشورات تم نشرها</span>
            <p className="text-2xl font-bold font-mono text-brandGreen">
              {socialQueue.filter(p => p.status === 'posted').length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-brandGreen/10 text-brandGreen">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">فشل النشر</span>
            <p className="text-2xl font-bold font-mono text-brandRed">
              {socialQueue.filter(p => p.status === 'failed').length}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-brandRed/10 text-brandRed">
            <AlertCircle className="h-5 w-5" />
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-white/5 flex items-center justify-between bg-gradient-to-br from-primary/10 to-transparent">
          <div className="space-y-1">
            <span className="text-xs text-gray-400 font-bold block">تفاعل الجمهور التقديري</span>
            <span className="text-lg font-bold text-white flex items-center gap-1.5 mt-1">
              <TrendingUp className="h-4 w-4 text-brandGreen" /> +18.4%
            </span>
          </div>
          <div className="p-3 rounded-xl bg-brandGreen/10 text-brandGreen">
            <BarChart2 className="h-5 w-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* محرر المنشورات */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Plus className="h-5 w-5 text-accent" /> صياغة منشور جديد
          </h3>

          <form onSubmit={handleCreatePost} className="space-y-4">
            {/* اختيار المنصة */}
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-2">منصة النشر</label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setPlatform('linkedin')}
                  className={`py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    platform === 'linkedin' 
                      ? 'border-blue-500 bg-blue-500/10 text-blue-400' 
                      : 'border-white/5 bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <Linkedin className="h-5 w-5" />
                  <span className="text-[10px] font-bold">LinkedIn</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlatform('twitter')}
                  className={`py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    platform === 'twitter' 
                      ? 'border-white bg-white/10 text-white' 
                      : 'border-white/5 bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <Twitter className="h-5 w-5" />
                  <span className="text-[10px] font-bold">Twitter / X</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPlatform('instagram')}
                  className={`py-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    platform === 'instagram' 
                      ? 'border-pink-500 bg-pink-500/10 text-pink-400' 
                      : 'border-white/5 bg-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  <Instagram className="h-5 w-5" />
                  <span className="text-[10px] font-bold">Instagram</span>
                </button>
              </div>
            </div>

            {/* نص المنشور */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold text-gray-400">محتوى المنشور</label>
                <span className={`text-[10px] font-mono ${content.length > getCharLimit() ? 'text-brandRed' : 'text-gray-500'}`}>
                  {content.length} / {getCharLimit()}
                </span>
              </div>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={6}
                className="w-full glass-input p-3 rounded-xl text-sm text-right resize-none"
                placeholder="اكتب منشورك الجديد هنا... تفاصيل القيمة، التوصيات، أو الفوائد المهنية."
              />
            </div>

            {/* تاريخ ووقت الجدولة */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">تاريخ النشر</label>
                <input
                  type="date"
                  required
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1">توقيت النشر</label>
                <input
                  type="time"
                  required
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="w-full glass-input p-3 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={content.length > getCharLimit() || !content.trim()}
              className="w-full btn-accent py-3 rounded-xl text-sm font-bold text-white flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" /> إضافة إلى طابور النشر المجدول
            </button>
          </form>
        </div>

        {/* طابور النشر المجدول */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="h-5 w-5 text-accent" /> طابور المجدول والمحفوظات
            </h3>

            {/* تصفية حسب الحالة */}
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setFilterStatus('all')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${filterStatus === 'all' ? 'bg-accent text-white' : 'bg-white/5 text-gray-400'}`}
              >
                الكل
              </button>
              <button 
                onClick={() => setFilterStatus('queued')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${filterStatus === 'queued' ? 'bg-amber-500/20 text-amber-400' : 'bg-white/5 text-gray-400'}`}
              >
                المجدولة
              </button>
              <button 
                onClick={() => setFilterStatus('posted')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${filterStatus === 'posted' ? 'bg-brandGreen/20 text-brandGreen' : 'bg-white/5 text-gray-400'}`}
              >
                المنشورة
              </button>
              <button 
                onClick={() => setFilterStatus('failed')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${filterStatus === 'failed' ? 'bg-brandRed/20 text-brandRed' : 'bg-white/5 text-gray-400'}`}
              >
                المرفوضة
              </button>
            </div>
          </div>

          <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
            {filteredQueue.length > 0 ? (
              filteredQueue.map((post) => (
                <div key={post.id} className="p-4 bg-white/5 border border-white/5 rounded-2xl space-y-3 relative hover:border-white/10 transition-all">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className={`p-1.5 rounded-lg text-white ${
                        post.platform === 'linkedin' ? 'bg-blue-600' :
                        post.platform === 'twitter' ? 'bg-neutral-800' : 'bg-pink-600'
                      }`}>
                        {post.platform === 'linkedin' ? <Linkedin className="h-3.5 w-3.5" /> :
                         post.platform === 'twitter' ? <Twitter className="h-3.5 w-3.5" /> : <Instagram className="h-3.5 w-3.5" />}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        {post.platform}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        post.status === 'posted' ? 'bg-brandGreen/20 text-brandGreen' :
                        post.status === 'failed' ? 'bg-brandRed/20 text-brandRed' : 'bg-amber-500/20 text-amber-400'
                      }`}>
                        {post.status === 'posted' ? 'تم النشر' :
                         post.status === 'failed' ? 'فشل النشر' : 'في الانتظار'}
                      </span>
                      <button
                        onClick={() => deleteSocialPost(post.id)}
                        className="text-gray-500 hover:text-brandRed p-1 transition-all"
                        title="حذف المنشور"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed text-right whitespace-pre-wrap font-sans">
                    {post.content}
                  </p>

                  <div className="flex justify-between items-center text-[10px] text-gray-400 pt-2 border-t border-white/5">
                    <span className="font-mono">
                      📅 الموعد: {new Date(post.scheduled_at).toLocaleString('ar-EG')}
                    </span>

                    {post.status === 'queued' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handlePostNow(post)}
                          className="px-2.5 py-1 bg-brandGreen/20 hover:bg-brandGreen/30 text-brandGreen rounded text-[9px] font-bold transition-all"
                        >
                          نشر الآن
                        </button>
                        <button
                          onClick={() => handleSimulateFailure(post)}
                          className="px-2.5 py-1 bg-brandRed/15 hover:bg-brandRed/25 text-brandRed rounded text-[9px] font-bold transition-all"
                        >
                          محاكاة خطأ
                        </button>
                      </div>
                    )}
                  </div>

                  {post.error_message && (
                    <div className="p-2.5 bg-brandRed/10 border border-brandRed/20 text-brandRed rounded-xl text-[10px] leading-relaxed">
                      ⚠️ {post.error_message}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-gray-500 text-xs">لا توجد منشورات مجدولة في هذا التصنيف حالياً.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SocialScheduler;
