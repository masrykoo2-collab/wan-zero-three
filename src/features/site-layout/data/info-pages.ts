import type { LocalizedString } from "@/types/commerce";

export type InfoPageSlug = "returns" | "shipping" | "after-sales" | "contact" | "about" | "location";

export interface InfoPageContent {
  title: LocalizedString;
  intro: LocalizedString;
  details: LocalizedString[];
  unavailable?: boolean;
}

export const INFO_PAGES: Record<InfoPageSlug, InfoPageContent> = {
  returns: {
    title: { ar: "شروط الاستبدال والاسترجاع", en: "Returns & Exchanges" },
    intro: {
      ar: "سياسة واضحة وعادلة تضمن حقك في الحصول على منتج سليم وتجربة شراء مريحة.",
      en: "A clear, fair policy that guarantees a working product and a worry-free shopping experience.",
    },
    details: [
      {
        ar: "في حالة وجود عيب صناعة: يتم استبدال المنتج بآخر جديد مع شحن مجاني بالكامل دون أي تكلفة إضافية.",
        en: "Manufacturing defects: Free product replacement with 100% free shipping at no extra cost.",
      },
      {
        ar: "في حالة الاسترجاع بدون وجود عيب في المنتج: يتم خصم مصاريف شحن المرتجع فقط على العميل.",
        en: "Non-defective returns: Only the return shipping fee is deducted from the customer.",
      },
      {
        ar: "يتم تحويل مبلغ المرتجع للعميل فور استلام المنتج وفحصه والتأكد من حالته.",
        en: "Refunds are transferred promptly once the returned item is received and inspected.",
      },
    ],
  },
  shipping: {
    title: { ar: "شروط الشحن", en: "Shipping Terms" },
    intro: {
      ar: "نوفر خدمة شحن سريعة وموثوقة تغطي جميع محافظات جمهورية مصر العربية.",
      en: "Fast, reliable delivery covering all governorates across Egypt.",
    },
    details: [
      {
        ar: "مدة التوصيل: خلال يومين (2 يوم عمل) داخل القاهرة والجيزة، وخلال 4 أيام عمل لباقي المحافظات.",
        en: "Delivery time: 2 business days in Cairo & Giza, and 4 business days for all other governorates.",
      },
      {
        ar: "تختلف قيمة الشحن حسب المحافظة ومنطقة التوصيل، ويتم تحويل قيمة الشحن مسبقاً لتأكيد الأوردر.",
        en: "Shipping fees vary by location, and the shipping fee is transferred in advance to confirm the order.",
      },
      {
        ar: "الشحن مجاني بالكامل في حالة وجود عيب صناعة في المنتج عند الاستبدال.",
        en: "Shipping is completely free when replacing a product with a manufacturing defect.",
      },
    ],
  },
  "after-sales": {
    title: { ar: "خدمة ما بعد البيع", en: "After-Sales Service" },
    intro: {
      ar: "لو دي أول مرة تتعامل معانا اسأل علينا — راحتك وثقتك بعد الشراء هي أولويتنا الأساسية في One Zero Three.",
      en: "If this is your first time shopping with us, ask around — your satisfaction after purchase is our top priority at One Zero Three.",
    },
    details: [
      {
        ar: "متابعة مستمرة بعد البيع والرد السريع على كل استفسارات العملاء بكل صبر ووضوح، مع مراعاة تبسيط الشرح للعملاء غير المتخصصين في التكنولوجيا.",
        en: "Dedicated post-purchase follow-up and clear, patient answers to every question — tailored even for non-technical shoppers.",
      },
      {
        ar: "يتم فحص وتجربة كل منتج بدقة قبل الشحن للتأكد من عمله بكفاءة بنسبة 99% قبل وصوله إليك.",
        en: "Every product is thoroughly tested before shipping so we are 99% confident it works flawlessly on arrival.",
      },
      {
        ar: "أغلب منتجاتنا مشمولة بضمان حقيقي يتيح لك تجربة المنتج براحة بال وثقة كاملة.",
        en: "Most of our products include a real warranty so you can test and use your gear with complete peace of mind.",
      },
    ],
  },
  contact: {
    title: { ar: "تواصل معنا", en: "Contact Us" },
    intro: {
      ar: "تواصل معنا عبر منصاتنا الرسمية أو قم بزيارة موقع الفرع — فريق One Zero Three جاهز لخدمتك في طلبات القطاعي والجملة.",
      en: "Reach us on our official channels or visit our branch location — the One Zero Three team is ready for retail and wholesale inquiries.",
    },
    details: [],
  },
  about: {
    title: { ar: "إحنا مين", en: "About Us" },
    intro: {
      ar: "نحن براند One Zero Three المتخصص في بيع إكسسوارات الموبايل ومعدات صُنّاع المحتوى، نستورد منتجاتنا مباشرة من الصين والإمارات لنقدم لك أعلى قيمة.",
      en: "We are One Zero Three — a mobile accessories and creator gear brand importing directly from China and the UAE.",
    },
    details: [
      {
        ar: "نوفر إكسسوارات الموبايل الأصلية والهاي كوبي المختارة بعناية لتناسب مختلف الاحتياجات والميزانيات.",
        en: "We offer carefully selected original and high-copy mobile accessories to suit every need and budget.",
      },
      {
        ar: "نخدم عملاء القطاعي ونوفر أيضاً مبيعات الجملة للتجار وأصحاب المحلات بأسعار تنافسية.",
        en: "We serve both retail customers and wholesale partners with competitive pricing.",
      },
      {
        ar: "نعمل حالياً أونلاين بالكامل لحين الانتهاء من أعمال تجديد الفرع وتجهيزه لاستقبالكم قريباً.",
        en: "We currently operate online while our physical branch is undergoing renovation to serve you even better.",
      },
    ],
  },
  location: {
    title: { ar: "اللوكيشن", en: "Store Location" },
    intro: {
      ar: "يمكنك الوصول إلى موقع فرع One Zero Three بسهولة عبر خرائط جوجل — اضغط على الخريطة بالأسفل لفتح الاتجاهات مباشرة.",
      en: "Find the One Zero Three branch easily on Google Maps — click the map below to open directions.",
    },
    details: [
      {
        ar: "الفرع قيد التجديد حالياً، والطلبات متاحة أونلاين مع التوصيل لجميع محافظات مصر.",
        en: "The branch is currently being renovated, and orders are available online with nationwide delivery.",
      },
    ],
  },
};
