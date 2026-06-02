import React, { useState, useEffect, useRef } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  Plus, 
  Trash2, 
  Check, 
  Play, 
  Pause, 
  RotateCcw, 
  Clock, 
  AlertTriangle,
  Award,
  BookOpen,
  Volume2,
  VolumeX,
  Wind,
  Waves,
  Sparkles
} from 'lucide-react';

function Tasks() {
  const { tasks, addTask, updateTask, deleteTask } = useLifeStore();
  const [showAddForm, setShowAddForm] = useState(false);
  
  // حقول إضافة مهمة جديدة
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('neither');
  const [newEstMinutes, setNewEstMinutes] = useState(30);
  const [newDueDate, setNewDueDate] = useState('');
  const [newTagsStr, setNewTagsStr] = useState('');

  // إعدادات مؤقت بومودورو
  const [selectedTask, setSelectedTask] = useState(null);
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [pomodoroSessions, setPomodoroSessions] = useState(0);
  
  const timerRef = useRef(null);

  // V3: مشغل صوتيات أجواء التركيز الذاتي (Ambience Synthesizer)
  const audioCtxRef = useRef(null);
  const tracksRef = useRef({
    brownNoise: { source: null, gainNode: null, interval: null },
    oceanWaves: { source: null, gainNode: null, interval: null },
    gentleWind: { source: null, gainNode: null, filter: null, interval: null }
  });

  const [activeTracks, setActiveTracks] = useState({
    brownNoise: false,
    oceanWaves: false,
    gentleWind: false
  });

  const [volumes, setVolumes] = useState({
    brownNoise: 0.5,
    oceanWaves: 0.5,
    gentleWind: 0.5
  });

  const initAudioCtx = () => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  const startBrownNoise = () => {
    initAudioCtx();
    const ctx = audioCtxRef.current;
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 350;

    const gainNode = ctx.createGain();
    gainNode.gain.value = volumes.brownNoise * 0.15;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();

    tracksRef.current.brownNoise.source = source;
    tracksRef.current.brownNoise.gainNode = gainNode;
  };

  const stopBrownNoise = () => {
    if (tracksRef.current.brownNoise.source) {
      try { tracksRef.current.brownNoise.source.stop(); } catch(e){}
      tracksRef.current.brownNoise.source = null;
    }
  };

  const startOceanWaves = () => {
    initAudioCtx();
    const ctx = audioCtxRef.current;
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 380;

    const gainNode = ctx.createGain();
    gainNode.gain.value = 0;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();

    let t = 0;
    const interval = setInterval(() => {
      t += 0.1;
      const mod = (Math.sin(t / 1.8) + 1) / 2;
      const currentVol = volumes.oceanWaves * 0.15;
      if (gainNode && ctx) {
        gainNode.gain.setValueAtTime(currentVol * (0.15 + mod * 0.85), ctx.currentTime);
      }
    }, 100);

    tracksRef.current.oceanWaves.source = source;
    tracksRef.current.oceanWaves.gainNode = gainNode;
    tracksRef.current.oceanWaves.interval = interval;
  };

  const stopOceanWaves = () => {
    if (tracksRef.current.oceanWaves.source) {
      try { tracksRef.current.oceanWaves.source.stop(); } catch(e){}
      tracksRef.current.oceanWaves.source = null;
    }
    if (tracksRef.current.oceanWaves.interval) {
      clearInterval(tracksRef.current.oceanWaves.interval);
      tracksRef.current.oceanWaves.interval = null;
    }
  };

  const startGentleWind = () => {
    initAudioCtx();
    const ctx = audioCtxRef.current;
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.5;
    filter.frequency.value = 400;

    const gainNode = ctx.createGain();
    gainNode.gain.value = volumes.gentleWind * 0.08;

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);
    source.start();

    let t = 0;
    const interval = setInterval(() => {
      t += 0.08;
      const freqMod = Math.sin(t / 2.2);
      const targetFreq = 420 + freqMod * 160;
      if (filter && ctx) {
        filter.frequency.setValueAtTime(targetFreq, ctx.currentTime);
      }
    }, 100);

    tracksRef.current.gentleWind.source = source;
    tracksRef.current.gentleWind.gainNode = gainNode;
    tracksRef.current.gentleWind.filter = filter;
    tracksRef.current.gentleWind.interval = interval;
  };

  const stopGentleWind = () => {
    if (tracksRef.current.gentleWind.source) {
      try { tracksRef.current.gentleWind.source.stop(); } catch(e){}
      tracksRef.current.gentleWind.source = null;
    }
    if (tracksRef.current.gentleWind.interval) {
      clearInterval(tracksRef.current.gentleWind.interval);
      tracksRef.current.gentleWind.interval = null;
    }
  };

  const toggleTrack = (trackName) => {
    const isActive = activeTracks[trackName];
    const newActiveState = !isActive;
    setActiveTracks(prev => ({ ...prev, [trackName]: newActiveState }));

    if (newActiveState) {
      if (trackName === 'brownNoise') startBrownNoise();
      if (trackName === 'oceanWaves') startOceanWaves();
      if (trackName === 'gentleWind') startGentleWind();
    } else {
      if (trackName === 'brownNoise') stopBrownNoise();
      if (trackName === 'oceanWaves') stopOceanWaves();
      if (trackName === 'gentleWind') stopGentleWind();
    }
  };

  const handleVolumeChange = (trackName, value) => {
    setVolumes(prev => ({ ...prev, [trackName]: value }));
    const gainNode = tracksRef.current[trackName].gainNode;
    if (gainNode && audioCtxRef.current) {
      const multiplier = trackName === 'gentleWind' ? 0.08 : 0.15;
      gainNode.gain.setValueAtTime(value * multiplier, audioCtxRef.current.currentTime);
    }
  };

  // إيقاف الصوتيات عند مغادرة الشاشة
  useEffect(() => {
    return () => {
      stopBrownNoise();
      stopOceanWaves();
      stopGentleWind();
    };
  }, []);

  // تحديث المؤقت كل ثانية
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        if (timerSeconds > 0) {
          setTimerSeconds(timerSeconds - 1);
        } else if (timerSeconds === 0) {
          if (timerMinutes === 0) {
            // انتهاء جلسة البومودورو
            setTimerActive(false);
            clearInterval(timerRef.current);
            setPomodoroSessions(prev => prev + 1);
            
            // إضافة الوقت المستغرق للمهمة المحددة إن وُجدت
            if (selectedTask) {
              updateTask(selectedTask.id, {
                actual_minutes: (selectedTask.actual_minutes || 0) + 25
              });
            }
            
            // تشغيل تنبيه بسيط عبر جهاز صوت الويب الافتراضي
            try {
              const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
              const osc = audioCtx.createOscillator();
              osc.type = 'sine';
              osc.frequency.setValueAtTime(880, audioCtx.currentTime); // A5 note
              osc.connect(audioCtx.destination);
              osc.start();
              osc.stop(audioCtx.currentTime + 0.3);
            } catch (e) {
              console.log("صوت التنبيه غير مدعوم:", e);
            }
            
            alert('أحسنت! انتهت جلسة التركيز (25 دقيقة). خذ قسطاً من الراحة الآن.');
            setTimerMinutes(25);
            setTimerSeconds(0);
          } else {
            setTimerMinutes(timerMinutes - 1);
            setTimerSeconds(59);
          }
        }
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, timerMinutes, timerSeconds, selectedTask, updateTask]);

  const handleStartTimer = () => {
    setTimerActive(true);
  };

  const handlePauseTimer = () => {
    setTimerActive(false);
  };

  const handleResetTimer = () => {
    setTimerActive(false);
    setTimerMinutes(25);
    setTimerSeconds(0);
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addTask({
      title: newTitle,
      priority: newPriority,
      estimated_minutes: Number(newEstMinutes),
      due_date: newDueDate || new Date().toISOString().split('T')[0],
      tags: newTagsStr ? newTagsStr.split(',').map(t => t.trim()) : [],
      status: 'todo'
    });

    setNewTitle('');
    setNewPriority('neither');
    setNewEstMinutes(30);
    setNewDueDate('');
    setNewTagsStr('');
    setShowAddForm(false);
  };

  const toggleTaskStatus = (task) => {
    const nextStatus = task.status === 'done' ? 'todo' : 'done';
    updateTask(task.id, { status: nextStatus });
  };

  // تفكيك المهام حسب مصفوفة أيزنهاور (Eisenhower Matrix)
  const filterByPriority = (priority) => {
    return tasks.filter(t => t.priority === priority && t.status !== 'done');
  };

  const completedTasks = tasks.filter(t => t.status === 'done');

  const matrixQuadrants = [
    { id: 'urgent_important', name: 'عاجل وهام (افعل فوراً)', desc: 'المهام الحرجة التي يجب تنفيذها اليوم لحل الأزمات.', color: 'border-brandRed/40 text-brandRed bg-brandRed/5' },
    { id: 'important', name: 'هام وغير عاجل (خطط له)', desc: 'مهام بناء البراند والتطوير الذاتي، حدد لها وقتاً مجدولاً.', color: 'border-brandGold/40 text-brandGold bg-brandGold/5' },
    { id: 'urgent', name: 'عاجل وغير هام (فوضه)', desc: 'تواصل، فواتير، أمور روتينية يمكن تفويضها أو إنجازها بسرعة.', color: 'border-brandIndigo/40 text-brandIndigo bg-brandIndigo/5' },
    { id: 'neither', name: 'غير هام وغير عاجل (احذفه)', desc: 'أنشطة تشتيت، تصفح غير هادف، قلل منها قدر الإمكان.', color: 'border-gray-500/30 text-gray-400 bg-white/5' }
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* قسم الترويسة الفاخرة وزر الإضافة */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold font-cairo text-white">إدارة المهام ومؤقت التركيز</h2>
          <p className="text-sm text-gray-400">نظّم عملك باستخدام مصفوفة أيزنهاور واستثمر وقتك بجلسات بومودورو.</p>
        </div>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary text-sm font-bold text-white px-5 py-3 rounded-xl flex items-center gap-2"
        >
          <Plus className="h-4 w-4" /> إضافة مهمة جديدة
        </button>
      </div>

      {/* نافذة / فورم إضافة المهمة */}
      {showAddForm && (
        <form onSubmit={handleAddTask} className="glass-panel p-6 rounded-2xl space-y-4 max-w-2xl animate-fadeIn">
          <h3 className="text-lg font-bold font-cairo text-white">تفاصيل المهمة الجديدة</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-gray-400 mb-1">اسم المهمة *</label>
              <input 
                type="text" 
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
                placeholder="مثال: تحضير عرض المبيعات المالي لشركة الزهور..."
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">أولوية أيزنهاور (Eisenhower Priority)</label>
              <select 
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
              >
                <option value="urgent_important">عاجل وهام (افعل فوراً)</option>
                <option value="important">هام وغير عاجل (خطط له)</option>
                <option value="urgent">عاجل وغير هام (فوضه)</option>
                <option value="neither">غير هام وغير عاجل (تخلص منه)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الوقت المقدر (بالدقائق)</label>
              <input 
                type="number" 
                min="5" 
                max="480"
                value={newEstMinutes}
                onChange={(e) => setNewEstMinutes(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">تاريخ الاستحقاق</label>
              <input 
                type="date" 
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1">الوسوم (مفصولة بفاصلة)</label>
              <input 
                type="text" 
                value={newTagsStr}
                onChange={(e) => setNewTagsStr(e.target.value)}
                className="w-full glass-input p-3 rounded-xl text-sm"
                placeholder="مثال: البراند، مالية، تواصل"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button 
              type="button" 
              onClick={() => setShowAddForm(false)}
              className="text-xs font-bold text-gray-400 hover:text-white px-4 py-2.5"
            >
              إلغاء
            </button>
            <button 
              type="submit" 
              className="btn-accent text-xs font-bold text-white px-6 py-2.5 rounded-xl"
            >
              حفظ المهمة
            </button>
          </div>
        </form>
      )}

      {/* لوحة التحكم الثنائية: المصفوفة والمؤقت */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* مصفوفة أيزنهاور (العمودين العريضين) */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-xl font-bold font-cairo text-white">مصفوفة توزيع المهام (Eisenhower Matrix)</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matrixQuadrants.map(quad => {
              const quadTasks = filterByPriority(quad.id);
              return (
                <div key={quad.id} className={`glass-panel border p-5 rounded-2xl flex flex-col justify-between ${quad.color}`}>
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold font-cairo">{quad.name}</span>
                      <span className="text-xs font-mono font-bold bg-white/10 px-2 py-0.5 rounded-md">{quadTasks.length}</span>
                    </div>
                    <p className="text-[11px] text-gray-400 mb-4">{quad.desc}</p>
                    
                    <div className="space-y-2 max-h-56 overflow-y-auto">
                      {quadTasks.map(task => (
                        <div 
                          key={task.id} 
                          onClick={() => setSelectedTask(task)}
                          className={`p-3 rounded-xl cursor-pointer flex items-center justify-between text-xs transition-all ${
                            selectedTask?.id === task.id 
                              ? 'bg-white/10 border border-white/20' 
                              : 'bg-black/10 hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2 overflow-hidden pl-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTaskStatus(task);
                              }}
                              className="h-5 w-5 rounded-md border border-white/20 hover:border-accent hover:bg-accent/10 flex items-center justify-center flex-shrink-0"
                            >
                              <Check className="h-3 w-3 text-transparent hover:text-white" />
                            </button>
                            <span className="font-semibold text-white truncate">{task.title}</span>
                          </div>
                          
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTask(task.id);
                              if (selectedTask?.id === task.id) setSelectedTask(null);
                            }}
                            className="text-gray-500 hover:text-brandRed p-1 rounded-md"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                      {quadTasks.length === 0 && (
                        <p className="text-[11px] text-gray-500 text-center py-4">فارغ حالياً.</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* قائمة المهام المكتملة حديثاً */}
          {completedTasks.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl">
              <h4 className="text-sm font-bold text-white mb-3">المهام المكتملة مؤخراً</h4>
              <div className="space-y-2">
                {completedTasks.slice(0, 5).map(task => (
                  <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 text-xs">
                    <div className="flex items-center gap-2 line-through text-gray-400">
                      <span className="p-1 rounded bg-green-500/10 text-green-500"><Check className="h-3 w-3" /></span>
                      <span>{task.title}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">الزمن الفعلي: {task.actual_minutes || 0} دقيقة</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* مؤقت بومودورو والتركيز (العمود الجانبي) */}
        <div className="glass-panel p-6 rounded-3xl space-y-8 h-fit sticky top-6">
          <div className="text-center">
            <h3 className="text-lg font-bold font-cairo text-white">مؤقت البومودورو والتركيز</h3>
            <p className="text-xs text-gray-400">ركز على مهمة واحدة لمدة 25 دقيقة متواصلة.</p>
          </div>

          {/* واجهة مؤقت بومودورو */}
          <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-white/5 border border-white/5 relative">
            <div className="text-5xl font-mono font-bold text-white mb-4">
              {String(timerMinutes).padStart(2, '0')}:{String(timerSeconds).padStart(2, '0')}
            </div>

            <div className="text-xs text-accent font-bold mb-6 flex items-center gap-1.5">
              <Award className="h-4 w-4 animate-bounce" /> جلسات التركيز المنجزة اليوم: {pomodoroSessions}
            </div>

            <div className="flex gap-4">
              {timerActive ? (
                <button 
                  onClick={handlePauseTimer}
                  className="p-3.5 rounded-full bg-brandGold text-white hover:opacity-90 shadow-lg shadow-brandGold/20"
                >
                  <Pause className="h-5 w-5" />
                </button>
              ) : (
                <button 
                  onClick={handleStartTimer}
                  className="p-3.5 rounded-full bg-brandGreen text-white hover:opacity-90 shadow-lg shadow-brandGreen/20"
                >
                  <Play className="h-5 w-5" />
                </button>
              )}
              
              <button 
                onClick={handleResetTimer}
                className="p-3.5 rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* المهمة المحددة للتركيز */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-gray-400 block">المهمة المحددة للتركيز:</span>
            {selectedTask ? (
              <div className="p-4 rounded-xl border border-brandIndigo/30 bg-brandIndigo/5">
                <p className="text-sm font-bold text-white">{selectedTask.title}</p>
                <div className="flex justify-between items-center mt-3 text-xs">
                  <span className="text-gray-400">التقدير: {selectedTask.estimated_minutes} دقيقة</span>
                  <span className="text-accent font-mono">الفعلي: {selectedTask.actual_minutes || 0} دقيقة</span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-dashed border-white/10 text-center">
                <p className="text-xs text-gray-500">اضغط على أي مهمة في المصفوفة للتركيز عليها هنا وتشغيل المؤقت.</p>
              </div>
            )}
          </div>

          {/* V3: لوحة أجواء التركيز */}
          <div className="space-y-4 border-t border-white/5 pt-5">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 flex items-center gap-1.5">
                <Volume2 className="h-4 w-4 text-accent animate-pulse" /> أجواء التركيز المحفزة (Focus Ambient)
              </span>
            </div>

            <div className="space-y-3 bg-white/5 p-3.5 rounded-2xl border border-white/5">
              {/* صوت الضوضاء العميقة */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <button 
                    onClick={() => toggleTrack('brownNoise')}
                    className={`font-semibold transition-all ${activeTracks.brownNoise ? 'text-accent font-bold' : 'text-gray-400 hover:text-white'}`}
                  >
                    {activeTracks.brownNoise ? '■ إيقاف الضوضاء العميقة' : '▶ تشغيل الضوضاء العميقة 🔇'}
                  </button>
                  <span className="text-gray-500">Brown Noise</span>
                </div>
                {activeTracks.brownNoise && (
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={volumes.brownNoise}
                    onChange={(e) => handleVolumeChange('brownNoise', parseFloat(e.target.value))}
                    className="w-full h-1 bg-black/40 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                )}
              </div>

              {/* صوت الأمواج */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <button 
                    onClick={() => toggleTrack('oceanWaves')}
                    className={`font-semibold transition-all ${activeTracks.oceanWaves ? 'text-accent font-bold' : 'text-gray-400 hover:text-white'}`}
                  >
                    {activeTracks.oceanWaves ? '■ إيقاف أمواج البحر' : '▶ تشغيل أمواج البحر 🌊'}
                  </button>
                  <span className="text-gray-500">Ocean Waves</span>
                </div>
                {activeTracks.oceanWaves && (
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={volumes.oceanWaves}
                    onChange={(e) => handleVolumeChange('oceanWaves', parseFloat(e.target.value))}
                    className="w-full h-1 bg-black/40 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                )}
              </div>

              {/* صوت الرياح */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[10px]">
                  <button 
                    onClick={() => toggleTrack('gentleWind')}
                    className={`font-semibold transition-all ${activeTracks.gentleWind ? 'text-accent font-bold' : 'text-gray-400 hover:text-white'}`}
                  >
                    {activeTracks.gentleWind ? '■ إيقاف الرياح الهادئة' : '▶ تشغيل الرياح الهادئة 💨'}
                  </button>
                  <span className="text-gray-500">Gentle Wind</span>
                </div>
                {activeTracks.gentleWind && (
                  <input 
                    type="range" min="0" max="1" step="0.05"
                    value={volumes.gentleWind}
                    onChange={(e) => handleVolumeChange('gentleWind', parseFloat(e.target.value))}
                    className="w-full h-1 bg-black/40 rounded-lg appearance-none cursor-pointer accent-accent"
                  />
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default Tasks;
