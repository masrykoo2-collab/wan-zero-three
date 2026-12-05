# مخطط قاعدة البيانات المقترح

> مخطط منطقي للنقاش فقط، ليس DDL أو Migration. PostgreSQL هو المرشح؛ لا توجد DB حاليًا.

## مبادئ

1. مزود Auth يملك الهوية وكلمة المرور والجلسات؛ لا تكرر password hashes أو refresh tokens.
2. دفتر النقاط والمحفظة append-only. كل تغيير رصيد له حركة سبب/مصدر/فاعل ومفتاح idempotency.
3. القواعد تحفظ بنسخ غير قابلة للتعديل، والحركة تحفظ نسخة القاعدة التي احتسبتها.
4. لا يكتب المتصفح الأرصدة. الرصيد المعروض إما مشتق من مجموع ledger أو snapshot مادي يتحدث في نفس transaction.
5. الإلغاء والاسترجاع حركة عكسية، لا حذف أو تعديل للحركة الأصلية.
6. المال لا يخزن float. المرشح BIGINT بوحدة القرش (100 قرش = 1 ج.م)؛ بديل NUMERIC(14,2). تحسم دقة المال والتقريب عند التنفيذ.

## الجداول

| الجدول | الضرورة | الحقول/القيود المقترحة |
|---|---|---|
| **auth.users**, **auth.identities**, auth sessions | تدار من مزود Auth؛ لا تنشأ يدويًا عند Supabase. | UUID مرجعي لـuser_id؛ المزود يملك كلمة المرور والتحقق والهويات الاجتماعية والجلسات. |
| **user_profiles** | ضروري | user_id PK/FK auth.users، display_name، preferred_locale، status، created_at، updated_at، deleted_at. لا أدوار من metadata يحررها المستخدم. |
| **user_addresses** | ضروري إذا اعتمدت ميزة العناوين | id، user_id FK، label، recipient_name، phone، governorate، city، line1، line2، landmark، is_default، timestamps. Index على user_id/updated_at وفريد جزئي لعنوان افتراضي واحد لكل مستخدم. |
| **commerce_orders** | ضروري لتكامل النقاط؛ مرجع مختصر لا نظام تجارة بديل | id، source، external_order_id، user_id nullable حتى يثبت claim الطلب، status، currency، eligible_subtotal_minor، delivered_at، cancelled_at، refunded_minor، source_updated_at. فريد source/external_order_id؛ index user/status/date. تجنب نسخ PII وتفاصيل order الكاملة. |
| **commerce_webhook_inbox** | ضروري إذا المصدر يرسل webhooks | source، external_event_id، event_type، received_at، processed_at، status، payload_digest، failure_code. فريد source/event؛ لا تخزن payload يحمل PII بلا حاجة. |
| **points_earning_rules** | ضروري | id، version، rule_kind، config_json، currency، effective_from/until، enabled، created_by. JSON يتحقق حسب نوع القاعدة؛ إصدار جديد بدل تعديل قاعدة مستخدمة. لا توجد قيمة تجارية محددة. |
| **points_accounts** | موصى به لسرعة القراءة | user_id PK/FK، available_points، pending_clawback_points، updated_at، version. يتحدث فقط مع ledger transaction؛ حد أدنى صفر إذا اختيرت سياسة pending clawback. |
| **points_coupons** | ضروري | id، commerce_order_id FK، user_id FK، rule_id FK، code_mac (unique HMAC digest)، code_suffix للدعم، points_awarded، status، issued_at، expires_at، redeemed_at، revoked_at، reason. منع duplicate issue على مصدر الطلب وقاعدته/نوع الكوبون. |
| **points_ledger** | ضروري | id، user_id، entry_type، points_delta، balance_after اختياري، source_type/id، rule_id nullable، idempotency_key، reverses_entry_id nullable، actor_type/id، created_at. Unique user/idempotency وفريد جزئي لمصدر credit/reversal. ممنوع update/delete للتطبيق. |
| **points_conversion_rules** | ضروري قبل تفعيل التحويل | id، version، points_numerator، money_minor_denominator، min_points، max_points، rounding_mode، effective_from/until، enabled، approved_by. immutable version؛ تظل بلا rate حتى اعتماده. |
| **wallets** | ضروري | id، user_id UNIQUE/FK، currency='EGP'، balance_minor، status، updated_at، version. استخدام داخلي فقط؛ لا cash-out. |
| **wallet_transactions** | ضروري | id، wallet_id، user_id، type، amount_minor signed، balance_after_minor، source_type/id، conversion_rule_id nullable، idempotency_key، reverses_transaction_id nullable، created_at. Unique للمفتاح والمصدر؛ index wallet/created_at. Append-only. |
| **idempotency_records** | موصى به | user_id، operation، key، request_hash، response_status، resource_id، timestamps. فريد user/operation/key. لا تخزن body شخصيًا. يمكن الاكتفاء بقيود دفتر فريدة إذا قللنا الجداول. |
| **audit_logs** | موصى به | actor_type/id، action، target_type/id، result، request_id، created_at، بيانات قليلة. Append-only؛ بلا password/OTP/token/code أو PII غير ضروري. |

## جداول لا تحتاج نسخة تطبيق منفصلة

- users: المرجع هو مستخدم Auth، وuser_profiles يحوي بيانات متجر إضافية.
- social_accounts: auth.identities يملك الربط؛ لا تحفظ provider tokens افتراضيًا.
- sessions: يديرها Auth provider؛ سجل أجهزة اختياري لا يعيد تخزين refresh token.
- سجل الرصيد ليس بديلًا عن دفاتر النقاط والمحفظة.
- لا نبني جدول orders كاملًا قبل اعتماد مصدر التجارة؛ commerce_orders read model محدود لتوثيق الأهلية والربط.

## العلاقات

```mermaid
erDiagram
  AUTH_USERS ||--|| USER_PROFILES : has
  AUTH_USERS ||--o{ USER_ADDRESSES : saves
  AUTH_USERS ||--o{ COMMERCE_ORDERS : owns_or_claims
  COMMERCE_ORDERS ||--o{ POINTS_COUPONS : qualifies
  POINTS_EARNING_RULES ||--o{ POINTS_COUPONS : snapshots
  AUTH_USERS ||--|| POINTS_ACCOUNTS : has
  AUTH_USERS ||--o{ POINTS_LEDGER : records
  POINTS_COUPONS ||--o| POINTS_LEDGER : redeemed_by
  AUTH_USERS ||--|| WALLETS : has
  WALLETS ||--o{ WALLET_TRANSACTIONS : records
  POINTS_CONVERSION_RULES ||--o{ WALLET_TRANSACTIONS : snapshots
  COMMERCE_ORDERS ||--o{ WALLET_TRANSACTIONS : debits_or_refunds
  COMMERCE_WEBHOOK_INBOX }o--|| COMMERCE_ORDERS : updates
  AUTH_USERS ||--o{ AUDIT_LOGS : acts
```

تمثيل AUTH_USERS/identities/sessions في الرسم يصف جداول المزود؛ ليست جداول نملكها بالضرورة.

## فهارس وقيود اتساق

- فهرس لكل FK يستخدم في فلترة/قائمة المستخدم. مفاتيح source/order، event id، coupon digest، idempotency وledger source تكون unique في DB.
- النمط LLLDDD يعطي 17,576,000 احتمالًا فقط (~24 bits). خزّن HMAC keyed digest لا hash عاديًا فقط، واجعل الكود مرتبطًا بالحساب مع rate limits؛ التفاصيل في [الأمان](security-plan.md).
- نقاط integer؛ Wallet EGP بالقروش integer أو decimal دقيق. balance_after snapshot يحدث بنفس transaction مع الحركة.
- حركة دفتر لا تُحدّث أو تُحذف. العكس insert جديد يحيل إلى entry الأصل مع unique reversal constraint.
- الوقت UTC. قواعد earn/conversion effective-dated وimmutable بعد الاستخدام.
- لا يسمح wallet بالسحب أو التحويل البنكي. سياسة الصرف على طلب تجاري لا تعمل قبل وجود order system.

## دورة الاستحقاق والعكس

- لا يصدر كوبون من checkout؛ بعد حدث أهلية موثوق ينشأ order reference ثم coupon. الربط order + rule version يمنع إعادة إصدار.
- إلغاء قبل التسليم: لا كسب؛ إلغاء كوبون غير مستخدم عند event موثوق.
- استرجاع قبل صرف النقاط: ledger reversal.
- استرجاع بعد صرف النقاط: يلزم اعتماد سلوك النقص؛ المقترح الفني pending_clawback_points مع حجز/خصم من أرباح قادمة بدل دين سالب خفي. هذا قرار عمل.
- Wallet refund يعيد store credit داخليًا فقط إذا وافقت سياسة الإرجاع؛ لا تحويل نقدي.

راجع [قرارات السياسات](business-decisions-required.md) و[معاملة redeem](api-specification.md).
