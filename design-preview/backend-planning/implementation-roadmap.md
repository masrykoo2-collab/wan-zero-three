# خارطة التنفيذ المستقبلية

**الحالة الحالية:** تحليل وتوثيق فقط. هذه ليست موافقة بدء برمجة أو إنشاء خدمات/DB. كل بوابة أدناه تتطلب sign-off قبل الانتقال.

## Gate 0 — اعتماد مصدر التجارة والسياسات

- اعتماد مصدر Orders الدائم وحالته وwebhooks/API ومالك حسابه.
- تحديد أهلية points، rate/expiry/reversal، wallet conversion/spending/refund من [قائمة القرارات](business-decisions-required.md).
- اعتماد Auth/DB/Hosting/region وSMS/email/OAuth.
- لا يبدأ points production قبل وجود order event موثوق.

**قبول:** لا سياسات مالية مخترعة، كل مصدر/حساب له مالك، وتدفق إثبات order event مفهوم.

## Gate 1 — البيئة وقاعدة البيانات

- بيئات dev/staging/prod منفصلة، region، pooler، النسخ الاحتياطي، secrets manager.
- تثبيت schema النهائي من [مخطط DB](database-schema.md) ومراجعة migrations/rollback.
- إعداد grants/RLS واختبارات deny-by-default، monitor وbackup restore.
- لا تضع سرًا في NEXT_PUBLIC_ أو bundle.

**قبول:** migration قابلة للمراجعة/العودة، anon لا يقرأ بيانات العميل، استعادة backup واختبار الأسرار ناجحان.

## Gate 2 — Auth وProfile

- بناء server auth adapter وsession/callback/recovery عبر المزود المعتمد، ومراجعة CSP/locale proxy.
- تسجيل ودخول بالبريد والهاتف؛ تأكيد البريد/OTP، Google/Facebook PKCE، logout/session ودمج هوية بإثبات ملكية.
- Profile وaddresses، وإشعارات AR/EN متوافقة مع المعاينة المعتمدة دون تعديلها.

**قبول:** negative tests للتسجيل والاستعادة، الحساب المكرر، ربط OAuth، تغيير القناة، authorization، CSRF، rate-limit.

## Gate 3 — Adapter الطلبات

- ربط مصدر التجارة وإدخال order read model وwebhook inbox مع التوقيع وidempotency.
- تعريف الحالات canonical والتعامل مع إعادة ترتيب/تكرار أحداث fulfillment/cancel/refund.
- اعتماد طريقة claim للطلبات guest التاريخية أو تاريخ cutover.

**قبول:** webhook replay/out-of-order لا يكرر event أو award؛ إلغاء واسترجاع تجريبيان موثقان.

## Gate 4 — Points ledger/coupons

- إدخال earning rules المؤرخة المعتمدة، code generation الآمن بالنمط LLLDDD، HMAC digest وdelivery.
- points account/append-only ledger وredeem transaction وإظهار الرصيد/السجل.
- إعداد anti-bruteforce وreconciliation.

**قبول:** غير صحيح/منتهي/عميل آخر/مستخدم/تكرار/timeout/استرجاع وعمليتان متزامنتان لا تفسد الرصيد.

## Gate 5 — Wallet

- تثبيت conversion rule/minimum/rounding/expiry.
- إنشاء wallet ledger وتحويل points debit + EGP credit ذريًا.
- استخدام الرصيد في checkout موثوق؛ refund داخلي فقط وفق القرار، بلا سحب/تحويل خارجي.

**قبول:** no unintended overdraft، partial refund مضبوط، no double redemption، reconciliation مطابق.

## Gate 6 — العمليات والدعم

- وظائف support/finance/admin بحدود roles، وقواعد سياسة بإصدارات، وتعديلات يدوية بسبب/audit وموافقة ثانية إن طلب العمل.
- أدوات reconciliation وredacted exports وrunbooks للحوادث واستعادة DB.

**قبول:** الدعم لا يحرر ledger مباشرة؛ كل تدخل مالي قابل للتدقيق.

## Gate 7 — الأمن والإطلاق التدريجي

- اختبار أمن مستقل/OWASP، RLS/grants، secrets/bundle scan، race/load، استعادة backup.
- اختبار AR/EN وRTL/LTR، keyboard/accessibility، 390/768/1440، callbacks وCSP production.
- Pilot داخلي دون رصيد حقيقي، ثم إطلاق محدود مع reconciliation يدوي، ثم rollout بعد sign-off.

**قبول:** لا ledger mismatch، alerting/incident owner، rollback/feature flags، مراجعة إنتاج وتكلفة وrunbook.

## تسلسل الحزم

| الحزمة | الاعتماد | المؤجل |
|---|---|---|
| Auth/Profile | مزود Auth وSMS/email والـregion | OAuth production حتى امتلاك التطبيقات وتأكيد callback domains. |
| Order adapter | مصدر وتوقيع events وحالات الطلب | earning قبل authoritative fulfillment. |
| Points | Order adapter وسياسات earning/expiry/refund | conversion قبل rate EGP المعتمد. |
| Wallet | points ledger، conversion، checkout source | لا cash-out أو bank transfer. |
| Admin/reconciliation | صلاحيات وموافقات وسير محاسبة | لا تعديل حر أو حذف أثر دفتر. |

## المخاطر الأعلى

- أكبر حاجب: الطلب الحالي مؤقت وضيف وليس order authority.
- أكبر إعادة عمل: اختيار الهوية/الاستضافة قبل معرفة حسابات المتجر والمنطقة.
- أكبر خطر مالي: تكرار credit/debit أو انعكاس غير صحيح لنقاط صُرفت سابقًا.
- أكبر تكلفة متغيرة مبكرة: SMS/OTP؛ اختبر التسليم والتكلفة وحدود abuse قبل فتح التسجيل.
- الأسعار في [المعمارية](backend-architecture.md) لقطة تخطيطية، لا عرضًا ثابتًا.

المراجع: [الأمان](security-plan.md)، [القرارات](business-decisions-required.md)، [مواصفات API](api-specification.md).
