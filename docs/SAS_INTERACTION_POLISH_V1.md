# SAS Interaction Polish V1

2026-12-31 — تجربة مستقلة بعد اعتماد المالك بصريًا SAS Editorial Experience V1 عند
`339e63e28f6a2716a80f2388c0c21292c16666e9`.
فرع العمل: `experiment/sas-interaction-polish-v1`.
هدفها تحسين جودة التفاعل لا إعادة تغيير التكوين المقبول.

## مراجعة المكتبات التسع والقرار

تمت مراجعة مستودعات GitHub الأصلية وملفات README والترخيص ومكونات مختارة قبل التنفيذ.
المجانية لا تعني أن كل مكون مناسب أو أن الترخيص يجيز إعادة التوزيع بلا شروط.

| المكتبة | القرار لهذا الإصدار |
| --- | --- |
| [Affect UI](https://github.com/flohoeller/affectui) | تكييف نمط تأكيد النسخ (MIT، مكون `components/message-actions-clean.tsx`، blob `1f2c1c5545b2c961e430b7a30d9c2dda0a82bf1e`)؛ دون مكتبة تشغيل. |
| [NumberFlow](https://github.com/barvian/number-flow) | MIT؛ دراسة تغير الأرقام وتثبيت عرضها. استخدام النسب الحقيقية بأرقام ثابتة العرض حاليًا؛ المكتبة نفسها لا تُثبت. تُعاد دراستها عند إنشاء واجهة بيانات متجددة، لا عدادات تزيينية. |
| [Magic UI](https://github.com/magicuidesign/magicui) | تكييف SVG لمكون Animated Circular Progress Bar (MIT، `apps/www/registry/magicui/animated-circular-progress-bar.tsx`، blob `cf175c78aee26163d581aa5baf85d5a95c0e8d39`). التقدم يحسب في محرك ساس الموجود؛ لا تشغيل المكتبة بأكملها. |
| [Liquid Glass React](https://github.com/rdev/liquid-glass-react) | MIT؛ استبعاد الزجاج والانكسارات من القراءة لعدم الحاجة التحريرية ولتفاوت دعم المرشح بين المتصفحات. |
| [dnd kit](https://github.com/clauderic/dnd-kit) | MIT؛ مؤجل لمحرر داخلي قابل للترتيب، لا مهمة سحب في واجهة القارئ. |
| [Bézier Easing](https://github.com/gre/bezier-easing) | MIT؛ تثبيت الإصدار الدقيق `bezier-easing@3.2.0` في devDependencies للتحقق الرياضي من منحنيات الحركة؛ لا يستورد من كود الإنتاج. |
| [Motion](https://github.com/motiondivision/motion) | MIT؛ مراجعة مرجع الحركة، الاستفادة من فصل الحركة حسب سلوك المستخدم وتقليلها. تنفيذ ذلك بمحرك CSS/Web Animations API الموجود بدل محرك ثانٍ. |
| [React Bits](https://github.com/DavidHDev/react-bits) | الترخيص MIT + Commons Clause؛ لا نسخ أو تثبيت. الاستفادة من تقييم قيمة التفاعل الدقيق دون مؤثرات زخرفية مكلفة. |
| [Animate UI](https://github.com/imskyleen/animate-ui) | الترخيص MIT + Commons Clause؛ لا نسخ أو تثبيت. تقييم Disclosure واختيار تفاصيل HTML أصلية وانتقال محدود. |

إشعارات الترخيص للتكييفين محفوظة في [Affect UI](third-party/AFFECT_UI_LICENSE.md) و[Magic UI](third-party/MAGIC_UI_LICENSE.md).
لا يوجد استيراد runtime من هذه المكتبات. لا صور جديدة أو أسرار أو أدوات حساب 21st في الواجهة.

## النظام الحركي
- دخول المحتوى الموجود أسفل الشاشة: 310ms / 6px / opacity .84 مقابل 420ms / 10px / .72 سابقًا.
- دخول الصفحة 160ms، استجابة الأزرار 100–130ms، التأكيد 190ms، فتح التفاصيل 180ms، حركة الصور المؤهلة 290ms. ثلاث منحنيات رتيبة بلا تجاوز؛ CSS وWAAPI متوافقان، وتتحقق الاختبارات باستخدام 101 عينة لكل منحنى.
- تقدم المادة من بداية ونهاية المقال نفسه؛ لا يعد عناصر مرتبطة أو تذييلًا. حلقة صغيرة مع رقم فعلي وتحديث عند عبور نسبة صحيحة؛ إتاحة القراءة عبر مؤشر تقدم accessibility الأصلي. أزرار أعلى المادة والمحتويات (فقط عند وجود عناوين حقيقية). الشريط لاصق ضمن حدود المقال لا يغطي الشاشة من أسفل.
- نسخ الرابط: علامة نجاح عند نجاح Clipboard API فقط؛ يعود النص بعد ثلاث ثوان. عند رفض النسخ يظهر حقل قابل للتحديد ويأخذ التركيز.
- لا تغيير لاختيار المواد والصور أو أغلفة PDF أو بنية الرئيسية؛ تحويل خفيف 1.8% لصور أفقية مؤهلة فقط في بطاقات محددة. روابط التركيز والتمرير الأصلي تعمل دون حركة، لا حركة دورية، لا تفكيك لحروف العربية.
- تحسين تدريجي، markup SSR، لا زيادة لحدود client React. تفضيل reduced-motion، التركيز، والطباعة محترمة.

## التشغيل والرجوع
داخل Debian في Termux:
```sh
cd ~/SAS-WEB
git fetch origin --prune
git switch experiment/sas-interaction-polish-v1
git pull --ff-only origin experiment/sas-interaction-polish-v1
npm ci --ignore-scripts --no-audit --no-fund
rm -rf .next
npm run dev -- --webpack --port 3001
```
للمقارنة بعد إيقاف خادم التطوير:
```sh
SAS_WEB_MOTION=classic npm run dev -- --webpack --port 3001
```
أو الرجوع إلى الفرع السابق `experiment/sas-editorial-experience-v1`.
لا تدمج في main ولا تغير WordPress أو VPS أو تنشر. انتظر معاينة المالك.

## التحقق
- TypeScript و58 اختبارًا محليًا: ناجحة.
- بناء الإنتاج webpack: ناجح.
- REST الفعلي للمواد 5934 و5927 والتصنيفات والبحث: ناجح (24 تصنيفًا، 1658 مادة وقت الاختبار).
- صفحات خادم الإنتاج: 8 اختبارات ناجحة، اختبار قالب الرئيسية الإقليمي القديم غير منطبق على النمط الجديد (skip).
- Chromium فعلي: 11 مسارًا × 5 عروض (320، 390، 768، 980، 1440px)، 55 حالة دون تجاوز أفقي وعنوان H1 واحد؛ لا أخطاء JS مسجلة.
- الدراسة الفعلية 5934: تزامن مؤشر القراءة المرئي مع القيمة الميسرة 0–100%، الشريط يستقر عند 3px من أعلى الشاشة داخل المقال، رابط أعلى المادة، النسخ الفعلي ومحتواه، عودة حالة النسخ، وحالة رفض Clipboard مع حقل وتركيز، والتحقق من reduced-motion؛ الدرج والبحث وEscape تعمل.
- لا تدعي هذه الاختبارات قياس أداء الشبكة على جهاز المالك أو اعتمادًا بصريًا نهائيًا.
