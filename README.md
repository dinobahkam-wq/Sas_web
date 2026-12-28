# SAS Web — Foundation V1

الواجهة الأمامية المستقلة لمنصة ساس للإعلام والدراسات. WordPress على sas-media.net هو المصدر الوحيد للمحتوى. هذه مرحلة تأسيس واختبار تكامل وليست التصميم النهائي أو إطلاقًا عامًا.

## تشغيل محلي (PowerShell)

المتطلبات: Node.js 24 LTS (أو >=22.12)، Git، وإمكان الوصول إلى REST العام.

```powershell
git clone https://github.com/dinobahkam-wq/Sas_web.git
cd Sas_web
git switch feat/sas-web-foundation-v1
npm ci
Copy-Item .env.example .env.local
npm run dev
```

افتح http://localhost:3000. للتحقق من المادة البحثية: /post/5934؛ الخبر: /post/5927؛ الأرشيف: /archive؛ البحث: /search?q=حضرموت.

## الاختبارات
- `npm run check`: TypeScript + اختبارات محلية دون اتصال بوردبريس.
- `npm run test:live`: اختبار REST العام (يعتمد على الشبكة واستمرار المواد المستخدمة).
- `npm run build`: بناء إنتاج مع جلب الصفحة الرئيسية من المصدر الفعلي. لا كتابة أو نشر تلقائي.
- `npm start`: تشغيل بعد البناء؛ للنشر المستقل، يستخدم المختص حزمة Next standalone بعد نسخ ملفات static اللازمة.

## التوثيق
- [استكشاف WordPress V1](docs/SAS-Web-Discovery-V1.md)
- [الهندسة والقرارات الفنية](docs/ARCHITECTURE.md)
- [قواعد العمل](AGENTS.md)

## الحدود
واجهة عربية RTL تجريبية بألوان وخطوط مؤقتة؛ لا تتضمن الشعار الرسمي أو النظام البصري المعتمد بعد. الصفحات تُقدَّم من الخادم، وليست SPA معتمدة على جلب المحتوى في المتصفح. الفهرسة معطلة افتراضيًا. لا مفاتيح دخول، ولا قاعدة بيانات محتوى موازية، ولا تغييرات على VPS أو WordPress.
