# SAS Web — منصة ساس للإعلام والدراسات

**للمختص التقني — [دليل تسليم الواجهة المعتمدة وتشغيلها وربطها بووردبريس](docs/TECHNICAL_HANDOVER_AR.md)**

فرع التسليم هو `main`. الواجهة عربية وتقرأ محتوى ساس من WordPress. توثق أدلة المراحل السابقة تاريخ التطوير.

## تشغيل محلي لأول مرة (Windows PowerShell)
المتطلبات: Node.js 24 LTS (أو >=22.12)، Git، وإمكان الوصول إلى REST العام.

```powershell
git clone --branch main https://github.com/dinobahkam-wq/Sas_web.git SAS-WEB
Set-Location SAS-WEB
npm.cmd ci
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run dev -- --webpack --port 3001
```

افتح http://localhost:3001. للتحقق من المادة البحثية: /post/5934؛ الخبر: /post/5927؛ الأرشيف: /archive؛ البحث: /search?q=حضرموت. اضبط SITE_URL في .env.local على عنوان المعاينة عند الحاجة، واترك SITE_INDEXABLE=false.

## مزامنة المجلد الموجود (Windows)
أوقف الخادم أولًا بـ Ctrl+C. لا تستنسخ المشروع مجددًا ولا تحذف عملًا محليًا. في PowerShell داخل مجلد المشروع:

```powershell
git status -sb
git fetch origin --prune
git switch main
git pull --ff-only origin main
git status -sb
git log -1 --oneline
npm.cmd run check
npm.cmd run dev -- --webpack --port 3001
```

توقف عند أي خطأ أو تعارض أو تغييرات غير محفوظة؛ لا تستعمل reset --hard. تأكد من أن HEAD يطابق origin/main. أعد تثبيت الاعتماديات بـ npm.cmd ci إذا تغير package-lock.json أو واجهت مشكلة تثبيت. يمكن حذف .next بعد إيقاف الخادم إذا تعذر تحديث المعاينة. لا تحذف .env.local أو ملفات الخطوط. تحفظ .gitattributes بايتات الخطوط وإشعاراتها الأصلية؛ إن فشل اختبار البصمات على Windows بعد تحديث نسخة قديمة، راجع [تصحيح قابلية المطابقة](docs/SAS_WEB_HANDOFF_2026-12-30.md#13-تصحيح-قابلية-المطابقة-على-windows--30-ديسمبر-2026) قبل التشغيل.

Android: المشروع على هاتف المالك سبق تشغيله داخل Debian/Termux. من جلسة Debian ومجلد Git الصحيح شغّل git pull --ff-only ثم npm run dev -- --webpack --port 3001. لا تفترض وجود مجلد المشروع في Termux الأصلي.

## تشغيل حاوية Docker

من جذر المستودع، ابنِ صورة الإنتاج وشغّل معاينة محلية على [localhost:3000](http://localhost:3000). الفهرسة معطلة افتراضيًا.

```bash
docker build -t sas-web .
docker run --rm --name sas-web -p 127.0.0.1:3000:3000 sas-web
```

عند بناء صورة لبيئة الاختبار أو للنشر، مرّر عنوان الواجهة الفعلي عبر `--build-arg SITE_URL=https://your-domain.example`. بعد اعتماد الإطلاق، أضف `--build-arg SITE_INDEXABLE=true`. تُحفظ هذه القيم في الصورة ويستخدمها الخادم عند التشغيل. إذا تغيّر العنوان أو إعداد الفهرسة فأعد بناء الصورة، لأن Next.js يثبّت بعض هذه الإعدادات أثناء البناء.

تحتاج مرحلتا البناء والتشغيل إلى الوصول إلى REST العام. إذا استخدمت بيئة WordPress أخرى، مرّر `WP_API_BASE` و`WP_PUBLIC_ORIGIN` كوسيطَي بناء. لتوجيه الطلبات عبر وكيل عكسي، راجع [دليل التسليم التقني](docs/TECHNICAL_HANDOVER_AR.md).

## الاختبارات
- `npm run check`: TypeScript + اختبارات محلية.
- `npm run test:live`: REST العام؛ يعتمد على الشبكة واستمرار المواد المستخدمة.
- `npm run build -- --webpack`: بناء إنتاج محلي دون نشر أو كتابة إلى WordPress.
- `npm run test:pages`: HTML والمسارات في معاينة إنتاج محلية تعمل مسبقًا؛ SAS_TEST_URL لتحديد المنفذ. أوقف dev قبل تشغيل خادم الإنتاج.
- `npm start`: تشغيل بعد البناء؛ للنشر المستقل، يراجع المختص حزمة Next standalone وملفات static. النشر ليس ضمن صلاحيات تجربة التصميم.

## التوثيق
- [التسليم والاستئناف والحالة الفعلية](docs/SAS_WEB_HANDOFF_2026-12-30.md)
- [استكشاف WordPress V1](docs/SAS-Web-Discovery-V1.md)
- [الهندسة والقرارات الفنية](docs/ARCHITECTURE.md)
- [نظام التصميم والهوية الطباعية](docs/DESIGN_SYSTEM.md)
- [صفحات التحرير V1](docs/EDITORIAL_PAGES_V1.md)
- [نظام الحركة](docs/SAS_MOTION_SYSTEM_V1.md)
- [هوية الأقسام والبطاقات حتى V2.1](docs/SAS_SECTION_IDENTITY_V1.md)
- [قواعد العمل](AGENTS.md)

## الحدود
SSR/ISR، لا SPA لجلب محتوى WordPress، لا كتابة إلى المصدر أو قاعدة بيانات محتوى موازية. الخطوط المحلية Tajarib Taweel وThmanyah Sans وThmanyah Serif Display مأخوذة من أصول ساس السابقة بإذن المالك، وNoto Sans Arabic احتياطي. [مصادر الخطوط وإشعاراتها](src/app/fonts/BRAND-FONTS.md). الفهرسة معطلة افتراضيًا. لا تغيير لـ VPS أو DNS أو WordPress، ولا نشر تلقائي.
