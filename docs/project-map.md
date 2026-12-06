# خريطة مشروع One Zero Three

خريطة للمسارات والطبقات وتدفق الطلب. الرسم يوضح أهم الوصلات؛ جدول المسارات يسرد الصفحات الحالية. ضُغط الملخص الإنجليزي بأداة Caveman المحلية، ثم روجعت الأسماء والحقائق قبل إدخاله هنا. Caveman يضغط النصوص؛ Mermaid يعرض الخريطة.

## الرسم المعماري

```mermaid
flowchart TB
  shopper["المتسوق"] --> locale["src/app/[locale]<br/>Next.js App Router + next-intl<br/>العربية افتراضيًا RTL • الإنجليزية /en LTR"]
  locale --> pages["صفحات المتجر"]

  subgraph features["src/features — ميزات التطبيق"]
    home["الرئيسية"]
    catalog["التصنيفات والمنتجات"]
    cartCheckout["السلة وإتمام الطلب"]
    order["تأكيد الطلب"]
    account["الحساب"]
    offers["العروض"]
    dashboard["محرر الصفحة الرئيسية"]
    info["صفحات المعلومات"]
  end
  pages --> features

  features --> shared["src/shared/ui + src/styles<br/>مكونات مشتركة وتصميم"]
  features --> contracts["src/types/commerce.ts<br/>عقود المنتجات والسلة والطلبات"]
  features --> commerce["src/lib/commerce<br/>كتالوج محلي • أسعار • مخزون • طلبات"]
  commerce --> data["src/lib/commerce/data<br/>products • categories • brand partners"]
  locale --> messages["src/messages/ar.json + en.json"]

  cartCheckout --> cartState["src/store/cart.tsx"]
  cartState --> localStorage["المتصفح: localStorage<br/>حفظ السلة"]
  cartCheckout --> pendingOrder["sessionStorage<br/>طلب مؤقت بعد التحقق"]
  pendingOrder --> order
  order --> whatsapp["WhatsApp<br/>عند ضبط الرقم الرسمي"]

  dashboard --> homepageSource["homepage-source.ts"]
  dashboard --> drafts["draft-storage.ts<br/>مسودة محلية"]
  drafts --> preview["storefront-preview.tsx"]

  subgraph quality["الجودة والتوثيق"]
    unit["Vitest<br/>اختبارات الوحدة والمكونات"]
    e2e["e2e/<br/>Playwright"]
    planning["design-preview/backend-planning/<br/>قرارات وخطط مستقبلية"]
  end
```

## مسارات الصفحات

المسارات التالية بلا بادئة للعربية. أضف `/en` للمسار الإنجليزي، مثل `/en/cart`.

| الجزء | المسارات |
|---|---|
| المتجر | `/`, `/categories`, `/category/[slug]`, `/product/[slug]` |
| الشراء | `/cart`, `/checkout`, `/order/success` |
| الحساب | `/account`, `/account/login`, `/account/register`, `/account/recover`, `/account/points`, `/account/wallet` |
| العروض | `/offers/creator-gear`, `/offers/earbuds`, `/offers/phone-cases`, `/offers/smart-watches` |
| معلومات | `/info/about`, `/info/after-sales`, `/info/contact`, `/info/location`, `/info/returns`, `/info/shipping` |
| لوحة المتجر | `/dashboard` |

مصدر الصفحات: `src/app/[locale]/`. التخطيط المحلي والخطوط والـ metadata في `src/app/[locale]/layout.tsx`.

## خريطة المجلدات

| المسار | دوره |
|---|---|
| `src/app/[locale]/` | صفحات Next.js حسب اللغة |
| `src/features/` | واجهات الرئيسية والكتالوج والمنتج والسلة والطلب والحساب والعروض ولوحة المتجر |
| `src/lib/commerce/` | بيانات الكتالوج والتنسيق وإعدادات التجارة ونموذج الطلب |
| `src/lib/i18n/` | إعداد اللغات والتنقل وروابط locale |
| `src/store/cart.tsx` | حالة السلة واستمرارها في المتصفح |
| `src/shared/` | مكونات UI المشتركة |
| `src/messages/` | رسائل العربية والإنجليزية |
| `src/tests/` و`__tests__/` | اختبارات Vitest |
| `e2e/` | اختبارات Playwright |
| `public/` | صور وأصول ثابتة |
| `design-preview/backend-planning/` | وثائق قرار وتسليم للبنية المستقبلية، وليست backend يعمل حاليًا |
| `.agents/skills/caveman-compression/` | تعليمات استعمال Caveman في المشروع |
| `.tools/caveman-compression/` | نسخة NLP محلية من الأداة وبيئتها |
| `.codex/skills/graphify/` و`graphify-out/` | Graphify لفهم العلاقات بين ملفات الكود |

## تدفق الطلب وحدود النظام

1. صفحات المنتج والكتالوج تقرأ بيانات محلية من `src/lib/commerce/data/`.
2. السلة تحفظ عناصرها في `localStorage`، ثم صفحة checkout تتحقق من بيانات العميل والتوصيل.
3. checkout ينشئ طلبًا مؤقتًا في `sessionStorage` ويفرغ السلة.
4. صفحة النجاح تعرض الطلب وتتيح تسليمه إلى WhatsApp عندما يكون رقم المتجر الرسمي مضبوطًا.
5. لوحة المتجر تحفظ مسودة الصفحة الرئيسية محليًا وتعرض معاينة من دون نشرها إلى backend.

الكتالوج محلي. يوجد نموذج adapter للتجارة. لا توجد خدمة backend لحفظ الطلبات أو بوابة دفع أو backend مصادقة إنتاجي. وثائق `design-preview/backend-planning/` تصف تخطيطًا مستقبليًا فقط.

## ملخص Caveman المضغوط

One Zero Three. متجر إكسسوارات مصري بلغتين. العربية RTL افتراضيًا. الإنجليزية `/en` LTR. Next.js App Router يوجّه الصفحات إلى ميزات المتجر. الميزات تستخدم `src/shared/` وعقود `src/types/commerce.ts`. بيانات المنتجات والتصنيفات في `src/lib/commerce/data/`. السلة في `localStorage`. الطلب المؤقت في `sessionStorage`. صفحة النجاح تعرض الطلب وتفتح WhatsApp عند ضبط رقم المتجر. الدفع، حفظ الطلبات الخادمي، ومصادقة الإنتاج غير موجودة. لوحة المتجر تحفظ مسودة محلية وتعرض preview. `next-intl` يربط اللغتين. Vitest وPlaywright يغطيان الاختبارات.

ملاحظة: سكربت Caveman الحالي يستخدم نموذج spaCy إنجليزي؛ لذلك ضغط الملخص الإنجليزي فقط. أسماء المسارات والرموز التقنية أعيدت يدويًا وتُركت كما هي في الخريطة.
