# SAS Design Toolkit V1 — مرحلة تأسيس بيئة التصميم

31 ديسمبر 2026. **هذه مرحلة تجهيز أدوات فقط، وليست تنفيذًا أو اعتمادًا لإعادة تصميم الموقع.**

الفرع: experiment/sas-design-toolkit-v1، فوق aef0c05e70649b769d3370300e2784f80959127a (Section Cards V2.1 + إصلاح مطابقة الخطوط). لا تعديل على التطبيق، WordPress أو VPS، ولا دمج في main.

## الأدوات الخمس واستخدامها

| الأداة | المستودع/المصدر | الإصدار/المرجع | الدور |
|---|---|---|---|
| Astryx | https://github.com/meta/astryx | 0.7.36 (CLI، Core، Neutral) | نظام مكونات وتجربة tokens في مختبر التطوير فقط |
| Hallmark | https://github.com/Nutlope/hallmark | 04977e15f3dfd6ee4b74c887dac3eb52665d6c92 | تدقيق وتصميم UI مع مراجع وقواعد وفحص الجودة، MIT |
| 21st.dev | https://github.com/21st-dev/magic-mcp و https://21st.dev/mcp | CLI 2.0.12، MCP HTTP موحد | البحث عن المراجع والمكونات؛ اتصال الحساب غير مفعّل |
| Hairline | https://github.com/lucasmarkes/hairline | 034f4bf9902c6adcf3cf39d82f85e6010cb4e094 + npm 0.5.1 | مهارتا create/adopt ورسوم تفاعلية أصلية، MIT |
| Unslop | https://github.com/heydamir/unslop | 86c7e48a902b3ebab404a79489efdf16ae068773 | التدقيق والتحسين مع references/rtl.md؛ CC BY 4.0، Damir Sokolovsky (@heydamir) |

المصادر الثلاثة مثبتة كمستودعات فرعية Git ذات commit محدد، لا تحديث تلقائي لها. تحفظ نسخها الكاملة والتراخيص والإسناد في المسارات المحلية؛ لا تعديل على نصوصها الأصلية. Astryx وHairline و21st CLI مثبتة بإصدارات npm دقيقة في حزمة تطوير مستقلة، وpackage-lock.json يقفل التبعيات. React في المختبر 19.3.1 مثل التطبيق. هذه ليست إضافات عامة مثبتة في حساب ChatGPT، ولم يُعثر على إضافات مباشرة مطابقة في دليل ChatGPT.

## تشغيل الأدوات محليًا (Windows)

بعد إيقاف dev، تأكد أن git status -sb نظيف، ثم:
 
    git fetch origin --prune
    git switch experiment/sas-design-toolkit-v1
    git pull --ff-only origin experiment/sas-design-toolkit-v1
    node .design-toolkit/bootstrap.mjs
    node .design-toolkit/bootstrap.mjs --verify

يشترط Node >=22.13.0 (يوصى 24 LTS). السكربت يجلب المصادر المثبتة، ينسخ المهارات الكاملة إلى .agents/skills (مع LICENSE وبيان المرجع)، ويثبت حزمة npm المعزولة بواسطة npm ci --ignore-scripts. لا ينفّذ سكربتات المهارات أو CLI setup، ولا يكتب إلى ملفات إعدادات المستخدم العالمية. يرفض استبدال مجلد مهارة موجود غير مدار. أعد تشغيل جلسة Codex لاكتشاف المهارات.

في حال تعذر جلب مستودعات GitHub بسبب الشبكة، يمكن تشغيل --npm-only ثم --skills-only عند توفر الاتصال. --verify لا يدّعي نجاح تحقق المهارات ما لم توجد محليًا. قائمة الأدوات: npm.cmd --prefix .design-toolkit run astryx -- --version و npm.cmd --prefix .design-toolkit run 21st -- --version. يمكن استكشاف Astryx باستخدام npm.cmd --prefix .design-toolkit run astryx -- component --list. لا تستورد أي CSS أو مكونات Astryx في src حتى اعتماد تجربة منفصلة.

## 21st.dev

التهيئة المقترحة للمشروع موجودة في .codex/config.toml: الرابط الرسمي https://21st.dev/api/mcp (ليس Magic MCP القديم). قد يطلب Codex الوثوق بالمشروع أولًا ثم تسجيل الدخول؛ بعد ذلك يمكن تشغيل codex mcp login 21st في جلسة محلية تدعم OAuth. لا تضع API key أو token في Git. لا تفترض أن الخدمة مجانية بلا حدود أو أن كل مكون مرخص للتضمين التجاري؛ تحقّق من الخطة والترخيص قبل الاستخدام. لا ترسل ملفات أو بيانات غير عامة إلى الخدمة. يمكن استخدام CLI المعزول أو الاطلاع على الموقع دون تفعيل MCP.

## اتجاه العمل القادم (للنقاش والاعتماد)

- بقاء نسختين متجاوبتين مستقلتي المعالجة البصرية (Desktop وMobile)، لا تصغير نسخة سطح المكتب على الهاتف.
- تدقيق الشبكة، الهرمية التحريرية، كثافة المحتوى، الخطوط، الإسناد والتباين، مع التقاط الشاشات الحالية على المقاسات المستهدفة.
- استخدام Hallmark وUnslop كمستشارين، لا كقوالب ملزمة: منصة ساس ليست landing page تجارية، ولا يجوز اختراع أخبار أو أرقام أو كتاب أو تغيير هوية معتمدة بحجة نمط تصميم. عند التعارض، قواعد SAS الأصلية وموافقة المالك تسبق اقتراح الأداة.
- اقتراح 2–3 اتجاهات تصميم أصلية كاملة قبل أي تعديل: الصفحة الرئيسية، التنقل، صفحات الأقسام، المقالات/الدراسات، البحث والأرشيف والتذييل، مع نماذج الهاتف والكمبيوتر.
- ترقية محددة في فرع مستقل بعد الاعتماد، وقياس القراءة والأداء وRTL والتنقل ولوحة المفاتيح وreduced-motion على 320/390/768/1440px. لا استبدال تلقائي للخريطة أو الخطوط أو الشعار أو البيانات.
- لا توظيف Hairline لمجرد أنها متاحة؛ لا خلفية WebGL مستمرة دون موافقة وفحص. لا حزمة Astryx للزائر دون قياس الأثر. لا نسخ واجهات أو أصول محمية من مراجع 21st.

## تحقق هذه المرحلة

في بيئة معزولة ثُبتت حزم npm: 163 package؛ نجحت مطابقة الإصدارات عبر npm ls، وتشغيل Astryx CLI 0.7.36 و21st CLI 2.0.12 واستيراد Hairline 0.5.1. لم تُفعّل مصادقة 21st.dev. جلب Git مباشرة في البيئة واجه خطأ HTTPS الخاص بسلسلة الشهادة؛ لم يُعطّل TLS، ولذلك تثبيت المصادر الفرعية والمهارات الكاملة محليًا على Windows مشروط بتشغيل bootstrap. تم التحقق من SHA وترخيص الملفات الأساسية عبر GitHub API. لا يُعد هذا اختبارًا بصريًا أو إعادة تشغيل لاختبارات الموقع.

## المصادر والحقوق

- Hallmark contributors — MIT، https://github.com/Nutlope/hallmark
- Damir Sokolovsky — Unslop — CC BY 4.0، https://github.com/heydamir/unslop و https://creativecommons.org/licenses/by/4.0/
- Lucas Marques — Hairline — MIT، https://github.com/lucasmarkes/hairline
- Meta Platforms, Inc. — Astryx — MIT، https://github.com/meta/astryx
- 21st.dev — CLI MIT وفق npm؛ شروط الخدمة والمكونات مستقلة، https://21st.dev/mcp

المصادر الفرعية لا تُدرج في public ولا تُشحن في حزمة التطبيق. تُراجع أي أصول بصرية قبل إدخالها في الإنتاج.
