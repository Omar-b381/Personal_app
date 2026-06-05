import React, { useState, useEffect } from 'react';
import { useLifeStore } from './stores/useLifeStore';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Finance from './components/Finance';
import Brand from './components/Brand';
import Habits from './components/Habits';
import CRM from './components/CRM';
import AIChat from './components/AIChat';
import RoadmapHub from './components/RoadmapHub';
import HalalInvestment from './components/HalalInvestment';
import PdfAnalyzer from './components/PdfAnalyzer';
import CalendarHub from './components/CalendarHub';
import CommandPalette from './components/CommandPalette';
import FreelancerHub from './components/FreelancerHub';
import MemoryTimeline from './components/MemoryTimeline';
import InterviewCoach from './components/InterviewCoach';
import ProposalBuilder from './components/ProposalBuilder';
import LinkedInOptimizer from './components/LinkedInOptimizer';
import AutomationDashboard from './components/AutomationDashboard';
import PredictiveAnalytics from './components/PredictiveAnalytics';
import SocialScheduler from './components/SocialScheduler';
import JobScraper from './components/JobScraper';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Wallet, 
  Target, 
  Activity, 
  Users, 
  MessageSquare, 
  Settings,
  Menu,
  X,
  Sparkles,
  Calendar,
  Briefcase,
  ShieldCheck,
  FileText,
  Bell,
  BookOpen,
  Brain,
  GraduationCap,
  FileSignature,
  Globe,
  Zap
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const loadSettingsFromElectron = useLifeStore(state => state.loadSettingsFromElectron);
  const settings = useLifeStore(state => state.settings);
  const updateSettings = useLifeStore(state => state.updateSettings);

  // V2: التنبيهات الذكية
  const notifications = useLifeStore(state => state.notifications);
  const addNotification = useLifeStore(state => state.addNotification);
  const markAllNotificationsRead = useLifeStore(state => state.markAllNotificationsRead);
  const clearNotifications = useLifeStore(state => state.clearNotifications);
  const [showNotifications, setShowNotifications] = useState(false);

  // V3: شريط الأوامر السريعة
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // تحميل الإعدادات من Electron عند البدء وبناء التنبيهات الأولية
  useEffect(() => {
    loadSettingsFromElectron();
    
    // إدراج بعض التنبيهات التجريبية الذكية عند أول تشغيل لـ V2
    if (notifications.length === 0) {
      addNotification({
        title: 'تنبيه إنتاجية عاجل ⚡',
        message: 'مهمة عاجلة وهامة معلقة اليوم تستحق بدء جلسة بومودورو الآن.',
        priority: 'CRITICAL'
      });
      addNotification({
        title: 'تذكير عادة يومية 🔥',
        message: 'سلسلة التزام عادة القراءة بلغت 5 أيام! لا تكسر السلسلة الليلة.',
        priority: 'HIGH'
      });
      addNotification({
        title: 'تنبيه مالي 💸',
        message: 'وصلت لـ80% من ميزانية قطاع المعيشة اليوم.',
        priority: 'MEDIUM'
      });
    }
  }, [loadSettingsFromElectron]);

  const [dateStr, setDateStr] = useState('');
  const [dayName, setDayName] = useState('');

  useEffect(() => {
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', calendar: 'islamic' };
    
    // تاريخ عربي منسق
    const formatter = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    setDateStr(formatter.format(today));
    setDayName(today.toLocaleDateString('ar-EG', { weekday: 'long' }));
  }, []);

  const [voices, setVoices] = useState([]);

  useEffect(() => {
    const loadVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        setVoices(window.speechSynthesis.getVoices());
      }
    };
    loadVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const menuItems = [
    { id: 'dashboard', name: 'لوحة التحكم', icon: LayoutDashboard, color: '#1B4FE4' },
    { id: 'tasks', name: 'المهام والتركيز', icon: CheckSquare, color: '#6366F1' },
    { id: 'calendar-hub', name: 'تقويم التخطيط', icon: Calendar, color: '#EC4899' },
    { id: 'freelancer-hub', name: 'أدوات المستقلين', icon: Briefcase, color: '#F59E0B' },
    { id: 'ds-hub', name: 'خرائط الطرق المهنية', icon: BookOpen, color: '#3B82F6' },
    { id: 'finance', name: 'المالية والميزانية', icon: Wallet, color: '#10B981' },
    { id: 'halal-invest', name: 'الاستثمار الحلال', icon: ShieldCheck, color: '#10B981' },
    { id: 'brand', name: 'البراند والتسويق', icon: Target, color: '#F59E0B' },
    { id: 'pdf-analyze', name: 'تحليل العقود و PDF', icon: FileText, color: '#8B5CF6' },
    { id: 'habits', name: 'العادات والنمو', icon: Activity, color: '#EF4444' },
    { id: 'crm', name: 'شبكة العلاقات', icon: Users, color: '#8B5CF6' },
    { id: 'ai-chat', name: 'محادثة وفاء', icon: MessageSquare, color: '#EC4899' },
    { id: 'memory-timeline', name: 'ذاكرة وفاء', icon: Brain, color: '#EC4899' },
    { id: 'interview-coach', name: 'مدرب المقابلات', icon: GraduationCap, color: '#8B5CF6' },
    { id: 'proposal-builder', name: 'مولّد العروض', icon: FileSignature, color: '#F59E0B' },
    { id: 'linkedin-optimizer', name: 'محسّن LinkedIn', icon: Globe, color: '#0EA5E9' },
    { id: 'automation', name: 'الأتمتة الذكية', icon: Zap, color: '#10B981' },
    { id: 'predictive-analytics', name: 'التحليلات التنبؤية', icon: Brain, color: '#1B4FE4' },
    { id: 'social-scheduler', name: 'جدولة المحتوى', icon: Calendar, color: '#EC4899' },
    { id: 'job-scraper', name: 'مطابق عروض العمل', icon: Briefcase, color: '#F59E0B' },
    { id: 'settings', name: 'الإعدادات', icon: Settings, color: '#9CA3AF' }
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background font-tajawal text-textMain selection:bg-primary selection:text-white">
      {/* الخلفية المضيئة بلمسات فنية */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[100px] pointer-events-none"></div>

      {/* القائمة الجانبية (Sidebar) - RTL */}
      <aside className={`glass-panel z-30 flex flex-col justify-between transition-all duration-300 ${
        sidebarOpen ? 'w-64' : 'w-20'
      } h-full border-l border-white/5`}>
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* ترويسة التطبيق */}
          <div className="flex h-20 items-center justify-between px-4 border-b border-white/5 flex-shrink-0">
            {sidebarOpen ? (
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent shadow-lg shadow-primary/20">
                  <Sparkles className="h-5 w-5 text-white animate-pulse" />
                </div>
                <div>
                  <h1 className="text-lg font-bold font-cairo leading-tight tracking-wide text-white">LifeOS</h1>
                  <span className="text-[10px] text-accent font-mono font-bold uppercase tracking-widest">Wafaa Agent</span>
                </div>
              </div>
            ) : (
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-accent shadow-lg shadow-primary/20">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
            )}
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-gray-400 hover:text-white hover:bg-white/10"
            >
              {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>

          {/* قائمة الملاحة */}
          <nav className="mt-6 space-y-1 px-3 overflow-y-auto flex-1 pr-1 pb-4 custom-scrollbar">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-4 px-3 py-3.5 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-gradient-to-l from-primary/20 to-transparent text-white border-r-4' 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                  style={{ borderRightColor: isActive ? item.color : 'transparent' }}
                >
                  <Icon 
                    className="h-5 w-5 transition-transform duration-200 group-hover:scale-110" 
                    style={{ color: isActive ? item.color : 'currentColor' }}
                  />
                  {sidebarOpen && <span className="text-sm font-semibold">{item.name}</span>}
                  {!sidebarOpen && (
                    <div className="absolute right-24 scale-0 rounded bg-surface border border-white/5 px-2 py-1 text-xs text-white shadow-xl transition-all group-hover:scale-100 whitespace-nowrap">
                      {item.name}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* المساعد وفاء - مؤشر الحالة في أسفل القائمة */}
        <div className="p-4 border-t border-white/5 flex-shrink-0">
          {sidebarOpen ? (
            <div 
              onClick={() => setActiveTab('ai-chat')}
              className="glass-card hover:border-accent/40 cursor-pointer flex items-center gap-3 p-3 rounded-xl bg-white/5"
            >
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 border border-accent/30 text-accent">
                <Sparkles className="h-4 w-4 animate-bounce" />
                <span className="absolute bottom-0 right-0 block h-2 w-2 rounded-full bg-green-500 ring-2 ring-background"></span>
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-white whitespace-nowrap">وفاء جاهزة</p>
                <p className="text-[10px] text-gray-400 truncate">اسألي وفاء أي شيء...</p>
              </div>
            </div>
          ) : (
            <button 
              onClick={() => setActiveTab('ai-chat')}
              className="mx-auto relative flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 border border-accent/30 text-accent hover:bg-accent/30"
            >
              <Sparkles className="h-5 w-5" />
              <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background"></span>
            </button>
          )}
        </div>
      </aside>

      {/* منطقة المحتوى الرئيسي (Main Content) */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* الترويسة العليا (Header) */}
        <header className="flex h-20 items-center justify-between px-8 border-b border-white/5 bg-[#0F1117]/80 backdrop-blur-md z-10">
          <div className="flex items-center gap-3">
            <Calendar className="h-5 w-5 text-accent" />
            <span className="text-xs font-semibold text-gray-400 font-mono tracking-wider">{dateStr}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* V2: زر إطلاق الويدجت */}
            <button 
              onClick={() => window.electronAPI && window.electronAPI.openWidget()}
              className="text-xs font-bold bg-white/5 border border-white/10 hover:border-accent p-2.5 rounded-xl text-gray-300 hover:text-white flex items-center gap-1.5 transition-all"
            >
              🖥️ فتح الويدجت المصغر
            </button>

            {/* V2: جرس التنبيهات الذكية */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  markAllNotificationsRead();
                }}
                className="p-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 hover:text-white relative transition-all"
              >
                <Bell className="h-4.5 w-4.5" />
                {notifications.some(n => !n.read) && (
                  <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-brandRed ring-2 ring-background"></span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute left-0 mt-3 w-80 bg-surface border border-white/10 rounded-2xl shadow-2xl p-4 space-y-3 z-30 animate-slideUp">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-xs font-bold text-white font-cairo">مركز التنبيهات الذكية V2</span>
                    <button onClick={clearNotifications} className="text-[10px] text-brandRed hover:underline">مسح الكل</button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {notifications.map(n => (
                      <div key={n.id} className="p-3 rounded-xl bg-white/5 text-right text-xs border border-white/5 space-y-1">
                        <div className="flex justify-between items-center">
                          <span className={`font-bold ${
                            n.priority === 'CRITICAL' ? 'text-brandRed' : n.priority === 'HIGH' ? 'text-brandGold' : 'text-brandSky'
                          }`}>{n.title}</span>
                          <span className="text-[9px] text-gray-500 font-mono">{n.time}</span>
                        </div>
                        <p className="text-gray-300 leading-normal">{n.message}</p>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <p className="text-center py-6 text-gray-500">لا توجد تنبيهات جديدة.</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* الترحيب بالمستخدم */}
            <div className="text-left font-tajawal">
              <span className="text-xs text-gray-400">مرحباً بك،</span>
              <p className="text-sm font-bold text-white">{settings.userName || 'أحمد مصطفى'}</p>
            </div>
            
            {/* الأيقونة الرمزية */}
            <div className="h-10 w-10 rounded-full border border-white/10 bg-primary/10 flex items-center justify-center font-bold text-white shadow-inner shadow-white/5">
              {settings.userName ? settings.userName.substring(0, 2) : 'أح'}
            </div>
          </div>
        </header>

        {/* عرض المحتوى حسب الاختيار */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          {activeTab === 'dashboard' && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === 'tasks' && <Tasks />}
          {activeTab === 'calendar-hub' && <CalendarHub />}
          {activeTab === 'freelancer-hub' && <FreelancerHub />}
          {activeTab === 'ds-hub' && <RoadmapHub />}
          {activeTab === 'finance' && <Finance />}
          {activeTab === 'halal-invest' && <HalalInvestment />}
          {activeTab === 'brand' && <Brand />}
          {activeTab === 'pdf-analyze' && <PdfAnalyzer />}
          {activeTab === 'habits' && <Habits />}
          {activeTab === 'crm' && <CRM />}
          {activeTab === 'ai-chat' && <AIChat />}
          {activeTab === 'memory-timeline' && <MemoryTimeline />}
          {activeTab === 'interview-coach' && <InterviewCoach />}
          {activeTab === 'proposal-builder' && <ProposalBuilder />}
          {activeTab === 'linkedin-optimizer' && <LinkedInOptimizer />}
          {activeTab === 'automation' && <AutomationDashboard />}
          {activeTab === 'predictive-analytics' && <PredictiveAnalytics />}
          {activeTab === 'social-scheduler' && <SocialScheduler />}
          {activeTab === 'job-scraper' && <JobScraper />}

          {/* V3: لوحة الأوامر السريعة العائمة */}
          <CommandPalette 
            isOpen={commandPaletteOpen} 
            onClose={() => setCommandPaletteOpen(false)} 
            setActiveTab={setActiveTab} 
          />
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto glass-panel p-8 rounded-3xl space-y-8 animate-fadeIn">
              <div>
                <h2 className="text-2xl font-bold font-cairo text-white mb-2">إعدادات النظام والـ APIs</h2>
                <p className="text-sm text-gray-400">قم بتكوين مفاتيح الخدمات السحابية والذكاء الاصطناعي لحفظها محلياً وبشكل آمن تماماً.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2">اسم المستخدم</label>
                  <input 
                    type="text" 
                    value={settings.userName}
                    onChange={(e) => updateSettings({ userName: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-sm"
                    placeholder="اسم المستخدم"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2">مزود الذكاء الاصطناعي النشط</label>
                  <select 
                    value={settings.activeAiProvider}
                    onChange={(e) => updateSettings({ activeAiProvider: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-sm"
                  >
                    <option value="anthropic">Anthropic Claude</option>
                    <option value="openai">OpenAI GPT</option>
                    <option value="google">Google Gemini</option>
                    <option value="ollama">Ollama (محلي)</option>
                    <option value="custom">مزود مخصص (OpenAI-compatible)</option>
                  </select>
                </div>
              </div>

              <hr className="border-white/5 my-6" />

              {/* إعدادات كل مزود على حدة */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent animate-pulse" /> إعدادات مزودي الخدمة (AI Providers Settings)
                </h3>

                <div className="space-y-6">
                  {/* تكوين Anthropic */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white">Anthropic Claude</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">API Key</label>
                        <input type="password" value={settings.anthropicApiKey} onChange={(e) => updateSettings({ anthropicApiKey: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="sk-ant-..." />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Base URL</label>
                        <input type="text" value={settings.anthropicBaseUrl} onChange={(e) => updateSettings({ anthropicBaseUrl: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Model Name</label>
                        <input type="text" value={settings.anthropicModel} onChange={(e) => updateSettings({ anthropicModel: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                    </div>
                  </div>

                  {/* تكوين OpenAI */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white">OpenAI GPT</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">API Key</label>
                        <input type="password" value={settings.openaiApiKey} onChange={(e) => updateSettings({ openaiApiKey: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="sk-..." />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Base URL</label>
                        <input type="text" value={settings.openaiBaseUrl} onChange={(e) => updateSettings({ openaiBaseUrl: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Model Name</label>
                        <input type="text" value={settings.openaiModel} onChange={(e) => updateSettings({ openaiModel: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                    </div>
                  </div>

                  {/* تكوين Google */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white">Google Gemini</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">API Key</label>
                        <input type="password" value={settings.googleApiKey} onChange={(e) => updateSettings({ googleApiKey: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="AIzaSy..." />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Base URL</label>
                        <input type="text" value={settings.googleBaseUrl} onChange={(e) => updateSettings({ googleBaseUrl: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Model Name</label>
                        <input type="text" value={settings.googleModel} onChange={(e) => updateSettings({ googleModel: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                    </div>
                  </div>

                  {/* تكوين Ollama */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white">Ollama (Local)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Base URL</label>
                        <input type="text" value={settings.ollamaBaseUrl} onChange={(e) => updateSettings({ ollamaBaseUrl: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Model Name</label>
                        <input type="text" value={settings.ollamaModel} onChange={(e) => updateSettings({ ollamaModel: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" />
                      </div>
                    </div>
                  </div>

                  {/* تكوين Custom OpenAI-compatible */}
                  <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white">مزود مخصص (OpenAI-compatible مثل DeepSeek, Groq, OpenRouter)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">API Key</label>
                        <input type="password" value={settings.customApiKey} onChange={(e) => updateSettings({ customApiKey: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="sk-..." />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Base URL</label>
                        <input type="text" value={settings.customBaseUrl} onChange={(e) => updateSettings({ customBaseUrl: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="https://api.deepseek.com/v1" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 mb-1">Model Name</label>
                        <input type="text" value={settings.customModel} onChange={(e) => updateSettings({ customModel: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="deepseek-chat" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <hr className="border-white/5 my-6" />

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white">إعدادات قاعدة بيانات Supabase (الربط والمزامنة)</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">Supabase Project URL</label>
                    <input 
                      type="text" 
                      value={settings.supabaseUrl}
                      onChange={(e) => updateSettings({ supabaseUrl: e.target.value })}
                      className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                      placeholder="https://xxxx.supabase.co"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">Supabase Anon Key</label>
                    <input 
                      type="password" 
                      value={settings.supabaseKey}
                      onChange={(e) => updateSettings({ supabaseKey: e.target.value })}
                      className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                      placeholder="eyJhb..."
                    />
                  </div>
                </div>
                
                {settings.supabaseUrl && settings.supabaseKey && (
                  <button 
                    type="button" 
                    onClick={async () => {
                      const success = await useLifeStore.getState().syncWithSupabase();
                      alert(success ? '✓ تم رفع ومزامنة كافة البيانات المحلية بنجاح! 📤' : '× فشلت المزامنة. تحقق من صحة المفاتيح وتهيئة الجداول.');
                    }}
                    className="text-xs font-bold bg-brandGreen text-white px-5 py-3 rounded-xl hover:opacity-90 shadow-lg shadow-brandGreen/20"
                  >
                    رفع ومزامنة البيانات المحلية إلى السحاب 📤
                  </button>
                )}
              </div>

              <hr className="border-white/5 my-6" />

              {/* V3: إعدادات التكاملات الخارجية */}
              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white">إعدادات التكاملات الخارجية (Social & Email)</h3>
                
                {/* LinkedIn */}
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                  <h4 className="text-sm font-bold text-white">LinkedIn</h4>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 mb-1">LinkedIn Token</label>
                    <input type="password" value={settings.linkedinToken || ''} onChange={(e) => updateSettings({ linkedinToken: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="LinkedIn Access Token" />
                  </div>
                </div>

                {/* Twitter/X */}
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                  <h4 className="text-sm font-bold text-white">Twitter / X</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">API Key</label>
                      <input type="password" value={settings.twitterApiKey || ''} onChange={(e) => updateSettings({ twitterApiKey: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="Twitter API Key" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">API Secret</label>
                      <input type="password" value={settings.twitterApiSecret || ''} onChange={(e) => updateSettings({ twitterApiSecret: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="Twitter API Secret" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">Access Token</label>
                      <input type="password" value={settings.twitterAccessToken || ''} onChange={(e) => updateSettings({ twitterAccessToken: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="Twitter Access Token" />
                    </div>
                  </div>
                </div>

                {/* Email SMTP */}
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                  <h4 className="text-sm font-bold text-white">Email SMTP</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">SMTP Host</label>
                      <input type="text" value={settings.emailSmtpHost || ''} onChange={(e) => updateSettings({ emailSmtpHost: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="smtp.gmail.com" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">SMTP User</label>
                      <input type="text" value={settings.emailSmtpUser || ''} onChange={(e) => updateSettings({ emailSmtpUser: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="user@gmail.com" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">SMTP Password</label>
                      <input type="password" value={settings.emailSmtpPass || ''} onChange={(e) => updateSettings({ emailSmtpPass: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="App Password" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 mb-1">From Email</label>
                      <input type="text" value={settings.emailFrom || ''} onChange={(e) => updateSettings({ emailFrom: e.target.value })} className="w-full glass-input p-2.5 rounded-lg text-xs font-mono" placeholder="you@example.com" />
                    </div>
                  </div>
                </div>

                {/* وفاء الصوتية (TTS) */}
                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                  <h4 className="text-sm font-bold text-white font-cairo text-right">الإعدادات الصوتية لـ وفاء (Text-to-Speech)</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1 text-right">نطق إجابات وفاء باللغة العربية</label>
                      <label className="relative inline-flex items-center cursor-pointer mt-2">
                        <input 
                          type="checkbox" 
                          checked={settings.arabicTtsEnabled || false} 
                          onChange={(e) => updateSettings({ arabicTtsEnabled: e.target.checked })} 
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:right-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-accent"></div>
                        <span className="mr-3 text-xs font-bold text-gray-300">تفعيل نطق الردود تلقائياً</span>
                      </label>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 mb-1 text-right">اختيار الصوت العربي المفضّل</label>
                      <select 
                        value={settings.arabicTtsVoice || ''} 
                        onChange={(e) => updateSettings({ arabicTtsVoice: e.target.value })} 
                        className="w-full glass-input p-2.5 rounded-lg text-xs text-right"
                      >
                        <option value="">الصوت الافتراضي للجهاز</option>
                        {voices
                          .filter(v => v.lang.toLowerCase().startsWith('ar'))
                          .map((voice, idx) => (
                            <option key={idx} value={voice.voiceURI}>
                              {voice.name} ({voice.lang})
                            </option>
                          ))}
                        {voices.filter(v => v.lang.toLowerCase().startsWith('ar')).length === 0 && (
                          <option disabled>لا تتوفر أصوات عربية مثبتة بالمتصفح</option>
                        )}
                      </select>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
