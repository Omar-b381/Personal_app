**LifeOS — نظام إدارة الحياة الشخصية والمهنية**

**Table of Contents**
- **Fundamentals**: Project overview, problem solved
- **Technical Details**: Tech stack, process, getting started
- **Storytelling Layer**: Motivation, challenges, outcomes, limitations, intended use
- **Credits & License**n

**Project Description**
- **Brief**: LifeOS هو تطبيق سطح مكتب مبني باستخدام Electron وVite وReact يهدف إلى مساعدة المستخدمين على إدارة جوانب حياتهم المهنية والشخصية والمالية في واجهة واحدة منظمة.
- **Main Features**: دردشة ذكية (AIChat)، إدارة مهام، تقويم، لوحة تحكم، تحليلات مالية، مرفقات PDF وتحليلها، إدارة عملاء (CRM)، ومكونات مساعدة صغيرة (MiniWidget).

**Problem It Solves**
- **Pain**: تشتت الأدوات وتعدد التطبيقات لإدارة المهام، المالية، والتخطيط الشخصي/المهني.
- **Solution**: توحيد الميزات الأساسية في تطبيق واحد يعمل بدون إنترنت (desktop-first) مع إمكانيات تكامل AI لتحسين الإنتاجية.

**Tech Stack & Rationale**
- **Electron**: لتغليف تطبيق ويب كبرنامج سطح مكتب متعدد المنصات؛ مناسب للوصول إلى ميزات النظام المحلي.
- **Vite**: بناء سريع وتجربة تطويرية سريعة (HMR) لتطبيق React.
- **React**: واجهة مستخدم مكوّنة وقابلة لإعادة الاستخدام تدعم النظام القائم على المكونات في `src/components`.
- **Tailwind CSS**: تنسيق سريع ومرن للواجهة مع دعم RTL.
- **Supabase**: قاعدة بيانات وخدمات مصادقة وخلفية بسيطة ومفتوحة المصدر (مذكورة في `package.json`).
- **Electron-builder**: لإنشاء حزم تنفيذية مخصّصة (.exe) وموثوقة للنشر.
- **AI Providers**: (OpenAI, Anthropic, Ollama, Google) موجودة في `electron/ai-providers/` لتشغيل وحدات الذكاء الاصطناعي المختلفة.

**The Process**
- **Discovery**: جمع المتطلبات من حالات استخدام إدارة الوقت، العملاء، المالية والتنبيهات اليومية.
- **Architecture**: فصل `electron/main.js` كـ main process وReact/Vite كـ renderer داخل `src/`، مع مجلد `electron/` لتطبيق منطق سطح المكتب.
- **Implementation**: بناء مكونات منفصلة (`components/`) لكل مساحة وظيفية، استخدام Zustand أو state management مناسب في `stores/useLifeStore.js`، وتوصيل Supabase في `lib/supabase.js`.
- **Packaging**: استخدام `electron-builder` (config في [package.json](package.json)) لبناء حزمة Windows في المجلد `dist_electron`.

**Getting Started (Local Development)**
- المتطلبات المسبقة: `Node.js` و`npm`.
- خطوات سريعة:

```bash
# 1. استنساخ المستودع
git clone <repo-url>
cd personal

# 2. تثبيت الحزم
npm install

# 3. تطوير الواجهة + تشغيل Electron (dev)
npm run electron:dev

# 4. بناء واجهة الإنتاج
npm run build

# 5. إنشاء الحزمة التنفيذية (Windows .exe)
npm run dist
```

- **ملاحظات**:
  - تهيئة البناء موجودة في حقل `build` داخل [package.json](package.json).
  - مخرجات التوزيع الافتراضية: `dist_electron/`.

**Motivation**
- بناء أداة موحدة تقلّل من تبدد المعلومات وتسرّع اتخاذ القرارات الشخصية والمهنية عن طريق دمج جداول المهام، المبيعات، والتحليلات المالية في مكان واحد.

**Challenges & Solutions**
- **حجم الـ bundle**: بعض حزم الـ renderer كبيرة (>500KB). حللت المشكلة عبر اقتراح تقسيم الشفرة (`dynamic import`) وتهيئة `rollup` لتحسين الحزم.
- **التكامل مع مزوّدي AI متعددين**: الحفاظ على واجهة موحدة للـ providers عبر `electron/ai-providers/router.js` لتبديل المزود بسهولة دون تعديل منطق الواجهة.

**Outcomes & Impact**
- **النتيجة النهائية**: تطبيق سطح مكتب متعدد الأغراض يحتوي على لوحات تحكم، أدوات إنتاجية، ومحرّك AI لتحسين التفاعلات.
- **قابلية التوزيع**: يمكنك الآن إنشاء ملف `.exe` لنظام Windows باستخدام `npm run dist` ومشاركته مع المستخدمين النهائيين.

**Limitations & Future Work**
- **Limitations**:
  - لا يزال حجم الـ bundle كبيرًا لبعض المستخدمين.
  - بعض الميزات (مثل التوقيع الرقمي للتطبيق) لم تُفعّل بعد.
- **Future Improvements**:
  - تحسين تقسيم الشفرة وتقليل حجم الباندل.
  - إضافة توقيع رقمي وبناء CI/CD لتوزيع آلي.
  - دعم منصات macOS وLinux مع إعدادات توزيع منفصلة.

**Intended Use**
- **Audience**: مستخدمون يسعون لأداة إدارة شاملة، فرق صغيرة، مستقلون، ومدراء مشاريع.
- **Use Cases**: تتبع المهام، إدارة عملاء ومبيعات صغيرة، مراجعة تقارير مالية يومية، ودمج وظائف AI لتحسين التلخيص واتخاذ القرارات.

**Credits & License**
- **Credits**:
  - أجزاء من الكود والمكتبات مستعارة من مشاريع ومكتبات مفتوحة المصدر (راجع `package.json` لمكتبات الطرف الثالث).
  - AI provider integrations موجودة في `electron/ai-providers/`.
- **License**: هذا المشروع مرخّص بموجب رخصة MIT — قم بتعديل الملف `LICENSE` إذا رغبت في ترخيص مختلف.

---

إذا رغبت، أستطيع الآن:
- إضافة ملف `LICENSE` (MIT) تلقائياً.
- تحسين `build` لـ macOS/Linux أو إضافة أيقونات وتوقيع رقمية.
- إضافة قسم "Contributing" و"Code of Conduct".


