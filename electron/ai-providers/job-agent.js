// V5: AI-driven Job Scraper and Freelance Matching Agent (CommonJS)

const MOCK_DATA_LEADS = [
  {
    title: "بناء لوحة تحكم تفاعلية مبيعات Power BI",
    description: "نبحث عن خبير في تحليل البيانات وتصميم داشبورد تفاعلي يربط فروع مبيعات التجزئة لدينا ويعرض التقارير الأسبوعية للنمو وصافي الأرباح.",
    platform: "مستقل",
    budget: "$150 - $250",
    skills: ["Power BI", "DAX", "Data Analysis"]
  },
  {
    title: "تطوير نموذج تعلم آلي لتوقع أسعار العقارات",
    description: "مطلوب مهندس ML متمكن لبناء وتدريب نموذج تنبئي دقيق لأسعار الوحدات السكنية اعتماداً على بيانات جغرافية وهيكلية سابقة، وتسليم كود نظيف.",
    platform: "Upwork",
    budget: "$500 - $1000",
    skills: ["Python", "Scikit-Learn", "Machine Learning"]
  },
  {
    title: "تجميع وكشط بيانات المنتجات من مواقع منافسة",
    description: "نحتاج مطور لكتابة سكربت كشط بيانات تفصيلي لجمع تفاصيل المنتجات والأسعار وصيغ الصور من 3 منصات تجارة إلكترونية منافسة.",
    platform: "خمسات",
    budget: "$25",
    skills: ["Web Scraping", "Python", "BeautifulSoup"]
  },
  {
    title: "تحليل وتصنيف نصوص المشاعر للتعليقات العربية",
    description: "مطلوب معالجة نصوص طبيعية (NLP) لتصنيف وتقييم مشاعر العملاء من تعليقات منصات التواصل الاجتماعي للمنتجات العربية التابعة لشركتنا.",
    platform: "مستقل",
    budget: "$200 - $500",
    skills: ["NLP", "AraBERT", "Python"]
  }
];

/**
 * Returns simulated active freelance job leads matching user niche.
 * @param {string} niche 
 */
function generateMockLeads(niche) {
  // Return the leads with random IDs and dynamic dates
  return MOCK_DATA_LEADS.map((lead, idx) => ({
    id: `lead-${Date.now()}-${idx}`,
    title: lead.title,
    description: lead.description,
    platform: lead.platform,
    budget: lead.budget,
    match_score: Math.round(Math.random() * 30 + 70), // Mock score
    skills: lead.skills,
    status: 'open',
    created_at: new Date().toISOString()
  }));
}

/**
 * AI Lead Match Evaluation helper.
 * @param {string} jobDescription 
 * @param {Object} brandProfile 
 */
function evaluateLeadMatch(jobDescription, brandProfile) {
  // Basic heuristics for local calculation in case AI router is not called
  const query = jobDescription.toLowerCase();
  let score = 50;

  // Keyword overlap
  if (query.includes('python') || query.includes('بايثون')) score += 10;
  if (query.includes('data') || query.includes('بيانات')) score += 10;
  if (query.includes('learning') || query.includes('تعلم')) score += 15;
  if (query.includes('dashboard') || query.includes('لوحة')) score += 10;

  score = Math.min(score, 100);

  let recommendation = "نوصي بالتقدم لهذا المشروع وصياغة عرض يركز على خبراتك في البرمجة وتحليل البيانات.";
  if (score >= 80) {
    recommendation = "✅ مشروع متوافق تماماً مع تخصصك المهني! أسرع بالتقدم وصياغة عرض مخصص يبرز قيمتك المضافة.";
  } else if (score < 60) {
    recommendation = "⚠️ هذا المشروع يحتوي على متطلبات خارج تخصصك الأساسي، يمكنك التقدم إذا كان لديك وقت فائض.";
  }

  return {
    score,
    nicheCompatibility: score >= 80 ? 'Excellent' : score >= 60 ? 'Moderate' : 'Low',
    recommendation,
    keyRequirements: ["Python Coding", "Analytical Thinking", "Data Integration"]
  };
}

module.exports = {
  generateMockLeads,
  evaluateLeadMatch
};
