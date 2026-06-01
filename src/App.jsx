import React, { useState, useEffect } from 'react';
import { useLifeStore } from './stores/useLifeStore';
import Dashboard from './components/Dashboard';
import Tasks from './components/Tasks';
import Finance from './components/Finance';
import Brand from './components/Brand';
import Habits from './components/Habits';
import CRM from './components/CRM';
import AIChat from './components/AIChat';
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
  Calendar
} from 'lucide-react';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const loadSettingsFromElectron = useLifeStore(state => state.loadSettingsFromElectron);
  const settings = useLifeStore(state => state.settings);
  const updateSettings = useLifeStore(state => state.updateSettings);

  // تحميل الإعدادات من Electron عند البدء
  useEffect(() => {
    loadSettingsFromElectron();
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

  const menuItems = [
    { id: 'dashboard', name: 'لوحة التحكم', icon: LayoutDashboard, color: '#1B4FE4' },
    { id: 'tasks', name: 'المهام والتركيز', icon: CheckSquare, color: '#6366F1' },
    { id: 'finance', name: 'المالية والميزانية', icon: Wallet, color: '#10B981' },
    { id: 'brand', name: 'البراند والتسويق', icon: Target, color: '#F59E0B' },
    { id: 'habits', name: 'العادات والنمو', icon: Activity, color: '#EF4444' },
    { id: 'crm', name: 'شبكة العلاقات', icon: Users, color: '#8B5CF6' },
    { id: 'ai-chat', name: 'محادثة وفاء', icon: MessageSquare, color: '#EC4899' },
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
        <div>
          {/* ترويسة التطبيق */}
          <div className="flex h-20 items-center justify-between px-4 border-b border-white/5">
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
          <nav className="mt-6 space-y-1 px-3">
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
        <div className="p-4 border-t border-white/5">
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
          {activeTab === 'finance' && <Finance />}
          {activeTab === 'brand' && <Brand />}
          {activeTab === 'habits' && <Habits />}
          {activeTab === 'crm' && <CRM />}
          {activeTab === 'ai-chat' && <AIChat />}
          {activeTab === 'settings' && (
            <div className="max-w-4xl mx-auto glass-panel p-8 rounded-3xl space-y-8">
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
                    <option value="anthropic">Anthropic Claude (موصى به)</option>
                    <option value="openai">OpenAI GPT</option>
                    <option value="google">Google Gemini</option>
                    <option value="ollama">Ollama (محلي بالكامل)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2">النموذج المختار (AI Model)</label>
                  <input 
                    type="text" 
                    value={settings.activeAiModel}
                    onChange={(e) => updateSettings({ activeAiModel: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                    placeholder="مثال: claude-3-5-sonnet-20241022"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-2">عنوان Ollama المحلي</label>
                  <input 
                    type="text" 
                    value={settings.ollamaBaseUrl}
                    onChange={(e) => updateSettings({ ollamaBaseUrl: e.target.value })}
                    className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                    placeholder="http://localhost:11434"
                  />
                </div>
              </div>

              <hr className="border-white/5 my-6" />

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white">مفاتيح API السحابية</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">Anthropic API Key (مطلوب لوفاء الافتراضية)</label>
                    <input 
                      type="password" 
                      value={settings.anthropicApiKey}
                      onChange={(e) => updateSettings({ anthropicApiKey: e.target.value })}
                      className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                      placeholder="sk-ant-..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">OpenAI API Key</label>
                    <input 
                      type="password" 
                      value={settings.openaiApiKey}
                      onChange={(e) => updateSettings({ openaiApiKey: e.target.value })}
                      className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                      placeholder="sk-..."
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-400 mb-2">Google Gemini API Key</label>
                    <input 
                      type="password" 
                      value={settings.googleApiKey}
                      onChange={(e) => updateSettings({ googleApiKey: e.target.value })}
                      className="w-full glass-input p-3 rounded-xl text-sm font-mono"
                      placeholder="AIzaSy..."
                    />
                  </div>
                </div>
              </div>

              <hr className="border-white/5 my-6" />

              <div className="space-y-6">
                <h3 className="text-lg font-bold text-white">إعدادات قاعدة بيانات Supabase (اختياري للتزامن)</h3>
                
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
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
