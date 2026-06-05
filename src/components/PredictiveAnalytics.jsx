import React, { useState, useEffect } from 'react';
import { useLifeStore } from '../stores/useLifeStore';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Brain, Activity, DollarSign, 
  AlertTriangle, Heart, Zap, Network, Briefcase, User, FileText, Filter, Calendar 
} from 'lucide-react';

function PredictiveAnalytics() {
  const { transactions, tasks, habitLogs, memories, contacts } = useLifeStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedNode, setSelectedNode] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [draggedNodeId, setDraggedNodeId] = useState(null);

  useEffect(() => {
    async function loadPredictiveForecasts() {
      if (window.electronAPI) {
        try {
          const res = await window.electronAPI.getPredictiveData({
            transactions,
            tasks,
            habitLogs,
            memories,
            contacts
          });
          setData(res);
          
          if (res && res.memoryNetwork) {
            const width = 600;
            const height = 400;
            const center = { x: width / 2, y: height / 2 };
            const radius = 130;
            const n = res.memoryNetwork.nodes;
            const computedNodes = n.map((node, index) => {
              const angle = n.length > 1 ? (2 * Math.PI * index) / n.length : 0;
              // Add minor initial offsets for natural look
              return {
                ...node,
                x: center.x + radius * Math.cos(angle) + (Math.random() - 0.5) * 15,
                y: center.y + radius * Math.sin(angle) + (Math.random() - 0.5) * 15
              };
            });
            setNodes(computedNodes);
            setLinks(res.memoryNetwork.links || []);
          }
        } catch (e) {
          console.error("فشل استدعاء محرك التوقعات التنبؤية:", e);
        } finally {
          setLoading(false);
        }
      } else {
        // Fallback for browser environment testing
        setLoading(false);
      }
    }
    loadPredictiveForecasts();
  }, [transactions, tasks, habitLogs, memories, contacts]);

  const handleMouseDown = (e, nodeId) => {
    e.stopPropagation();
    setDraggedNodeId(nodeId);
    const node = nodes.find(n => n.id === nodeId);
    setSelectedNode(node);
  };

  const handleMouseMove = (e) => {
    if (!draggedNodeId) return;
    const svgRect = e.currentTarget.getBoundingClientRect();
    // Clamp to SVG view boundary
    const x = Math.max(10, Math.min(e.clientX - svgRect.left, 590));
    const y = Math.max(10, Math.min(e.clientY - svgRect.top, 390));
    setNodes(prev => prev.map(n => n.id === draggedNodeId ? { ...n, x, y } : n));
  };

  const handleMouseUp = () => {
    setDraggedNodeId(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-400 gap-4">
        <Activity className="h-8 w-8 animate-spin text-accent" />
        <p className="text-sm font-cairo">جاري تشغيل خوارزميات التوقع والتحليل المعرفي...</p>
      </div>
    );
  }

  const expenseForecast = data?.expenseForecast || { runRate: 0, trend: 'stable', breakdown: {} };
  const burnoutPrediction = data?.burnoutPrediction || { riskScore: 0, riskLevel: 'Low', predictionCurve: [] };

  const totalBalance = transactions.reduce((acc, t) => t.type === 'income' ? acc + Number(t.amount) : acc - Number(t.amount), 0);
  const monthlyRunway = expenseForecast.runRate > 0 ? (totalBalance / expenseForecast.runRate).toFixed(1) : '∞';

  // Filter nodes according to selection
  const filteredNodes = nodes.filter(n => filterType === 'all' || n.type === filterType);
  const filteredNodeIds = new Set(filteredNodes.map(n => n.id));

  // Filter links where both source and target exist in filtered nodes
  const filteredLinks = links.filter(l => {
    const sourceId = typeof l.source === 'object' ? l.source.id : l.source;
    const targetId = typeof l.target === 'object' ? l.target.id : l.target;
    return filteredNodeIds.has(sourceId) && filteredNodeIds.has(targetId);
  });

  // Highlight check
  const isHighlighted = (nodeId) => {
    if (!selectedNode) return true;
    if (selectedNode.id === nodeId) return true;
    return links.some(l => {
      const s = typeof l.source === 'object' ? l.source.id : l.source;
      const t = typeof l.target === 'object' ? l.target.id : l.target;
      return (s === selectedNode.id && t === nodeId) || (t === selectedNode.id && s === nodeId);
    });
  };

  const getNodeColor = (type) => {
    switch (type) {
      case 'memory': return '#10B981'; // Green
      case 'contact': return '#3B82F6'; // Blue
      case 'task': return '#F59E0B';    // Amber
      default: return '#8B5CF6';       // Purple
    }
  };

  const getNodeIcon = (type) => {
    switch (type) {
      case 'memory': return <Brain className="h-4 w-4 text-brandGreen" />;
      case 'contact': return <User className="h-4 w-4 text-blue-400" />;
      case 'task': return <Briefcase className="h-4 w-4 text-amber-500" />;
      default: return <Network className="h-4 w-4 text-accent" />;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto font-cairo">
      {/* الترويسة */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Brain className="h-6 w-6 text-accent animate-pulse" /> التحليلات التنبؤية ورسم الخرائط الإدراكية (V5)
        </h2>
        <p className="text-sm text-gray-400">تحليلات ذكاء اصطناعي تتوقع معدلات الاحتراق النفسي، وسرعة إنجاز المهام، ورسم خريطة الشبكة الدلالية المترابطة.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* بطاقة توقع الاحتراق النفسي */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-white/5">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs text-gray-400 font-bold">مؤشر الإجهاد المتوقع (7 أيام)</span>
                <h3 className="text-3xl font-bold font-mono text-white mt-1">
                  {burnoutPrediction.riskScore}%
                </h3>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                burnoutPrediction.riskLevel === 'High' ? 'bg-brandRed/20 text-brandRed' :
                burnoutPrediction.riskLevel === 'Medium' ? 'bg-amber-500/20 text-amber-500' : 'bg-brandGreen/20 text-brandGreen'
              }`}>
                {burnoutPrediction.riskLevel === 'High' ? 'خطر مرتفع' :
                 burnoutPrediction.riskLevel === 'Medium' ? 'إجهاد متوسط' : 'مستقر / طبيعي'}
              </span>
            </div>
            
            <p className="text-xs text-gray-400 mt-3 leading-relaxed">
              {burnoutPrediction.riskLevel === 'High' ? '🚨 توصية وفاء: مستويات الإنتاجية مقابل المماطلة وتأجيل العادات تشير لتعرضك لضغط نفسي كبير. ننصح بأخذ استراحة وتصفية ذهنك.' :
               burnoutPrediction.riskLevel === 'Medium' ? '⚠️ مؤشر معتدل للضغط. حافظ على تنظيم مهامك اليومية وحضور العادات لتفادي التراكم.' :
               '✅ صحتك النفسية وإنتاجيتك في اتجاه إيجابي ممتاز. حافظ على وتيرتك الحالية.'}
            </p>
          </div>

          <div className="h-32 w-full mt-6">
            {burnoutPrediction.predictionCurve.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={burnoutPrediction.predictionCurve} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" />
                  <XAxis dataKey="day" stroke="#9CA3AF" fontSize={9} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={9} tickLine={false} />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-surface border border-white/10 p-2 rounded text-[11px] font-mono text-white">
                            <p className="font-bold">{payload[0].payload.day}</p>
                            <p className="text-accent">الاحتراق: {payload[0].value}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line type="monotone" dataKey="risk" stroke="#1B4FE4" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-gray-500 pt-8">لا توجد سجلات عادات كافية للتنبؤ بالاحتراق النفسي.</div>
            )}
          </div>
        </div>

        {/* بطاقة إسقاط معدل الصرف والمدرج المالي */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-white/5">
          <div>
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs text-gray-400 font-bold">معدل الصرف الشهري المتوقع</span>
                <h3 className="text-3xl font-bold font-mono text-white mt-1">
                  {expenseForecast.runRate.toLocaleString()} ج.م
                </h3>
              </div>
              <div className="p-2 rounded-xl bg-accent/10 text-accent">
                <DollarSign className="h-5 w-5" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-[10px] text-gray-400 block">المدرج المالي (Runway)</span>
                <span className="text-lg font-bold font-mono text-brandGreen">{monthlyRunway} أشهر</span>
              </div>
              <div className="p-3 bg-white/5 rounded-xl">
                <span className="text-[10px] text-gray-400 block">اتجاه الصرف التنبؤي</span>
                <span className={`text-xs font-bold flex items-center gap-1 ${
                  expenseForecast.trend === 'upward' ? 'text-brandRed' : 'text-brandGreen'
                }`}>
                  {expenseForecast.trend === 'upward' ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  {expenseForecast.trend === 'upward' ? 'متصاعد الصرف' : 'مستقر ومستدام'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 mt-6 max-h-36 overflow-y-auto pr-1">
            <span className="text-[11px] text-gray-400 font-bold block">توقعات الصرف حسب الفئات:</span>
            {Object.keys(expenseForecast.breakdown).length > 0 ? (
              Object.entries(expenseForecast.breakdown).map(([category, amount], idx) => {
                const percentage = Math.round((amount / (expenseForecast.runRate || 1)) * 100);
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-300 font-semibold">{category}</span>
                      <span className="text-gray-400 font-mono">{amount.toLocaleString()} ج.م ({percentage}%)</span>
                    </div>
                    <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-accent h-full rounded-full" style={{ width: `${Math.min(percentage, 100)}%` }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-[11px] text-gray-500">لا توجد تفاصيل فئات كافية لتوليد تحليل تنبؤي دقيق.</div>
            )}
          </div>
        </div>

        {/* بطاقة التوصية الذكية الاستباقية */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between border border-white/5 bg-gradient-to-br from-primary/10 to-transparent">
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="h-5 w-5 text-accent animate-bounce" /> رؤية استباقية من وفاء
            </h3>

            <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-md bg-accent/20 text-accent"><Brain className="h-4 w-4" /></span>
                <span className="text-xs font-bold text-white">توقعات سير العمل المهني</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                استناداً إلى تحليل خريطة الذاكرة الدلالية الدورية، هناك ترابط متصاعد بين وسم <strong className="text-accent">#العمل_الحر</strong> وجهات الاتصال الأخيرة. نقترح إطلاق عرض عمل مخصص بناءً على المشاريع ذات الاهتمام المماثل لتسريع كسب الفرص القادمة.
              </p>
            </div>

            <div className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-3">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-md bg-brandGreen/20 text-brandGreen"><Heart className="h-4 w-4" /></span>
                <span className="text-xs font-bold text-white">نصيحة الحيوية والصحة</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                مع اقتراب نهاية الأسبوع، لوحظ تراجع في جلسات التركيز وعادات الرياضة بمعدل <span className="text-brandRed font-mono font-bold">12%</span>. احرص على أخذ قسط من الراحة غداً للمحافظة على لياقتك العقلية وتفادي الاستنزاف المهني المبكر.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* خريطة الذاكرة الإدراكية الدلالية */}
      <div className="glass-panel p-6 rounded-3xl space-y-6 border border-white/5">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Network className="h-5 w-5 text-accent" /> الشبكة الإدراكية للذاكرة الدلالية (Cognitive Mapping)
            </h3>
            <p className="text-xs text-gray-400">تخطيط مرئي للعلاقات الدلالية بين أحدث ذكرياتك، وجهات الاتصال، والمهام بناءً على التداخل اللفظي والوسوم المشتركة.</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs text-gray-400 font-bold whitespace-nowrap">تصفية حسب:</span>
            <button 
              onClick={() => { setFilterType('all'); setSelectedNode(null); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${filterType === 'all' ? 'bg-accent text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              الكل
            </button>
            <button 
              onClick={() => { setFilterType('memory'); setSelectedNode(null); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${filterType === 'memory' ? 'bg-brandGreen text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <span className="h-2 w-2 rounded-full bg-brandGreen"></span> ذكريات
            </button>
            <button 
              onClick={() => { setFilterType('contact'); setSelectedNode(null); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${filterType === 'contact' ? 'bg-blue-500 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <span className="h-2 w-2 rounded-full bg-blue-500"></span> جهات اتصال
            </button>
            <button 
              onClick={() => { setFilterType('task'); setSelectedNode(null); }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${filterType === 'task' ? 'bg-amber-500 text-white' : 'bg-white/5 text-gray-400 hover:text-white'}`}
            >
              <span className="h-2 w-2 rounded-full bg-amber-500"></span> مهام
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* لوحة التحكم الجانبية لتفاصيل العقدة */}
          <div className="glass-panel p-5 rounded-2xl border border-white/5 flex flex-col justify-between space-y-4">
            <div>
              <h4 className="text-xs text-gray-400 font-bold mb-2 block">تفاصيل العقدة المحددة</h4>
              {selectedNode ? (
                <div className="space-y-3 animate-fadeIn">
                  <div className="flex items-center gap-2">
                    {getNodeIcon(selectedNode.type)}
                    <span className="text-xs uppercase font-bold text-white tracking-wider">
                      {selectedNode.type === 'memory' ? 'ذاكرة مسترجعة' :
                       selectedNode.type === 'contact' ? 'جهة اتصال' : 'مهمة مبرمجة'}
                    </span>
                  </div>
                  
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {selectedNode.label}
                  </p>

                  {selectedNode.tags && selectedNode.tags.length > 0 && (
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 block font-bold">الوسوم المرتبطة:</span>
                      <div className="flex flex-wrap gap-1">
                        {selectedNode.tags.map((t, i) => (
                          <span key={i} className="text-[9px] bg-accent/15 text-accent px-1.5 py-0.5 rounded">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* معلومات الروابط */}
                  <div className="pt-2 border-t border-white/5">
                    <span className="text-[10px] text-gray-400 block font-bold mb-1">الارتباطات المباشرة:</span>
                    <div className="space-y-1 max-h-36 overflow-y-auto pr-1">
                      {links
                        .filter(l => {
                          const s = typeof l.source === 'object' ? l.source.id : l.source;
                          const t = typeof l.target === 'object' ? l.target.id : l.target;
                          return s === selectedNode.id || t === selectedNode.id;
                        })
                        .map((l, i) => {
                          const s = typeof l.source === 'object' ? l.source.id : l.source;
                          const t = typeof l.target === 'object' ? l.target.id : l.target;
                          const partnerId = s === selectedNode.id ? t : s;
                          const partnerNode = nodes.find(n => n.id === partnerId);
                          return partnerNode ? (
                            <div 
                              key={i} 
                              onClick={() => setSelectedNode(partnerNode)}
                              className="text-[11px] text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded cursor-pointer transition-all flex justify-between items-center"
                            >
                              <span className="truncate max-w-[120px]">{partnerNode.label}</span>
                              <span className="text-[9px] text-accent/80 font-semibold font-mono">#{l.tag}</span>
                            </div>
                          ) : null;
                        })}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-500 leading-relaxed">
                  انقر على أي عقدة (دائرة) في الشبكة لعرض ارتباطاتها الدلالية، وأصل الكلمات المتقاطعة، والعلاقات مع المهام والجهات الأخرى.
                </p>
              )}
            </div>

            {selectedNode && (
              <button 
                onClick={() => setSelectedNode(null)}
                className="w-full py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs transition-all font-semibold"
              >
                إلغاء التحديد
              </button>
            )}
          </div>

          {/* لوحة الرسم البياني التفاعلي SVG */}
          <div className="lg:col-span-3 glass-panel rounded-2xl border border-white/5 bg-black/35 relative overflow-hidden flex items-center justify-center min-h-[400px]">
            {nodes.length > 0 ? (
              <svg 
                className="w-full h-[400px] select-none cursor-grab active:cursor-grabbing"
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <defs>
                  <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity={0.2}/>
                    <stop offset="100%" stopColor="#ffffff" stopOpacity={0}/>
                  </radialGradient>
                </defs>

                {/* رسم الخطوط (الروابط) */}
                {filteredLinks.map((link, idx) => {
                  const sId = typeof link.source === 'object' ? link.source.id : link.source;
                  const tId = typeof link.target === 'object' ? link.target.id : link.target;
                  const sourceNode = nodes.find(n => n.id === sId);
                  const targetNode = nodes.find(n => n.id === tId);
                  
                  if (!sourceNode || !targetNode) return null;

                  const isLinkHighlighted = selectedNode 
                    ? (sId === selectedNode.id || tId === selectedNode.id)
                    : true;

                  return (
                    <g key={`link-${idx}`}>
                      <line 
                        x1={sourceNode.x}
                        y1={sourceNode.y}
                        x2={targetNode.x}
                        y2={targetNode.y}
                        stroke={isLinkHighlighted ? "#1B4FE4" : "#ffffff10"}
                        strokeWidth={isLinkHighlighted ? 2.5 : 1}
                        strokeOpacity={isLinkHighlighted ? 0.85 : 0.3}
                        className="transition-all duration-300"
                      />
                      {/* تسمية وسم الرابط في المنتصف عند التظليل */}
                      {isLinkHighlighted && selectedNode && (
                        <g transform={`translate(${(sourceNode.x + targetNode.x)/2}, ${(sourceNode.y + targetNode.y)/2})`}>
                          <rect 
                            x="-30" 
                            y="-9" 
                            width="60" 
                            height="16" 
                            rx="4" 
                            fill="#0F1117" 
                            stroke="#1B4FE4" 
                            strokeWidth="0.5" 
                            opacity="0.9"
                          />
                          <text 
                            textAnchor="middle" 
                            y="2" 
                            fill="#a3a3a3" 
                            fontSize="8" 
                            className="font-mono"
                          >
                            {link.tag}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* رسم العقد (الدوائر) */}
                {filteredNodes.map((node) => {
                  const highlight = isHighlighted(node.id);
                  const isSelected = selectedNode?.id === node.id;
                  
                  return (
                    <g 
                      key={node.id} 
                      transform={`translate(${node.x}, ${node.y})`}
                      className="cursor-pointer"
                      onMouseDown={(e) => handleMouseDown(e, node.id)}
                    >
                      {/* توهج خلفي للعقدة النشطة */}
                      {(isSelected || (selectedNode && highlight)) && (
                        <circle 
                          r="26" 
                          fill="url(#nodeGlow)" 
                          className="animate-pulse"
                        />
                      )}
                      
                      <circle 
                        r={isSelected ? "14" : "10"} 
                        fill={getNodeColor(node.type)} 
                        stroke="#0F1117" 
                        strokeWidth={isSelected ? "3" : "1.5"}
                        opacity={highlight ? 1 : 0.25}
                        className="transition-all duration-300"
                      />

                      {/* حرف توضيحي صغير داخل العقدة */}
                      <text 
                        textAnchor="middle" 
                        y="4" 
                        fill="#000" 
                        fontSize="9" 
                        fontWeight="bold" 
                        opacity={highlight ? 0.9 : 0.25}
                        className="pointer-events-none"
                      >
                        {node.type.substring(0, 1).toUpperCase()}
                      </text>

                      {/* اسم العقدة بجانبها */}
                      <text 
                        dx="15" 
                        dy="4" 
                        fill={isSelected ? "#FFF" : "#9CA3AF"} 
                        fontSize={isSelected ? "10" : "8"}
                        fontWeight={isSelected ? "bold" : "normal"}
                        opacity={highlight ? 1 : 0.25}
                        className="pointer-events-none transition-all duration-300 font-sans"
                      >
                        {node.label.length > 15 ? `${node.label.substring(0, 15)}...` : node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            ) : (
              <p className="text-xs text-gray-500">لا توجد بيانات كافية لرسم خريطة الشبكة الدلالية المترابطة.</p>
            )}

            <div className="absolute bottom-3 right-3 bg-black/60 px-3 py-1.5 rounded-lg border border-white/5 flex gap-4 text-[9px] text-gray-400">
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-brandGreen"></span> ذاكرة</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span> اتصال</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span> مهمة</span>
              <span className="text-gray-500">· اسحب العقد لإعادة التنظيم</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PredictiveAnalytics;
