// V5: Predictive Analytics and Cognitive Mapping Engine (CommonJS)

/**
 * Foresees monthly expense run-rates based on past transactions using simple moving average.
 * @param {Array} transactions 
 */
function forecastExpenses(transactions) {
  const expenses = transactions.filter(t => t.type === 'expense');
  if (expenses.length === 0) return { runRate: 0, trend: 'flat', breakdown: {} };

  // Group by category and date
  const categoryTotals = {};
  expenses.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + Number(t.amount);
  });

  const totalSpent = expenses.reduce((acc, t) => acc + Number(t.amount), 0);
  const averageSpent = totalSpent / Math.max(expenses.length, 1);

  return {
    runRate: Math.round(totalSpent * 1.15), // Projected monthly budget run-rate
    averageSpent: Math.round(averageSpent),
    trend: totalSpent > 2000 ? 'upward' : 'stable',
    breakdown: categoryTotals
  };
}

/**
 * Predicts burnout risk levels over the next 7 days based on overdue tasks and consistency of habits.
 * @param {Array} tasks 
 * @param {Array} habitLogs 
 */
function predictBurnoutTrend(tasks, habitLogs) {
  const today = new Date().toISOString().split('T')[0];
  const pendingTasks = tasks.filter(t => t.status !== 'done');
  const overdueTasks = pendingTasks.filter(t => t.due_date && t.due_date < today);

  // Calculate procrastination index
  const procrastinationIndex = pendingTasks.length > 0 ? (overdueTasks.length / pendingTasks.length) : 0;
  
  // Calculate average streak completion (last 7 logs)
  const recentLogs = habitLogs.slice(-7);
  const completionRate = recentLogs.length > 0 ? (recentLogs.length / 7) : 0.5;

  const baseRisk = (procrastinationIndex * 60) + ((1 - completionRate) * 40);

  // Generate 7 days prediction curve
  const curve = [];
  for (let i = 0; i < 7; i++) {
    const dayFactor = Math.sin(i / 1.5) * 5; // Simulates cycles
    const dayRisk = Math.min(Math.max(Math.round(baseRisk + dayFactor), 0), 100);
    curve.push({ day: `Day ${i + 1}`, risk: dayRisk });
  }

  let level = 'Low';
  if (baseRisk > 60) level = 'High';
  else if (baseRisk > 30) level = 'Medium';

  return {
    riskScore: Math.round(baseRisk),
    riskLevel: level,
    predictionCurve: curve
  };
}

/**
 * Maps semantic network nodes and edges from tag overlaps in memories, contacts, and tasks.
 * @param {Array} memories 
 * @param {Array} contacts 
 * @param {Array} tasks 
 */
function mapMemoryNetwork(memories, contacts, tasks) {
  const nodes = [];
  const links = [];
  const tagGroups = {};

  // Helper to add nodes
  const addNode = (id, label, type, tags = []) => {
    if (!nodes.some(n => n.id === id)) {
      nodes.push({ id, label, type, tags });
    }
    tags.forEach(tag => {
      if (!tagGroups[tag]) tagGroups[tag] = [];
      if (!tagGroups[tag].includes(id)) tagGroups[tag].push(id);
    });
  };

  // Add memories
  (memories || []).slice(-15).forEach(m => {
    const tags = Array.isArray(m.tags) ? m.tags : [];
    addNode(m.id || `mem-${Math.random()}`, m.content.substring(0, 30) + '...', 'memory', tags);
  });

  // Add contacts
  (contacts || []).slice(-10).forEach(c => {
    const tags = c.tags ? (Array.isArray(c.tags) ? c.tags : [c.tags]) : [];
    addNode(c.id || `con-${Math.random()}`, c.name, 'contact', tags);
  });

  // Add tasks
  (tasks || []).slice(-10).forEach(t => {
    const tags = Array.isArray(t.tags) ? t.tags : [];
    addNode(t.id || `task-${Math.random()}`, t.title.substring(0, 20) + '...', 'task', tags);
  });

  // Generate links based on shared tags
  Object.keys(tagGroups).forEach(tag => {
    const ids = tagGroups[tag];
    for (let i = 0; i < ids.length; i++) {
      for (let j = i + 1; j < ids.length; j++) {
        const linkExists = links.some(l => 
          (l.source === ids[i] && l.target === ids[j]) || 
          (l.source === ids[j] && l.target === ids[i])
        );
        if (!linkExists) {
          links.push({ source: ids[i], target: ids[j], tag });
        }
      }
    }
  });

  return { nodes, links };
}

module.exports = {
  forecastExpenses,
  predictBurnoutTrend,
  mapMemoryNetwork
};
