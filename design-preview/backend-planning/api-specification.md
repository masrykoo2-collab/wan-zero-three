# مواصفات API المقترحة

> عقد مبدئي للمراجعة فقط. لا توجد مسارات API أو API تجريبية في التطبيق حاليًا. Route Handlers مستقبلية ضمن Next.js App Router.

## القواعد المشتركة

- المسارات المقترحة تحت /api/v1. Zod (موجود) للتحقق الخادمي؛ لا يعتمد على تحقق React.
- user_id وrole وverified flags والسعر والطلب المؤهل والرصيد وقيمة EGP تأتي من الجلسة/المصدر الخادمي، لا من body.
- mutations تقبل Idempotency-Key opaque. نفس المفتاح والpayload يعيدان receipt الأصل؛ نفس المفتاح وpayload مختلف يعيد 409.
- أخطاء موحدة: 400 VALIDATION_ERROR، 401 UNAUTHENTICATED، 403 FORBIDDEN، 404 NOT_FOUND، 409 CONFLICT، 410 EXPIRED، 429 RATE_LIMITED، 503 TEMPORARY_UNAVAILABLE. لا تكشف وجود حساب أو كود لعميل آخر.
- ردود profile/points/wallet خاصة وغير قابلة للتخزين المشترك: Cache-Control private, no-store.

## Account/Auth

| الطريقة والمسار | الغرض والعقد المختصر |
|---|---|
| POST /api/v1/auth/signup | method email/phone، المعرف المناسب، password، displayName. يعيد 202 برسالة تحقق عامة. لا ينشئ profile موثوقًا قبل التحقق. |
| POST /api/v1/auth/sign-in | method + identifier + password. جلسة cookie عند النجاح؛ رسالة واحدة لأخطاء المعرف/كلمة المرور/حساب اجتماعي. |
| POST /api/v1/auth/verify | token وpurpose signup/recovery حسب provider. الهاتف يحتاج OTP وإثبات الرقم. |
| POST /api/v1/auth/recovery | method + identifier. يعيد 202 عامًا سواء كان الحساب موجودًا أم لا؛ بعد rate limit يرسل email link أو SMS OTP. |
| POST /api/v1/auth/password | newPassword داخل recovery session صالح؛ لا يقبل token قديمًا أو معرفًا غير مثبت. |
| GET /auth/callback | OAuth/Email callback: يتحقق من state/PKCE/code ثم redirect لمسار محلي allow-listed فقط. |
| POST /api/v1/auth/oauth | provider محصور بـgoogle أو facebook، ثم authorization code flow وredirect. |
| POST /api/v1/auth/sign-out | current أو all وفق القرار؛ يمسح/يبطل جلسة المزود. |
| GET /api/v1/auth/session | حالة مختصرة {authenticated,user}; لا tokens. |
| GET/PATCH /api/v1/me | قراءة ملف الحساب أو تعديل حقول مسموحة مثل display_name/locale. |
| GET/POST /api/v1/me/addresses | قائمة عناوين/إضافة عنوان؛ user_id دائمًا من الجلسة. |
| PATCH/DELETE /api/v1/me/addresses/{id} | يقيد الاستعلام بالعنوان ومالك الجلسة؛ تبديل default ذري. |

## Orders وPoints وWallet

| الطريقة والمسار | السلوك |
|---|---|
| GET /api/v1/me/orders | cursor list مختصر من مصدر الطلبات المعتمد/قراءة محلية. مصدره غير موجود اليوم. |
| GET /api/v1/me/points | availablePoints وpendingClawbackPoints وasOf، من ledger/snapshot الخادمي. |
| GET /api/v1/me/points/ledger?cursor=&limit= | سجل مرتب ومستكمل بـcursor؛ لا يظهر code أو PII داخلي. |
| POST /api/v1/me/points/coupons/redeem | body {code:"ABC123"} + Idempotency-Key. جلسة مطلوبة؛ normalize، تحقق digest/ملكية/مدة/حالة، ومعاملة واحدة. |
| POST /api/v1/me/points/conversions | body {points}. يحسب server قيمة EGP من rule version؛ debit points + credit wallet ذريًا. لا يقبل قيمة مالية من العميل. |
| GET /api/v1/me/wallet | balanceMinor وcurrency EGP، لا cash-out. |
| GET /api/v1/me/wallet/transactions?cursor= | دفتر wallet الخاص بالمستخدم. |
| POST /api/v1/me/orders/{id}/wallet-redemptions | استخدام wallet في checkout حقيقي بعد قفل order/wallet وتطبيق سياسة due amount؛ لا يعمل مع PendingOrder مؤقت. |

## Commerce webhook

POST /api/v1/webhooks/commerce/{source} مدخل system-to-system وليس للمتصفح:

1. تحقق توقيع المورد وtimestamp/replay window قبل معالجة الحدث.
2. سجل source + event_id في commerce_webhook_inbox مع unique constraint.
3. duplicate event صحيح يعاد له 2xx بلا أثر مزدوج.
4. ترجم status إلى domain event، واستورد amount من المصدر الموثوق فقط.
5. الحدث المؤهل يصدر الكوبون/ledger مرة واحدة؛ لا تكسب النقاط من submit checkout.

## أخطاء الكوبون

| الحالة | الاستجابة المقترحة | الأثر |
|---|---|---|
| صيغة خاطئة | 400 COUPON_FORMAT_INVALID | لا lookup ولا رصيد. |
| غير موجود/عميل آخر | 404 COUPON_UNAVAILABLE برسالة عامة | لا يكشف الكود/المالك؛ يسجل سببًا داخليًا منقحًا. |
| منتهي/ملغى | 410 أو unavailable حسب UX موحد | لا رصيد. |
| مستخدم سابقًا | 409 COUPON_ALREADY_USED عامة | نفس idempotency key يعيد receipt السابق؛ key آخر لا يكرر الائتمان. |
| إعادة بنفس المفتاح | 200 نتيجة الحركة الأصلية | لا ledger جديد. |
| تجاوز المعدل | 429 مع Retry-After | إبطاء/CAPTCHA ومراقبة. |

## معاملة redeem

```mermaid
sequenceDiagram
  actor U as العميل
  participant R as Route Handler
  participant S as Points service
  participant DB as PostgreSQL
  U->>R: redeem code + Idempotency-Key
  R->>R: verify session + validate + rate limit
  R->>S: userId موثوق + code
  S->>DB: BEGIN + حجز مفتاح idempotency
  S->>DB: HMAC lookup + lock coupon
  DB->>DB: تحقق owner/status/expiry
  DB->>DB: coupon state + points ledger + balance snapshot
  DB-->>S: نتيجة الحركة
  S->>DB: COMMIT
  DB-->>R: receipt
  R-->>U: الرصيد المحدث
```

إذا فشل قيد/كتابة قبل commit ترجع المعاملة كاملة. تستخدم row lock وunique constraints. timeout مجهول يعاد بنفس key ويعطي receipt نفسه.

## مثال HTTP شكلي فقط

```http
POST /api/v1/me/points/coupons/redeem
Idempotency-Key: opaque-uuid
Content-Type: application/json

{"code":"ABC123"}
```

ABC123 مثال صياغة فقط وليس كوبونًا فعليًا. نقاط/rate المحفظة لم تعتمد.

راجع [المخطط](database-schema.md)، [الحماية](security-plan.md) و[خارطة التنفيذ](implementation-roadmap.md).
