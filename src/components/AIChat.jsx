import React, { useState, useEffect, useRef } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { askWafaa } from '../lib/ai-agent';
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  AlertCircle,
  HelpCircle,
  Code,
  Mic,
  MicOff,
  Volume2,
  VolumeX
} from 'lucide-react';

function AIChat() {
  const store = useLifeStore();
  const settings = store.settings;
  
  const [messages, setMessages] = useState([
    { 
      id: '1', 
      sender: 'wafaa', 
      text: `مرحباً بك! أنا **وفاء**، مساعدتك الذكية لإدارة حياتك المهنية والشخصية والمالية.

أنا هنا لأحلل بياناتك، وأقترح عليك جداول العمل وأعمدة المحتوى المخصصة، أو مراجعة ميزانيتك.

يمكنك كتابة أي سؤال أو البدء بكتابة علامة المائلة **(/)** لعرض الأوامر السريعة المتاحة لخدمتك.`,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCommandsDropdown, setShowCommandsDropdown] = useState(false);
  
  const messagesEndRef = useRef(null);

  // V3: التحكم الصوتي (Speech-to-Text & Text-to-Speech)
  const [isListening, setIsListening] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.lang = 'ar-EG';
      rec.interimResults = false;

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);
      rec.onerror = (e) => {
        // التعامل بهدوء مع الأخطاء الشائعة والغير مقلقة مثل انتهاء المهلة أو الإلغاء يدوياً
        if (e.error === 'no-speech' || e.error === 'aborted') {
          console.log(`[SpeechRecognition] انتهت الجلسة أو لم يتم رصد صوت: ${e.error}`);
        } else {
          console.error("خطأ التعرف على الصوت:", e.error, e);
          if (e.error === 'not-allowed') {
            alert("يرجى السماح بالوصول إلى الميكروفون في إعدادات متصفحك لاستخدام التعرف على الصوت.");
          } else if (e.error === 'audio-capture') {
            alert("لم يتم العثور على ميكروفون. يرجى توصيل ميكروفون والمحاولة مرة أخرى.");
          }
        }
        setIsListening(false);
      };
      rec.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputVal(prev => prev + transcript + ' ');
      };

      recognitionRef.current = rec;
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (err) {
          console.error("خطأ أثناء إيقاف التعرف على الصوت عند إلغاء التركيب:", err);
        }
      }
    };
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("التعرف على الصوت غير مدعوم في متصفحك الحالي.");
      return;
    }
    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  const speakText = (text) => {
    if (isMuted || !settings.arabicTtsEnabled || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    
    // تنظيف الرسالة من أكواد Markdown قبل النطق
    const cleanText = text
      .replace(/\*\*([\s\S]*?)\*\*/g, '$1')
      .replace(/```([\s\S]*?)```/g, '')
      .replace(/[*#`\-•]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'ar-EG';
    
    const voices = window.speechSynthesis.getVoices();
    let arabicVoice = null;
    if (settings.arabicTtsVoice) {
      arabicVoice = voices.find(v => v.voiceURI === settings.arabicTtsVoice);
    }
    if (!arabicVoice) {
      arabicVoice = voices.find(v => v.lang.toLowerCase().startsWith('ar'));
    }
    if (arabicVoice) utterance.voice = arabicVoice;
    
    window.speechSynthesis.speak(utterance);
  };

  const slashCommands = [
    { cmd: '/يوم-جديد', name: 'يوم جديد', desc: 'مراجعة صباحية سريعة وتخطيط اليوم.' },
    { cmd: '/مراجعة-أسبوعية', name: 'مراجعة أسبوعية', desc: 'تحليل الأداء للأسبوع المنصرم وصياغة خطوات قادمة.' },
    { cmd: '/تحليل-مالي', name: 'تحليل مالي', desc: 'تحليل الدخل والمصاريف واكتشاف الهدر والاشتراكات.' },
    { cmd: '/بوست [موضوع]', name: 'صياغة منشور', desc: 'كتابة بوست لينكدإن أو تويتر حول موضوع مخصص.' },
    { cmd: '/عرض [عميل]', name: 'عرض تجاري', desc: 'مسودة بروبوزال أو عرض مالي احترافي لعميل.' },
    { cmd: '/خطة [هدف]', name: 'خطة عمل', desc: 'تفكيك هدف كبير لخطوات عملية صغيرة ومخاطرها.' },
    { cmd: '/تشخيص', name: 'تشخيص كامل', desc: 'تحليل شامل لنقاط القوة والخلل في العادات والميزانية.' },
    { cmd: '/براند', name: 'تحليل البراند', desc: 'تحديث الهوية وقيمتك المضافة وسيرة الذاتية المهنية.' }
  ];

  // التمرير التلقائي لأسفل المحادثة
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // مراقبة كتابة العلامة المائلة للأوامر السريعة
  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputVal(val);
    if (val.endsWith('/')) {
      setShowCommandsDropdown(true);
    } else if (!val.includes('/')) {
      setShowCommandsDropdown(false);
    }
  };

  const handleSelectCommand = (cmd) => {
    setInputVal(cmd + ' ');
    setShowCommandsDropdown(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputVal.trim() || loading) return;

    const userMsgText = inputVal;
    setInputVal('');
    setShowCommandsDropdown(false);

    // إضافة رسالة المستخدم
    const userMsg = {
      id: crypto.randomUUID(),
      sender: 'user',
      text: userMsgText,
      time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // إرسال الطلب لوفاء
      const response = await askWafaa(userMsgText, store);
      
      const wafaaMsg = {
        id: crypto.randomUUID(),
        sender: 'wafaa',
        text: response,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, wafaaMsg]);
      speakText(response); // نطق إجابة وفاء
    } catch (error) {
      console.error(error);
      const errMsg = {
        id: crypto.randomUUID(),
        sender: 'wafaa',
        isError: true,
        text: `❌ **تعذر الاتصال بـ وفاء:**

${error.message}

يرجى التحقق من تكوين مفاتيح الـ API وإعدادات المزود في صفحة **الإعدادات** في القائمة الجانبية للتطبيق.`,
        time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    }
    setLoading(false);
  };

  // دالة مخصصة خفيفة لتحويل التنسيقات البسيطة للـ Markdown لـ HTML وعرضها بأمان
  const parseMarkdown = (text) => {
    if (!text) return '';
    let html = text;
    
    // ترميز الأكواد
    html = html.replace(/```([\s\S]*?)```/g, '<pre class="bg-black/40 border border-white/5 p-4 rounded-xl font-mono text-[11px] text-accent my-3 overflow-x-auto select-text">$1</pre>');
    // الأسطر العريضة
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>');
    // القوائم المنقطة
    html = html.replace(/^\s*-\s+(.*)$/gm, '<li class="list-disc mr-5 mb-1 text-gray-300">$1</li>');
    html = html.replace(/^\s*•\s+(.*)$/gm, '<li class="list-disc mr-5 mb-1 text-gray-300">$1</li>');
    // العناوين الفرعية
    html = html.replace(/^### (.*)$/gm, '<h4 class="text-xs font-bold text-accent font-cairo mt-3 mb-1">$1</h4>');
    html = html.replace(/^## (.*)$/gm, '<h3 class="text-sm font-bold text-white border-r-2 border-accent pr-2 font-cairo mt-4 mb-2">$1</h3>');
    html = html.replace(/^# (.*)$/gm, '<h2 class="text-base font-bold text-white font-cairo mt-5 mb-3">$1</h2>');

    // تجميع الفقرات
    html = html.split('\n').map(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('<li') || trimmed.startsWith('<h') || trimmed.startsWith('<pre') || trimmed === '') {
        return line;
      }
      return `<p class="mb-2 leading-relaxed text-gray-200 text-xs">${line}</p>`;
    }).join('\n');

    return <div dangerouslySetInnerHTML={{ __html: html }} className="space-y-1" />;
  };

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-12rem)] flex flex-col justify-between glass-panel rounded-3xl overflow-hidden border border-white/5 relative">
      
      {/* رأس شاشة المحادثة */}
      <div className="px-6 py-4 border-b border-white/5 bg-white/5 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-accent/20 border border-accent/30 text-accent flex items-center justify-center">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold font-cairo text-white">الدردشة التفاعلية مع وفاء</h3>
              <span className="text-[10px] text-gray-400">مزود الذكاء الاصطناعي الحالي: {settings.activeAiProvider.toUpperCase()}</span>
            </div>
            
            {/* زر كتم/تشغيل الصوت لوفاء */}
            <button 
              type="button"
              onClick={() => {
                const newMuteState = !isMuted;
                setIsMuted(newMuteState);
                if (newMuteState && window.speechSynthesis) {
                  window.speechSynthesis.cancel();
                }
              }}
              className="p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-gray-400 hover:text-white transition-all mr-2"
              title={isMuted ? "تشغيل القارئ الصوتي" : "كتم صوت وفاء"}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-accent" />}
            </button>
          </div>

        <div className="flex gap-2">
          {slashCommands.slice(0, 3).map((command, idx) => (
            <button 
              key={idx}
              onClick={() => handleSelectCommand(command.cmd)}
              className="text-[10px] font-bold bg-white/5 hover:bg-white/10 hover:text-accent border border-white/5 p-2 rounded-xl text-gray-300 transition-all"
            >
              {command.cmd}
            </button>
          ))}
        </div>
      </div>

      {/* منطقة الرسائل */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div 
              key={msg.id} 
              className={`flex items-start gap-3 max-w-[85%] ${
                isUser ? 'mr-auto flex-row-reverse text-left' : 'ml-auto'
              }`}
            >
              {/* أيقونة المرسل */}
              <div className={`h-8 w-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isUser ? 'bg-primary/20 text-primary' : msg.isError ? 'bg-brandRed/20 text-brandRed' : 'bg-accent/20 text-accent'
              }`}>
                {isUser ? <User className="h-4.5 w-4.5" /> : msg.isError ? <AlertCircle className="h-4.5 w-4.5" /> : <Bot className="h-4.5 w-4.5" />}
              </div>

              {/* فقاعة الرسالة */}
              <div className={`p-4 rounded-2xl text-xs space-y-1 ${
                isUser 
                  ? 'bg-gradient-to-l from-primary/30 to-primary/10 border border-primary/20 rounded-tl-none text-right' 
                  : msg.isError 
                    ? 'bg-brandRed/10 border border-brandRed/20 rounded-tr-none text-right' 
                    : 'bg-white/5 border border-white/5 rounded-tr-none text-right'
              }`}>
                {parseMarkdown(msg.text)}
                <span className="text-[8px] text-gray-500 font-mono block mt-2">{msg.time}</span>
              </div>
            </div>
          );
        })}

        {/* مؤشر تحميل وفاء */}
        {loading && (
          <div className="flex items-start gap-3 max-w-[85%] ml-auto">
            <div className="h-8 w-8 rounded-xl bg-accent/20 text-accent flex items-center justify-center flex-shrink-0">
              <Bot className="h-4.5 w-4.5 animate-pulse" />
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/5 rounded-tr-none text-right">
              <div className="flex gap-1.5 items-center justify-center py-2 px-4">
                <span className="h-2 w-2 rounded-full bg-accent animate-bounce"></span>
                <span className="h-2 w-2 rounded-full bg-accent animate-bounce delay-100"></span>
                <span className="h-2 w-2 rounded-full bg-accent animate-bounce delay-200"></span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* قائمة منسدلة بالأوامر المتاحة */}
      {showCommandsDropdown && (
        <div className="absolute bottom-20 left-6 right-6 bg-surface border border-white/10 rounded-2xl shadow-2xl p-3 space-y-1 z-20 max-h-48 overflow-y-auto animate-slideUp">
          <div className="text-[10px] font-bold text-accent px-2 pb-1 border-b border-white/5">أوامر وفاء السريعة المتاحة:</div>
          {slashCommands.map((command, idx) => (
            <button 
              key={idx}
              onClick={() => handleSelectCommand(command.cmd)}
              className="w-full text-right p-2 text-xs rounded-xl hover:bg-white/5 flex justify-between items-center text-gray-300 hover:text-white"
            >
              <div className="flex items-center gap-2">
                <span className="font-bold font-mono text-accent">{command.cmd}</span>
                <span className="text-gray-400 font-semibold">({command.name})</span>
              </div>
              <span className="text-[10px] text-gray-500">{command.desc}</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSendMessage} className="p-4 border-t border-white/5 bg-white/5 flex gap-3 items-center z-10">
        {/* زر الميكروفون للكتابة الصوتية */}
        <button 
          type="button"
          onClick={toggleListening}
          className={`p-3.5 rounded-2xl border transition-all ${
            isListening 
              ? 'bg-brandRed/20 border-brandRed text-brandRed animate-pulse shadow-lg shadow-brandRed/20' 
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
          }`}
          title={isListening ? "جاري الاستماع... اضغط للإيقاف" : "اضغط للتحدث باللغة العربية"}
        >
          {isListening ? <MicOff className="h-4.5 w-4.5" /> : <Mic className="h-4.5 w-4.5" />}
        </button>

        <input 
          type="text" 
          value={inputVal}
          onChange={handleInputChange}
          className="flex-1 glass-input p-3.5 rounded-2xl text-xs"
          placeholder={isListening ? "تحدث الآن، جاري تحويل صوتك لنص..." : "اكتب رسالة لـ وفاء، أو اكتب علامة (/) للأوامر السريعة..."}
        />
        <button 
          type="submit"
          disabled={loading || !inputVal.trim()}
          className="p-3.5 rounded-2xl bg-accent text-white shadow-lg shadow-accent/20 hover:opacity-90 transition-all disabled:opacity-40"
        >
          <Send className="h-4.5 w-4.5 transform -rotate-45" />
        </button>
      </form>
      
    </div>
  );
}

export default AIChat;
