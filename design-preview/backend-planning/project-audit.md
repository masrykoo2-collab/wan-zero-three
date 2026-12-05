# تدقيق المشروع الفعلي — المرحلة الثانية

**تاريخ الفحص:** 1 ديسمبر 2026. فُحصت ملفات المشروع والحزم ومسارات التطبيق وتدفق السلة والطلب. استخرجت أسماء متغيرات البيئة فقط، ولم أقرأ أو أسجل قيمًا سرية.

## النتيجة

المستودع تطبيق متجر Next.js ببيانات محلية وواجهة طلب ضيف؛ لا يوجد Backend API أو قاعدة بيانات أو مصادقة قائمة يمكن توسيعها. لذلك إصدار النقاط مرتبط أولًا بوجود سجل طلب دائم وموثوق وحالات تسليم/إلغاء/استرجاع مصدرها نظام تجارة معتمد.

## ما وجدته

| المجال | الحالة الفعلية |
|---|---|
| الحزم | Next.js 16.4.6 App Router، React 19.3.0، TypeScript 5، Tailwind 4.3.3، next-intl 4.16.2، Zod 4.6.7. راجع package.json وpackage-lock.json. |
| Routing | صفحات تحت src/app/[locale]/؛ العربية RTL افتراضية عند / والإنجليزية LTR عند /en، عبر src/proxy.ts وsrc/lib/i18n/routing.ts. |
| API / Backend | لا يوجد مجلد API أو route.ts أو Server Action في src. لا يوجد Backend منفصل معرّف في المشروع. |
| الحالة | src/store/cart.tsx يستخدم React Context ومخزنًا خارجيًا مع localStorage. يتم تنقية عناصر السلة مقابل كتالوج محلي؛ لا يوجد مصدر أسعار خادمي. |
| الطلب | checkout-client.tsx ينشئ PendingOrder في المتصفح. orders.ts يحفظه في sessionStorage، وينشئ مرجعًا من العميل ويتيح handoff إلى واتساب. لا حفظ دائم، ولا حالة تسليم أو refund. |
| المنتجات والشحن | بيانات المنتجات محلية في src/lib/commerce/data. config.ts يحوي ثوابت واجهة للشحن المجاني 3000 ج.م ورسوم 75 ج.م؛ ليست قواعد خادمية معتمدة. |
| الحساب | /[locale]/account صفحة ضيف/دعم؛ لا تسجيل دخول أو جلسات أو ملفات شخصية/عناوين دائمة. |
| الدفع | لم يظهر مزود دفع أو SDK في manifest أو المصدر. الطلب المعروض عند الاستلام لا يثبت تحصيلًا. |
| قاعدة البيانات | لا PostgreSQL driver أو Supabase أو Firebase أو Mongo، ولا Prisma/Drizzle/ORM أو migrations في التبعيات/المصدر. |
| أدوات الاختبار | Vitest وPlaywright وTesting Library مثبتة؛ توجد اختبارات وحدة، لكن لا توجد حاليًا حالات E2E للحسابات. |
| الاستضافة | لا تعريف أو ربط Hosting موجود في الملفات المفحوصة؛ لا أفترض أن Vercel مستخدم. |

## البيئة والأمان

وجدت .env.example فقط بين ملفات البيئة في جذر المشروع. استخرجت الأسماء دون القيم:

- NEXT_PUBLIC_WHATSAPP_NUMBER
- NEXT_PUBLIC_SITE_URL

لم أجد أسماء DB/Auth/OAuth/SMS/Email/Payment في المثال. هذا لا يحسم ما إذا كانت هناك إعدادات في لوحة استضافة خارج المشروع. إعداد CSP في next.config.ts يتضمن connect-src 'self' حاليًا؛ قد يحتاج allowlist ضيقًا إذا اتصل المتصفح بخدمة Auth. Zod متاح للتحقق الخادمي مستقبلًا. إعداد src/proxy.ts يستثني api من مطابقة locale، لكنه لا ينفذ API.

## انحراف التوثيق

docs/architecture.md وdocs/project-plan.md يحويان snapshots قديمة تصف workspace فارغة أو قرارات غير محسومة. اعتمد هذا التدقيق ملفات التنفيذ الحالية وREADME.md وdocs/implementation-status.md للحالة الفعلية؛ لا تعتبر WooCommerce أو أي دفع تكاملًا موجودًا.

## المراجع الداخلية

package.json، package-lock.json، next.config.ts، src/proxy.ts، src/lib/i18n/routing.ts، src/app/[locale]/account/page.tsx، src/features/account/account-client.tsx، src/store/cart.tsx، src/features/checkout/checkout-client.tsx، src/lib/commerce/orders.ts، src/types/commerce.ts، .env.example، README.md، docs/implementation-status.md.

لم تُعدّل ملفات Production أو ملف المعاينة المعتمد، ولم تُنشأ قاعدة أو API أو حزمة. انتقل إلى [المعمارية](backend-architecture.md)، [المخطط](database-schema.md)، [مواصفات API](api-specification.md)، [الأمان](security-plan.md)، [القرارات المطلوبة](business-decisions-required.md)، و[خارطة التنفيذ](implementation-roadmap.md).
