# خطة أمان Backend المقترحة

هذه ضوابط تصميم لنظام يتعامل مع الهوية وبيانات الاتصال والعنوان وأرصدة داخلية؛ ليست شهادة امتثال.

## الحدود والضوابط

| المجال | مطلوب قبل الإنتاج |
|---|---|
| Server validation | Zod لكل body/query بعد حد حجم الطلب؛ تطبيع email/phone E.164/code؛ validation للمجال على الخادم. لا تثق بالسعر أو status أو amount من المتصفح. |
| Authorization | تحقق user/session من Auth على الخادم؛ كل profile/address/ledger/wallet يقيّد بمعرف المستخدم الموثق. أدوار منفصلة customer/support/finance/admin/system. لا role في metadata يحرره المستخدم. |
| Passwords | تخزين/hash لدى Auth provider فقط؛ لا جدول كلمات مرور ولا logging. سياسة كلمة مرور وMFA لحسابات الموظفين. |
| OTP/Email | إثبات القناة، عمر قصير، one-time، resend delay، حد محاولات، CAPTCHA/anti-abuse، رسالة عامة تمنع تعداد الحسابات، وتنبيه على تغيير وسيلة الاستعادة. |
| Phone risk | الشبكات تعيد تخصيص أرقام الهاتف؛ تحقق إعادة ملكية الرقم قبل استعادة حساب، وفكر في MFA/إشعار عند تغيير الهاتف أو reset. |
| OAuth | Authorization Code + PKCE وstate/nonce، exact redirect allow-list وHTTPS. لا open redirect ولا client secrets في JS أو NEXT_PUBLIC_. لا دمج هوية بسبب بريد غير مثبت. أقل scopes ممكنة ولا تحفظ provider tokens دون وظيفة واضحة. |
| Sessions | HttpOnly/Secure/SameSite ملائم، تدوير refresh token، إبطال عند reset/logout، لا tokens في localStorage أو responses. راجع جلسة جهاز واحد/كل الأجهزة. |
| Rate limits | IP + account + session على sign-in/signup/recovery/OTP/redeem؛ حد لكل code، progressive delay و429، CAPTCHA وفق risk. memory limiter وحده لا يكفي مع instances متعددة. |
| CSRF/CORS | تحقّق Origin/Host في cookie mutations، SameSite وCSRF token عند الحاجة، CORS origins محدودة. OAuth يعتمد state/PKCE. |
| XSS/CSP | React escaping؛ لا HTML غير موثوق. CSP دقيقة؛ next.config حاليًا connect-src self، راجع allowlist فقط للدومينات اللازمة بعد Auth/OAuth. |
| SQL Injection | ORM أو SQL parameter binding؛ لا interpolation. DB account أقل صلاحية؛ raw SQL identifiers من allowlist. |
| RLS/grants | عند Supabase Data API: RLS/grants لكل جدول مكشوف واختبارات allow/deny وفهارس owner. RLS لا يسحب grants تلقائيًا. service_role ممنوع بالمتصفح. عند Prisma/direct DB لا تفترض RLS/JWT context تلقائيًا؛ أغلق Data API أو أنشئ سياق RLS مختبرًا. |
| Idempotency/concurrency | unique constraints للأحداث والكوبونات والحركات، row lock أو optimistic version، retry بنفس Idempotency-Key. اختبر طلبات متزامنة. |
| أرصدة | ledger append-only؛ الحساب + الحركة ضمن transaction واحدة؛ constraints وعدم تجاوز الرصيد. lock بترتيب ثابت، reconciliation دوري بين snapshot والدفتر. |
| معاملات | rollback كامل عند خطأ؛ لا اتصال SMS/HTTP خارجي داخل transaction. استخدم webhook inbox/outbox عند side effects قابلة للإعادة. |
| Audit | أحداث reset/link identity/address change/rule change/coupon/reversal/wallet/admin. actor/action/result/request ID/timestamp فقط. احجب password/OTP/token/code والعنوان الكامل. |
| PII | تقليل الجمع، HTTPS وتشفير مزود البيانات، masking للدعم/logs، صلاحيات وصول ضيقة، احتفاظ/حذف بعد سياسة معتمدة. |
| Webhooks | signature HMAC، compare آمن، timestamp/replay window، secret لكل مصدر، حد body، event ID فريد، لا points من حدث غير موقع. |
| الأسرار | Secret manager/env خادمي، فصل dev/staging/prod، rotation، لا values في docs أو Git أو browser bundle. |
| الاستعادة | نسخ مشفرة ومجربة، تنبيهات brute force/SMS cost/webhook lag/pool/ledger mismatch، runbook وRPO/RTO يحددهما المالك. |

## مخاطر كود الكوبون

النمط 3 حروف لاتينية + 3 أرقام له 17,576,000 احتمال تقريبًا (24 bit)، لذلك لا يكفي كعامل أمان مستقل:

1. CSPRNG مع rejection sampling، لا Math.random أو عداد.
2. يتطلب المستخدم جلسة ويربط lookup بالكود والمالك؛ لا يكشف الكود المرتبط بحساب آخر.
3. تخزين HMAC keyed digest مع unique index؛ HMAC secret منفصل/مدار، لا SHA hash عادي فقط ولا code في logs.
4. حد لكل حساب/IP/global، throttling وCAPTCHA/risk scoring وتنبيه عند كثرة التخمين.
5. مدة صلاحية وسياسة إصدار معتمدتان. لا تطبع الكود كاملًا في analytics أو دعم.

## الإلغاء والاسترجاع

لا تعدّل حركة أصلية. أضف reversal idempotent بالمرجع. إذا صُرفت النقاط قبل refund، يقرر العمل بين pending clawback/حجز أرباح قادمة أو رصيد points سالب مع حظر الصرف. رصيد المحفظة المسترجع store credit فقط إذا اعتمد، لا نقدًا ولا تحويلًا. تحكم في refund جزئي وحدود تجاوز المبلغ عبر المصدر التجاري.

## اختبارات قبول هجومية

- مستخدم A لا يقرأ/يغير عنوان أو ledger/wallet لمستخدم B بتغيير UUID.
- تزوير amount EGP/points/status أو user_id لا يغير الرصيد.
- 10 طلبات متزامنة على coupon نفسه تنتج credit واحدًا.
- timeout ثم retry بنفس key يعيدان receipt واحدًا.
- webhook بلا signature/قديم/مكرر لا يكسب points.
- sign-up/recovery لا يكشفان وجود الحساب.
- OAuth لا يقبل callback خارجيًا أو state خاطئًا.
- فحص client bundle لا يجد DB/service keys.
- response cache وCSP لا يكشفان معلومات مستخدم.
- استعادة backup تنتج توازنًا مطابقًا للـledger.

راجع [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)، [الهاتف وحدود OTP](https://supabase.com/docs/guides/auth/phone-login)، [Next server-only/secrets](https://nextjs.org/docs/app/getting-started/server-and-client-components)، و[Postgres row locks](https://www.postgresql.org/docs/current/explicit-locking.html).

يرتبط بـ[API](api-specification.md)، [المخطط](database-schema.md)، و[المعمارية](backend-architecture.md).
