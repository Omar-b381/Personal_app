// محرك اكتشاف الأنماط — تحليل بيانات المستخدم للكشف عن الاتجاهات والانحرافات
// جميع الدوال نقية: تأخذ بيانات وتعيد نتائج بدون أي تأثيرات جانبية

/**
 * تحليل أنماط الإنتاجية من المهام
 * @param {object[]} tasks - مصفوفة المهام {id, title, priority, status, completed_at, due_date, created_at, tags}
 * @returns {object} أنماط الإنتاجية المكتشفة
 */
function detectProductivityPatterns(tasks) {
  if (!tasks || tasks.length === 0) {
    return {
      completionRateByPriority: {},
      averageDelayDays: 0,
      mostProductiveDay: null,
      tagAnalysis: { completedTags: {}, uncompletedTags: {} }
    };
  }

  // معدل الإنجاز حسب الأولوية
  const priorityGroups = {};
  for (const task of tasks) {
    const priority = task.priority || 'medium';
    if (!priorityGroups[priority]) {
      priorityGroups[priority] = { total: 0, completed: 0 };
    }
    priorityGroups[priority].total++;
    if (task.status === 'completed' || task.status === 'done') {
      priorityGroups[priority].completed++;
    }
  }
  const completionRateByPriority = {};
  for (const [priority, data] of Object.entries(priorityGroups)) {
    completionRateByPriority[priority] = {
      total: data.total,
      completed: data.completed,
      rate: data.total > 0 ? Math.round((data.completed / data.total) * 100) : 0
    };
  }

  // متوسط أيام التأخير للمهام المتأخرة
  const overdueTasks = tasks.filter(t => {
    if (!t.due_date) return false;
    const dueDate = new Date(t.due_date);
    const completedDate = t.completed_at ? new Date(t.completed_at) : new Date();
    return completedDate > dueDate;
  });
  let averageDelayDays = 0;
  if (overdueTasks.length > 0) {
    const totalDelay = overdueTasks.reduce((sum, t) => {
      const dueDate = new Date(t.due_date);
      const endDate = t.completed_at ? new Date(t.completed_at) : new Date();
      return sum + (endDate - dueDate) / (1000 * 60 * 60 * 24);
    }, 0);
    averageDelayDays = Math.round((totalDelay / overdueTasks.length) * 10) / 10;
  }

  // اليوم الأكثر إنتاجية في الأسبوع
  const dayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const completedByDay = new Array(7).fill(0);
  const completedTasks = tasks.filter(t => t.status === 'completed' || t.status === 'done');
  for (const task of completedTasks) {
    if (task.completed_at) {
      const day = new Date(task.completed_at).getDay();
      completedByDay[day]++;
    }
  }
  const maxDayIndex = completedByDay.indexOf(Math.max(...completedByDay));
  const mostProductiveDay = completedByDay[maxDayIndex] > 0 ? {
    day: dayNames[maxDayIndex],
    dayIndex: maxDayIndex,
    completedCount: completedByDay[maxDayIndex],
    distribution: dayNames.map((name, i) => ({ day: name, count: completedByDay[i] }))
  } : null;

  // تحليل الوسوم: الأكثر شيوعاً في المهام المكتملة مقابل غير المكتملة
  const completedTags = {};
  const uncompletedTags = {};
  for (const task of tasks) {
    const tags = task.tags || [];
    const isCompleted = task.status === 'completed' || task.status === 'done';
    for (const tag of tags) {
      if (isCompleted) {
        completedTags[tag] = (completedTags[tag] || 0) + 1;
      } else {
        uncompletedTags[tag] = (uncompletedTags[tag] || 0) + 1;
      }
    }
  }

  return {
    completionRateByPriority,
    averageDelayDays,
    mostProductiveDay,
    tagAnalysis: { completedTags, uncompletedTags },
    totalTasks: tasks.length,
    totalCompleted: completedTasks.length,
    overallCompletionRate: Math.round((completedTasks.length / tasks.length) * 100)
  };
}

/**
 * تحليل الأنماط المالية من المعاملات
 * @param {object[]} transactions - {id, amount, type: 'income'|'expense', category, date, description}
 * @returns {object} الأنماط المالية المكتشفة
 */
function detectFinancialPatterns(transactions) {
  if (!transactions || transactions.length === 0) {
    return {
      topSpendingCategories: [],
      monthlyTrend: [],
      incomeVsExpenseRatio: 0,
      surplusDeficitMonths: []
    };
  }

  // أعلى فئات الإنفاق
  const categorySpending = {};
  let totalIncome = 0;
  let totalExpense = 0;

  for (const t of transactions) {
    if (t.type === 'expense') {
      const cat = t.category || 'غير مصنف';
      categorySpending[cat] = (categorySpending[cat] || 0) + Math.abs(t.amount);
      totalExpense += Math.abs(t.amount);
    } else if (t.type === 'income') {
      totalIncome += Math.abs(t.amount);
    }
  }

  const topSpendingCategories = Object.entries(categorySpending)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      percentage: totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10);

  // الاتجاه الشهري للإنفاق
  const monthlyData = {};
  for (const t of transactions) {
    const date = new Date(t.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    if (!monthlyData[monthKey]) {
      monthlyData[monthKey] = { income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      monthlyData[monthKey].income += Math.abs(t.amount);
    } else {
      monthlyData[monthKey].expense += Math.abs(t.amount);
    }
  }

  const monthlyTrend = Object.entries(monthlyData)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month,
      income: Math.round(data.income * 100) / 100,
      expense: Math.round(data.expense * 100) / 100,
      net: Math.round((data.income - data.expense) * 100) / 100
    }));

  // نسبة الدخل إلى المصروفات
  const incomeVsExpenseRatio = totalExpense > 0
    ? Math.round((totalIncome / totalExpense) * 100) / 100
    : totalIncome > 0 ? Infinity : 0;

  // الأشهر ذات الفائض/العجز
  const surplusDeficitMonths = monthlyTrend.map(m => ({
    month: m.month,
    status: m.net >= 0 ? 'فائض' : 'عجز',
    amount: Math.abs(m.net)
  }));

  return {
    topSpendingCategories,
    monthlyTrend,
    incomeVsExpenseRatio,
    surplusDeficitMonths,
    totalIncome: Math.round(totalIncome * 100) / 100,
    totalExpense: Math.round(totalExpense * 100) / 100,
    // متوسط الإنفاق الشهري لكل فئة (للمقارنة لاحقاً)
    averageCategorySpending: Object.fromEntries(
      Object.entries(categorySpending).map(([cat, total]) => [
        cat,
        Math.round((total / Math.max(monthlyTrend.length, 1)) * 100) / 100
      ])
    )
  };
}

/**
 * تحليل أنماط العادات
 * @param {object[]} habits - {id, name, frequency, target_count}
 * @param {object[]} habitLogs - {id, habit_id, completed_at, mood, notes}
 * @returns {object} أنماط العادات المكتشفة
 */
function detectHabitPatterns(habits, habitLogs) {
  if (!habits || habits.length === 0) {
    return {
      longestStreaks: [],
      mostConsistent: [],
      weakestHabits: [],
      moodCorrelation: {}
    };
  }

  const habitMap = {};
  for (const h of habits) {
    habitMap[h.id] = {
      ...h,
      logs: [],
      streak: 0,
      longestStreak: 0,
      totalCompletions: 0
    };
  }

  // ربط السجلات بالعادات
  for (const log of (habitLogs || [])) {
    if (habitMap[log.habit_id]) {
      habitMap[log.habit_id].logs.push(log);
      habitMap[log.habit_id].totalCompletions++;
    }
  }

  // حساب أطول سلسلة لكل عادة
  for (const habit of Object.values(habitMap)) {
    if (habit.logs.length === 0) continue;

    // ترتيب السجلات زمنياً
    const sortedLogs = habit.logs
      .map(l => new Date(l.completed_at))
      .sort((a, b) => a - b);

    let currentStreak = 1;
    let maxStreak = 1;
    for (let i = 1; i < sortedLogs.length; i++) {
      const diffDays = (sortedLogs[i] - sortedLogs[i - 1]) / (1000 * 60 * 60 * 24);
      if (diffDays <= 1.5) {
        // يوم متتالي (مع هامش بسيط)
        currentStreak++;
        maxStreak = Math.max(maxStreak, currentStreak);
      } else {
        currentStreak = 1;
      }
    }

    habit.longestStreak = maxStreak;

    // حساب السلسلة الحالية (من آخر سجل)
    const lastLog = sortedLogs[sortedLogs.length - 1];
    const daysSinceLastLog = (Date.now() - lastLog.getTime()) / (1000 * 60 * 60 * 24);
    habit.streak = daysSinceLastLog <= 1.5 ? currentStreak : 0;
  }

  const habitsList = Object.values(habitMap);

  // أطول السلاسل
  const longestStreaks = habitsList
    .filter(h => h.longestStreak > 0)
    .sort((a, b) => b.longestStreak - a.longestStreak)
    .slice(0, 5)
    .map(h => ({
      habitId: h.id,
      name: h.name,
      longestStreak: h.longestStreak,
      currentStreak: h.streak
    }));

  // الأكثر اتساقاً (حسب عدد الإنجازات)
  const mostConsistent = habitsList
    .filter(h => h.totalCompletions > 0)
    .sort((a, b) => b.totalCompletions - a.totalCompletions)
    .slice(0, 5)
    .map(h => ({
      habitId: h.id,
      name: h.name,
      totalCompletions: h.totalCompletions,
      currentStreak: h.streak
    }));

  // الأضعف (أقل إنجازات أو بدون سلسلة حالية)
  const weakestHabits = habitsList
    .sort((a, b) => a.totalCompletions - b.totalCompletions)
    .slice(0, 5)
    .map(h => ({
      habitId: h.id,
      name: h.name,
      totalCompletions: h.totalCompletions,
      currentStreak: h.streak
    }));

  // ارتباط المزاج بإتمام العادات
  const moodCorrelation = {};
  for (const habit of habitsList) {
    const moodsOnCompletion = habit.logs
      .filter(l => l.mood)
      .map(l => l.mood);

    if (moodsOnCompletion.length > 0) {
      const moodCounts = {};
      for (const mood of moodsOnCompletion) {
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      }
      moodCorrelation[habit.name] = {
        totalLogsWithMood: moodsOnCompletion.length,
        moodDistribution: moodCounts
      };
    }
  }

  return {
    longestStreaks,
    mostConsistent,
    weakestHabits,
    moodCorrelation
  };
}

/**
 * تحليل أنماط العمل الحر
 * @param {object[]} invoices - {id, client, amount, status, sent_at, paid_at, project_type}
 * @param {object[]} workSessions - {id, project, hours, billable, date}
 * @returns {object} أنماط العمل الحر المكتشفة
 */
function detectFreelancePatterns(invoices, workSessions) {
  if ((!invoices || invoices.length === 0) && (!workSessions || workSessions.length === 0)) {
    return {
      averageProjectValue: 0,
      highestPayingClients: [],
      billableRatio: 0,
      invoicePaymentSpeed: 0
    };
  }

  // متوسط قيمة المشروع
  const paidInvoices = (invoices || []).filter(inv => inv.status === 'paid');
  const averageProjectValue = paidInvoices.length > 0
    ? Math.round(paidInvoices.reduce((sum, inv) => sum + inv.amount, 0) / paidInvoices.length * 100) / 100
    : 0;

  // أعلى العملاء دفعاً
  const clientTotals = {};
  for (const inv of paidInvoices) {
    const client = inv.client || 'غير محدد';
    if (!clientTotals[client]) {
      clientTotals[client] = { total: 0, count: 0 };
    }
    clientTotals[client].total += inv.amount;
    clientTotals[client].count++;
  }
  const highestPayingClients = Object.entries(clientTotals)
    .map(([client, data]) => ({
      client,
      totalRevenue: Math.round(data.total * 100) / 100,
      projectCount: data.count,
      averageValue: Math.round((data.total / data.count) * 100) / 100
    }))
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, 10);

  // نسبة الساعات المدفوعة إلى غير المدفوعة
  const sessions = workSessions || [];
  const totalHours = sessions.reduce((sum, s) => sum + (s.hours || 0), 0);
  const billableHours = sessions.filter(s => s.billable).reduce((sum, s) => sum + (s.hours || 0), 0);
  const billableRatio = totalHours > 0
    ? Math.round((billableHours / totalHours) * 100)
    : 0;

  // سرعة دفع الفواتير (متوسط أيام من الإرسال إلى الدفع)
  const paidWithDates = paidInvoices.filter(inv => inv.sent_at && inv.paid_at);
  let invoicePaymentSpeed = 0;
  if (paidWithDates.length > 0) {
    const totalDays = paidWithDates.reduce((sum, inv) => {
      const sentDate = new Date(inv.sent_at);
      const paidDate = new Date(inv.paid_at);
      return sum + (paidDate - sentDate) / (1000 * 60 * 60 * 24);
    }, 0);
    invoicePaymentSpeed = Math.round((totalDays / paidWithDates.length) * 10) / 10;
  }

  return {
    averageProjectValue,
    highestPayingClients,
    billableRatio,
    billableHours: Math.round(billableHours * 10) / 10,
    totalHours: Math.round(totalHours * 10) / 10,
    invoicePaymentSpeed,
    totalRevenue: Math.round(paidInvoices.reduce((s, i) => s + i.amount, 0) * 100) / 100,
    totalInvoices: (invoices || []).length,
    paidInvoices: paidInvoices.length
  };
}

/**
 * إنشاء تنبيهات الانحراف عن الأنماط المعتادة
 * @param {object} currentData - بيانات الأسبوع الحالي {tasksCompleted, totalSpending, categorySpending, habitsCompleted, moodEntries, proposalsSent}
 * @param {object} patterns - الأنماط التاريخية من الدوال الأخرى
 * @returns {object[]} مصفوفة تنبيهات {type, message, severity: 'low'|'medium'|'high'}
 */
function generateAnomalyAlerts(currentData, patterns) {
  const alerts = [];

  if (!currentData || !patterns) return alerts;

  // 1. انخفاض الإنتاجية
  if (patterns.productivity && currentData.tasksCompleted !== undefined) {
    const avgWeekly = patterns.productivity.totalCompleted
      ? patterns.productivity.totalCompleted / 4 // تقريب شهري
      : 0;
    if (avgWeekly > 0 && currentData.tasksCompleted < avgWeekly * 0.6) {
      alerts.push({
        type: 'productivity_drop',
        message: `⚠️ إنتاجيتك هذا الأسبوع (${currentData.tasksCompleted} مهام) أقل بـ ${Math.round((1 - currentData.tasksCompleted / avgWeekly) * 100)}% من المعدل المعتاد`,
        severity: 'medium'
      });
    }
  }

  // 2. زيادة الإنفاق في فئة معينة
  if (patterns.financial && currentData.categorySpending) {
    const avgCategorySpending = patterns.financial.averageCategorySpending || {};
    for (const [category, amount] of Object.entries(currentData.categorySpending)) {
      const avg = avgCategorySpending[category] || 0;
      if (avg > 0 && amount > avg * 1.4) {
        alerts.push({
          type: 'spending_spike',
          message: `💰 إنفاقك على "${category}" هذا الشهر (${amount}) أعلى بـ ${Math.round(((amount / avg) - 1) * 100)}% من المعتاد`,
          severity: amount > avg * 2 ? 'high' : 'medium'
        });
      }
    }
  }

  // 3. إجمالي الإنفاق مرتفع
  if (patterns.financial && currentData.totalSpending !== undefined) {
    const avgMonthlyExpense = patterns.financial.totalExpense
      ? patterns.financial.totalExpense / Math.max(patterns.financial.monthlyTrend?.length || 1, 1)
      : 0;
    if (avgMonthlyExpense > 0 && currentData.totalSpending > avgMonthlyExpense * 1.3) {
      alerts.push({
        type: 'total_spending_high',
        message: `🔴 إجمالي إنفاقك هذا الشهر (${currentData.totalSpending}) تجاوز المعدل الشهري بنسبة ${Math.round(((currentData.totalSpending / avgMonthlyExpense) - 1) * 100)}%`,
        severity: 'high'
      });
    }
  }

  // 4. انقطاع العادات
  if (currentData.habitsCompleted !== undefined && patterns.habits) {
    const avgConsistent = patterns.habits.mostConsistent?.[0]?.totalCompletions || 0;
    if (avgConsistent > 0 && currentData.habitsCompleted === 0) {
      alerts.push({
        type: 'habit_break',
        message: '🔄 لم تكمل أي عادة هذا الأسبوع — حاول العودة لروتينك حتى لو بخطوة صغيرة',
        severity: 'medium'
      });
    }
  }

  // 5. مزاج سلبي متكرر
  if (currentData.moodEntries && Array.isArray(currentData.moodEntries)) {
    const negativeMoods = ['sad', 'angry', 'anxious', 'stressed', 'حزين', 'غاضب', 'قلق', 'متوتر'];
    const recentNegative = currentData.moodEntries.filter(m =>
      negativeMoods.includes((m.mood || '').toLowerCase())
    );
    if (recentNegative.length >= 3) {
      alerts.push({
        type: 'negative_mood_streak',
        message: `😟 لاحظت ${recentNegative.length} إدخالات مزاج سلبي مؤخراً — هل تحتاج استراحة أو مساعدة؟`,
        severity: 'high'
      });
    }
  }

  // 6. عدم إرسال عروض مشاريع
  if (currentData.proposalsSent !== undefined && currentData.proposalsSent === 0) {
    alerts.push({
      type: 'no_proposals',
      message: '📝 لم ترسل أي عرض مشروع هذا الأسبوع — تقديم عرض واحد على الأقل يبقيك في السوق',
      severity: 'low'
    });
  }

  return alerts;
}

module.exports = {
  detectProductivityPatterns,
  detectFinancialPatterns,
  detectHabitPatterns,
  detectFreelancePatterns,
  generateAnomalyAlerts
};
