// محرك التعلم والرؤى الاستباقية — يولد برومبتات ذكية ورؤى مبنية على الأنماط

/**
 * بناء برومبت ملخص الصباح المخصص
 * @param {object} state - حالة التطبيق الحالية {tasks, habits, finances, mood, content, proposals}
 * @param {object} patterns - الأنماط المكتشفة من pattern-detector
 * @param {string} memoryContext - سياق الذاكرة من memory-engine
 * @returns {string} برومبت جاهز لإرساله للذكاء الاصطناعي
 */
function generateMorningBriefPrompt(state, patterns, memoryContext) {
  const today = new Date();
  const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const todayName = dayNames[today.getDay()];

  // توقع الطاقة بناءً على أنماط يوم الأسبوع
  let energyPrediction = '';
  if (patterns.productivity?.mostProductiveDay) {
    const bestDay = patterns.productivity.mostProductiveDay.day;
    if (todayName === bestDay) {
      energyPrediction = `اليوم ${todayName} — يومك الأكثر إنتاجية تاريخياً! استغل طاقتك العالية.`;
    } else {
      energyPrediction = `اليوم ${todayName}. يومك الأقوى عادةً هو ${bestDay}.`;
    }
  }

  // المهام ذات الأولوية العالية
  const pendingTasks = (state.tasks || [])
    .filter(t => t.status !== 'completed' && t.status !== 'done')
    .sort((a, b) => {
      const priorityOrder = { high: 0, urgent: 0, medium: 1, low: 2 };
      return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
    });
  const top3Tasks = pendingTasks.slice(0, 3);

  // حالة العادات اليوم
  const todayHabits = (state.habits || []).map(h => h.name).join('، ') || 'لا توجد عادات محددة';

  // التنبيهات المالية
  let financialAlert = '';
  if (patterns.financial) {
    const lastMonth = patterns.financial.monthlyTrend?.[patterns.financial.monthlyTrend.length - 1];
    if (lastMonth && lastMonth.net < 0) {
      financialAlert = `⚠️ الشهر الماضي كان به عجز مالي بقيمة ${Math.abs(lastMonth.net)}. راقب إنفاقك اليوم.`;
    }
  }

  // تذكيرات المحتوى
  let contentReminder = '';
  if (state.content) {
    const lastPublished = state.content.lastPublishedDate;
    if (lastPublished) {
      const daysSince = Math.floor((Date.now() - new Date(lastPublished).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince > 5) {
        contentReminder = `📝 آخر محتوى نشرته كان قبل ${daysSince} يوم. حان وقت النشر!`;
      }
    }
  }

  // آخر حالة مزاجية
  const lastMood = (state.mood || [])[0];
  const moodNote = lastMood ? `آخر مزاج مسجل: ${lastMood.mood} ${lastMood.notes ? `(${lastMood.notes})` : ''}` : '';

  const prompt = `أنتِ وفاء، المساعدة الذكية لـ LifeOS. أنشئ ملخصاً صباحياً مخصصاً ومحفزاً بالعربية.

📅 التاريخ: ${today.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}

⚡ توقع الطاقة:
${energyPrediction || 'لا توجد بيانات كافية لتوقع الطاقة.'}

📋 أهم 3 مهام لليوم:
${top3Tasks.length > 0
    ? top3Tasks.map((t, i) => `${i + 1}. [${t.priority || 'متوسط'}] ${t.title}${t.due_date ? ` (الموعد: ${t.due_date})` : ''}`).join('\n')
    : 'لا توجد مهام معلقة — يوم رائع لبدء شيء جديد!'}

${financialAlert ? `💰 تنبيه مالي:\n${financialAlert}` : ''}

${contentReminder ? `🖊️ تذكير محتوى:\n${contentReminder}` : ''}

🏃 العادات المطلوبة اليوم:
${todayHabits}

${moodNote ? `🎭 الحالة المزاجية:\n${moodNote}` : ''}

${memoryContext ? `\n${memoryContext}` : ''}

المطلوب: اكتب ملخصاً صباحياً مختصراً وعملياً يتضمن:
1. تحية صباحية دافئة ومخصصة
2. توقع طاقة اليوم مع نصيحة
3. أولويات اليوم الثلاث مع نصيحة سريعة لكل مهمة
4. أي تنبيهات مالية أو تذكيرات مهمة
5. حالة العادات والتشجيع
6. رسالة تحفيزية قصيرة مناسبة ليوم ${todayName}

استخدم الرموز التعبيرية واجعل الرسالة دافئة ومنظمة.`;

  return prompt;
}

/**
 * بناء برومبت المراجعة الأسبوعية
 * @param {object} state - حالة التطبيق
 * @param {object} patterns - الأنماط المكتشفة
 * @param {string} memoryContext - سياق الذاكرة
 * @returns {string} برومبت المراجعة الأسبوعية
 */
function generateWeeklyReviewPrompt(state, patterns, memoryContext) {
  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // المهام المكتملة هذا الأسبوع
  const completedThisWeek = (state.tasks || []).filter(t => {
    if (t.status !== 'completed' && t.status !== 'done') return false;
    if (!t.completed_at) return false;
    return new Date(t.completed_at) >= weekAgo;
  });

  // المهام المتأخرة
  const overdueTasks = (state.tasks || []).filter(t => {
    if (t.status === 'completed' || t.status === 'done') return false;
    if (!t.due_date) return false;
    return new Date(t.due_date) < now;
  });

  // إحصائيات العادات
  const habitStats = patterns.habits || {};

  // المالية
  const financialSummary = patterns.financial || {};

  // العمل الحر
  const freelanceSummary = patterns.freelance || {};

  const prompt = `أنتِ وفاء، المساعدة الذكية لـ LifeOS. أنشئ مراجعة أسبوعية شاملة بالعربية.

📊 بيانات الأسبوع (${weekAgo.toLocaleDateString('ar-EG')} — ${now.toLocaleDateString('ar-EG')}):

✅ المهام المنجزة: ${completedThisWeek.length}
${completedThisWeek.length > 0
    ? completedThisWeek.map(t => `  - ${t.title}`).join('\n')
    : '  لم تُنجز أي مهام هذا الأسبوع.'}

⏰ المهام المتأخرة: ${overdueTasks.length}
${overdueTasks.length > 0
    ? overdueTasks.map(t => `  - ${t.title} (كان موعدها: ${t.due_date})`).join('\n')
    : '  لا توجد مهام متأخرة — ممتاز!'}

📈 الإنتاجية:
  - معدل الإنجاز الكلي: ${patterns.productivity?.overallCompletionRate || 0}%
  - اليوم الأكثر إنتاجية: ${patterns.productivity?.mostProductiveDay?.day || 'غير محدد'}
  - متوسط التأخير: ${patterns.productivity?.averageDelayDays || 0} يوم

🏃 العادات:
  - أقوى عادة: ${habitStats.mostConsistent?.[0]?.name || 'غير محدد'} (${habitStats.mostConsistent?.[0]?.totalCompletions || 0} إنجاز)
  - أضعف عادة: ${habitStats.weakestHabits?.[0]?.name || 'غير محدد'}
  - أطول سلسلة: ${habitStats.longestStreaks?.[0]?.name || 'غير محدد'} (${habitStats.longestStreaks?.[0]?.longestStreak || 0} يوم)

💰 المالية:
  - إجمالي الدخل: ${financialSummary.totalIncome || 0}
  - إجمالي المصروفات: ${financialSummary.totalExpense || 0}
  - نسبة الدخل/المصروفات: ${financialSummary.incomeVsExpenseRatio || 0}

💼 العمل الحر:
  - متوسط قيمة المشروع: ${freelanceSummary.averageProjectValue || 0}
  - نسبة الساعات المدفوعة: ${freelanceSummary.billableRatio || 0}%
  - إجمالي الإيرادات: ${freelanceSummary.totalRevenue || 0}

${memoryContext ? `\n${memoryContext}` : ''}

المطلوب: اكتب مراجعة أسبوعية تتضمن:
1. 🏆 أبرز الإنجازات مع تهنئة
2. 🔍 الإخفاقات مع تحليل السبب الجذري واقتراحات عملية
3. 💪 أقوى عادة هذا الأسبوع وتشجيع
4. 🎯 أضعف منطقة وخطة تحسين بسيطة
5. 💡 تغيير صغير واحد مقترح للأسبوع القادم
6. 📋 خطة الأسبوع القادم (3-5 أهداف)

اجعل المراجعة صادقة لكن مشجعة، مع تركيز على الخطوات العملية.`;

  return prompt;
}

/**
 * توليد رؤى استباقية بناءً على شروط محددة
 * @param {object} patterns - الأنماط المكتشفة
 * @param {object} state - حالة التطبيق {tasks, proposals, content, mood, finances, habits}
 * @returns {object[]} مصفوفة رؤى {type, title, message, priority: 'low'|'medium'|'high', action}
 */
function getProactiveInsights(patterns, state) {
  const insights = [];
  const now = Date.now();

  // 1. لم يتم إرسال عرض مشروع خلال 3 أسابيع أو أكثر
  if (state.proposals) {
    const proposals = state.proposals || [];
    const sentProposals = proposals.filter(p => p.status === 'sent' || p.status === 'accepted' || p.status === 'rejected');
    const lastSent = sentProposals
      .map(p => new Date(p.created_at).getTime())
      .sort((a, b) => b - a)[0];

    const threeWeeksMs = 21 * 24 * 60 * 60 * 1000;
    if (!lastSent || (now - lastSent) > threeWeeksMs) {
      const daysSince = lastSent ? Math.floor((now - lastSent) / (1000 * 60 * 60 * 24)) : null;
      insights.push({
        type: 'no_proposals',
        title: '📝 توقف عن إرسال العروض',
        message: daysSince
          ? `لم ترسل أي عرض مشروع منذ ${daysSince} يوم. الاستمرارية في التقديم ضرورية لبناء pipeline مستقر.`
          : 'لم ترسل أي عرض مشروع حتى الآن. ابدأ بتقديم عرض واحد هذا الأسبوع!',
        priority: 'high',
        action: 'فتح مولد العروض وتقديم عرض على مشروع مناسب'
      });
    }

    // 2. معدل قبول العروض أقل من 20%
    if (sentProposals.length >= 5) {
      const accepted = proposals.filter(p => p.status === 'accepted').length;
      const acceptanceRate = (accepted / sentProposals.length) * 100;
      if (acceptanceRate < 20) {
        insights.push({
          type: 'low_acceptance_rate',
          title: '📉 معدل قبول منخفض',
          message: `معدل قبول عروضك ${Math.round(acceptanceRate)}% (${accepted} من ${sentProposals.length}). راجع جودة عروضك واستهدافك للمشاريع.`,
          priority: 'high',
          action: 'مراجعة آخر 5 عروض مرفوضة وتحليل نقاط الضعف'
        });
      }
    }
  }

  // 3. فئة إنفاق تزيد 40% عن المعتاد
  if (patterns.financial?.averageCategorySpending && state.finances?.currentMonthSpending) {
    const avgSpending = patterns.financial.averageCategorySpending;
    const currentSpending = state.finances.currentMonthSpending;

    for (const [category, currentAmount] of Object.entries(currentSpending)) {
      const avg = avgSpending[category];
      if (avg && avg > 0 && currentAmount > avg * 1.4) {
        const overagePercent = Math.round(((currentAmount / avg) - 1) * 100);
        insights.push({
          type: 'spending_overage',
          title: `💸 إنفاق مرتفع: ${category}`,
          message: `إنفاقك على "${category}" هذا الشهر (${currentAmount}) أعلى بـ ${overagePercent}% من معدلك المعتاد (${avg}).`,
          priority: overagePercent > 80 ? 'high' : 'medium',
          action: `مراجعة مصروفات "${category}" وتحديد المصروفات غير الضرورية`
        });
      }
    }
  }

  // 4. لم يتم نشر محتوى خلال 7 أيام أو أكثر
  if (state.content) {
    const lastPublished = state.content.lastPublishedDate;
    if (lastPublished) {
      const daysSince = Math.floor((now - new Date(lastPublished).getTime()) / (1000 * 60 * 60 * 24));
      if (daysSince >= 7) {
        insights.push({
          type: 'content_gap',
          title: '🖊️ انقطاع عن النشر',
          message: `لم تنشر أي محتوى منذ ${daysSince} يوم. النشر المنتظم ضروري لبناء الحضور الرقمي.`,
          priority: daysSince >= 14 ? 'high' : 'medium',
          action: 'كتابة منشور قصير على LinkedIn أو تغريدة على X'
        });
      }
    } else if (!lastPublished) {
      insights.push({
        type: 'content_gap',
        title: '🖊️ لا يوجد محتوى منشور',
        message: 'لم تُسجل أي منشورات حتى الآن. ابدأ ببناء حضورك الرقمي اليوم!',
        priority: 'medium',
        action: 'كتابة أول منشور تعريفي على LinkedIn'
      });
    }
  }

  // 5. مزاج سلبي لـ 3 أيام متتالية أو أكثر
  if (state.mood && Array.isArray(state.mood)) {
    const negativeMoods = ['sad', 'angry', 'anxious', 'stressed', 'حزين', 'غاضب', 'قلق', 'متوتر', 'محبط'];
    const recentMoods = state.mood
      .filter(m => m.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 7);

    let consecutiveNegative = 0;
    for (const entry of recentMoods) {
      if (negativeMoods.includes((entry.mood || '').toLowerCase())) {
        consecutiveNegative++;
      } else {
        break;
      }
    }

    if (consecutiveNegative >= 3) {
      insights.push({
        type: 'negative_mood_streak',
        title: '😔 مزاج سلبي متكرر',
        message: `سجلت مزاجاً سلبياً لـ ${consecutiveNegative} أيام متتالية. صحتك النفسية أولوية!`,
        priority: 'high',
        action: 'خذ استراحة، تحدث مع شخص تثق به، أو مارس نشاطاً تحبه'
      });
    }
  }

  // 6. إنتاجية أقل 40% من المعتاد
  if (patterns.productivity && state.tasks) {
    const completedThisWeek = (state.tasks || []).filter(t => {
      if (t.status !== 'completed' && t.status !== 'done') return false;
      if (!t.completed_at) return false;
      const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
      return new Date(t.completed_at).getTime() >= weekAgo;
    }).length;

    // تقدير المعدل الأسبوعي من الإجمالي
    const totalCompleted = patterns.productivity.totalCompleted || 0;
    const totalTasks = patterns.productivity.totalTasks || 1;
    const completionRate = patterns.productivity.overallCompletionRate || 0;

    // إذا كان لدينا بيانات كافية
    if (totalCompleted > 4) {
      const avgWeeklyCompletion = totalCompleted / 4; // تقريب لشهر
      if (completedThisWeek < avgWeeklyCompletion * 0.6) {
        const dropPercent = Math.round((1 - completedThisWeek / avgWeeklyCompletion) * 100);
        insights.push({
          type: 'productivity_drop',
          title: '📉 انخفاض الإنتاجية',
          message: `أنجزت ${completedThisWeek} مهام هذا الأسبوع فقط — أقل بـ ${dropPercent}% من معدلك المعتاد (${Math.round(avgWeeklyCompletion)}).`,
          priority: dropPercent > 60 ? 'high' : 'medium',
          action: 'اختر مهمة واحدة سهلة وأنجزها الآن لاستعادة الزخم'
        });
      }
    }
  }

  // ترتيب الرؤى حسب الأولوية
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  insights.sort((a, b) => (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1));

  return insights;
}

module.exports = {
  generateMorningBriefPrompt,
  generateWeeklyReviewPrompt,
  getProactiveInsights
};
