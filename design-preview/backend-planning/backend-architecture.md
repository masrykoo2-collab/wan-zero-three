# معمارية Backend المقترحة

> تصميم قابل للمراجعة فقط. لا يوجد مزود مختار أو تطبيق Backend حاليًا.

## التوصية

الإبقاء على Next.js App Router الحالي كـ **modular monolith / BFF**، واستخدام PostgreSQL مُدار مع Supabase Auth، وخدمة Route Handlers للعمليات المحمية. Prisma هو مرشح ORM خادمي إن احتاج الفريق ORM؛ يمكن البدء بـSQL migrations وعميل typed بدل إضافة ORM، لكن يلزم اختيار طبقة واحدة قبل التنفيذ. لا اتصال قاعدة بيانات من المتصفح، ولا تعديل رصيد من React.

هذا اختيار مبدئي يقلل تشغيل أنظمة منفصلة ويدعم ترابط ledger العلائقي. Supabase وPrisma وVercel ليست تقنيات موجودة حاليًا؛ جميعها تحتاج موافقة.

## مقارنة الاختيارات

| الطبقة | المرشح الأول | بديل | تكلفة/صيانة/أمان |
|---|---|---|---|
| قاعدة البيانات | PostgreSQL مُدار؛ Supabase إن اعتُمد Auth معه. | Neon أو PostgreSQL من AWS/Cloud SQL. | Postgres يقدم FK وunique وtransactions المناسبة للسجلات المالية. Supabase يجمع DB/Auth ويقلل التشغيل؛ DB مستقل يفصل الموردين لكنه يزيد الإعداد والتشغيل. NoSQL أقل ملاءمة للدفاتر المترابطة. |
| ORM | Prisma خادمي فقط عند اعتماده؛ migrations ومعاملات قصيرة. | Drizzle أقرب إلى SQL، أو typed Supabase client + SQL migrations دون ORM. | لا ORM موجود في المشروع. لا تضف طبقة قبل اختيار DB؛ لا تستخدم كليهما لنفس الجداول. راجع توافق pooler وقيود RLS. |
| Auth | Supabase Auth + @supabase/ssr لجلسات Next. | Clerk (واجهات جاهزة، DB منفصلة) أو Auth.js (مرونة، لكن الفريق يبني تشغيل البريد/الهاتف). | Supabase يدعم Email/password، phone/password مع إثبات القناة، OAuth؛ SMS له مزود وكلفة منفصلة. Clerk يقلل وقت بناء Auth وقد يضيف كلفة/اعتماد مزود. Auth.js يقلل ترخيص الخدمة لكنه أعلى عبئًا. |
| Backend | Route Handlers ضمن App Router وخدمات مجال منفصلة للحساب/النقاط/المحفظة/order adapter. | Node service مستقلة إذا ظهرت متطلبات تشغيل أو تكاملات تبررها. | modular monolith أبسط من microservices في مشروع لا يملك Backend قائمًا. |
| Hosting | Vercel للتطبيق + Supabase المُدار، إذا لم يوجد حساب مستضاف يجب الحفاظ عليه. | Node container + Postgres مُدار. | Vercel أسرع نشرًا وتوافقًا مع Next؛ container يوفر تحكمًا أكثر لكنه يحمل مسؤولية إدارة/مراقبة/تحديث. اختر Region بعد تحديد موقع البيانات واختبار latency. |

### لقطة أسعار عامة (1 ديسمبر 2026)

الأسعار المنشورة تتغير، وهي قبل SMS والبريد والضرائب والاستخدام الزائد. Supabase Free يعرض 50 ألف MAU و500MB لكنه يوقف المشاريع الحرة بعد أسبوع خمول؛ Pro يبدأ 25 دولارًا/شهر ويشمل 100 ألف MAU و8GB ثم تجاوزات استخدام. Clerk يعرض 50 ألف MRU في Hobby وميزات Pro باشتراك؛ MRU يختلف عن MAU. Vercel Pro ظاهر بـ20 دولارًا/شهر مع usage credit. أرضية تقريبية للخيار المدفوع Supabase Pro + Vercel Pro = 45 دولارًا/شهر، قبل SMS والبريد والاستخدام/الضرائب. أعد التقدير قبل الشراء.

روابط الأسعار الرسمية: [Supabase](https://supabase.com/pricing)، [Clerk](https://clerk.com/pricing)، [Vercel](https://vercel.com/pricing).

## الحدود والمسؤوليات

- **Next UI:** يعرض الحالة فقط؛ أي رقم points أو EGP من المتصفح ليس موثوقًا.
- **Auth adapter:** يثبت الجلسة للمستخدم على الخادم ويعالج callback، verification، recovery وlogout.
- **Route Handlers:** Zod، صلاحية، rate limit، CSRF/Origin، idempotency ورسائل خطأ منقحة.
- **خدمات المجال:** قواعد earn/redeem/conversion/refund في وحدات مستقلة عن مكونات React.
- **Postgres:** بيانات دائمة، constraints، snapshot للأرصدة، دفاتر append-only ومعاملات ذرية.
- **Commerce adapter:** يتصل لاحقًا بمصدر الطلبات المعتمد. لا يوجد حاليًا order ID دائم أو حدث تسليم.
- **Providers:** Auth، Google/Meta، بريد وSMS. أسرارها في مخزن أسرار الخادم، لا في client bundle.

```mermaid
flowchart LR
  Browser[متصفح Next.js] -->|HTTPS + session cookie| BFF[Next Route Handlers]
  BFF --> Auth[Supabase Auth]
  BFF --> Domain[خدمات المجال]
  Domain --> DB[(PostgreSQL)]
  Domain --> Adapter[Commerce Adapter]
  Adapter --> Orders[مصدر الطلبات المعتمد]
  Orders -->|webhook موقع| BFF
  Auth --> Mail[Email]
  Auth --> SMS[SMS provider]
  Auth --> Google[Google OAuth]
  Auth --> FB[Facebook OAuth]
```

## Authentication المقترح

- البريد: حساب بكلمة مرور؛ لا يصير البريد verified إلا عبر رابط تأكيد قصير العمر وcallback على allow-list.
- الهاتف: رقم مطبّع E.164 + كلمة مرور إذا اعتمدت هذه السياسة، وتأكيد OTP SMS قبل الوثوق بالرقم؛ يتطلب مورد SMS ومراقبة التكلفة. Supabase يحذر من تدوير أرقام الهاتف وإمكان وصول حامل الرقم الجديد إلى الحساب؛ اعتمد re-verification/MFA وتدفقًا آمنًا لتغيير الرقم.
- كلمة المرور: تحفظ وتتحقق لدى Auth provider بخوارزمية hashing الخاصة به؛ التطبيق لا ينشئ جدول كلمات مرور ولا يسجلها.
- استعادة البريد برابط موقّع ثم تغيير كلمة المرور في recovery session. الهاتف يحتاج OTP recovery ثم تغييرًا بعد التحقق؛ تحقق من إعداد المزود الفعلي قبل تثبيت UX.
- Google/Facebook: OAuth Authorization Code + PKCE وstate/nonce وcallback ثابت. ربط هوية بحساب قائم يتطلب إثبات ملكية صريحًا؛ لا تربط اعتمادًا على تطابق بريد فقط.
- الجلسة: Cookie آمنة HttpOnly/Secure بالإنتاج وSameSite ملائم، تدوير refresh token، logout للجلسة الحالية/كل الأجهزة وفق سياسة. لا tokens في localStorage أو API response.
- حقول Profile لا تستخدم user-editable Auth metadata لتخزين الأدوار أو الامتيازات.

## الطلبات حاجب للنقاط

الطلب الحالي مؤقت في sessionStorage ويذهب إلى واتساب؛ لا يصلح مصدرًا لتوليد نقاط. قبل كسب النقاط اختر: منصة طلبات حقيقية + API/webhooks موثوقة (المفضل عند وجودها)، أو Backend Orders خاص، أو مصدر داخلي موثق. الإصدار لا يحدث من checkout browser؛ يبدأ من حدث أهلية موقع ومكرر التنفيذ idempotent. ارجع إلى [قرارات العمل](business-decisions-required.md).

## المعاملات والاتصال

عملية redeem/conversion قصيرة داخل transaction واحدة: تحقق من idempotency، اقفل coupon/account/wallet بترتيب ثابت، تحقّق من الملكية والحالة، اكتب ledger وsnapshot، ثم commit. PostgreSQL row locks تمنع الكتابة المتزامنة على الصف نفسه. لا تنفذ network call داخل transaction.

إذا كانت DB على Supabase وNext serverless، يلزم اختيار pooler mode مناسب لكل driver؛ transaction pooler له قيود على prepared statements/session state. لا تفترض أن RLS يطبق تلقائيًا على Prisma/direct connection. إن انكشفت جداول Supabase Data API فـRLS/grants واختبارها إلزامي، ومفتاح service-role لا يدخل المتصفح.

## روابط رسمية

[Next Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)، [Next environment variables/server-only](https://nextjs.org/docs/app/guides/environment-variables)، [Supabase Auth في Next](https://supabase.com/kb/faqs/nextjs/best-authentication-option-nextjs)، [اختيار حزمة SSR](https://supabase.com/docs/guides/auth/choosing-a-server-package)، [كلمات المرور](https://supabase.com/docs/guides/auth/passwords)، [phone auth](https://supabase.com/docs/guides/auth/phone-login)، [OAuth Google](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)، [OAuth Facebook](https://supabase.com/docs/guides/auth/social-sign-in/auth-facebook)، [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)، [pooler](https://supabase.com/docs/guides/database/connecting-to-postgres)، [Postgres row locks](https://www.postgresql.org/docs/current/explicit-locking.html)، [Prisma transactions](https://www.prisma.io/docs/orm/v6/prisma-client/queries/transactions).

يتكامل هذا الملف مع [المخطط](database-schema.md)، [API](api-specification.md)، [الأمان](security-plan.md) و[خارطة التنفيذ](implementation-roadmap.md).
