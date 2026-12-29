# SAS Web — Editorial Pages V1

الواجهة الأمامية المستقلة لمنصة ساس للإعلام والدراسات. WordPress على sas-media.net هو المصدر الوحيد للمحتوى. هذه نسخة تطوير تحريرية مع نظام التصميم والهوية المعتمدين مبدئيًا، وليست إطلاقًا عامًا.

## تشغيل محلي (PowerShell)

المتطلبات: Node.js 24 LTS (أو >=22.12)، Git، وإمكان الوصول إلى REST العام.

```powershell
git clone https://github.com/dinobahkam-wq/Sas_web.git
cd Sas_web
git switch feat/sas-web-editorial-design-v1
npm ci
Copy-Item .env.example .env.local
npm run dev
```

افتح http://localhost:3000. للتحقق من المادة البحثية: /post/5934؛ الخبر: /post/5927؛ الأرشيف: /archive؛ البحث: /search?q=حضرموت.

## الاختبارات
- `npm run check`: TypeScript + اختبارات محلية دون اتصال بوردبريس.
- `npm run test:live`: اختبار REST العام (يعتمد على الشبكة واستمرار المواد المستخدمة).
- `npm run build`: بناء إنتاج مع جلب الصفحة الرئيسية من المصدر الفعلي. لا كتابة أو نشر تلقائي.
- `npm run test:pages`: اختبار HTML والمسارات في معاينة إنتاج محلية تعمل مسبقًا (المنفذ الافتراضي 3000؛ `SAS_TEST_URL` لاختبار منفذ آخر).
- `npm start`: تشغيل بعد البناء؛ للنشر المستقل، يستخدم المختص حزمة Next standalone بعد نسخ ملفات static اللازمة.

## التوثيق
- [استكشاف WordPress V1](docs/SAS-Web-Discovery-V1.md)
- [الهندسة والقرارات الفنية](docs/ARCHITECTURE.md)
- [نظام التصميم والهوية الطباعية](docs/DESIGN_SYSTEM.md)
- [صفحات التحرير V1](docs/EDITORIAL_PAGES_V1.md)
- [قواعد العمل](AGENTS.md)

## الحدود
واجهة عربية RTL بالشعار الرسمي ونظام التصميم المعتمد. خطوط الهوية Tajarib Taweel وThmanyah Sans مضمنة في المشروع كما هي من مستودع SAS_Platform السابق بناءً على تصريح صاحب المنصة بحقوق الاستخدام، وتعمل في التطوير والإنتاج. Noto Sans Arabic هو الخط الاحتياطي. لا حاجة لنسخ ملفات يدوياً. راجع [مصادر الخطوط وإشعاراتها](src/app/fonts/BRAND-FONTS.md). الصفحات تُقدَّم من الخادم، وليست SPA معتمدة على جلب المحتوى في المتصفح. الفهرسة معطلة افتراضيًا. لا مفاتيح دخول، ولا قاعدة بيانات محتوى موازية، ولا تغييرات على VPS أو WordPress.

## مزامنة التحديثات (PowerShell)

```powershell
git pull --ff-only
npm run check
npm run dev
```

لا تُعد تثبيت الاعتماديات إلا إذا تغير package-lock.json أو واجهت مشكلة تثبيت. أوقف الخادم السابق قبل المزامنة.

على هاتف Android داخل Debian/Termux: `cd ~/SAS-WEB && git pull --ff-only && npm run dev -- --webpack`.
