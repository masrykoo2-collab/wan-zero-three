import type { LocalizedString } from "@/types/commerce";

export type InfoPageSlug = "returns" | "shipping" | "after-sales" | "contact" | "about" | "location" | "privacy" | "data-deletion";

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
        ar: "مدة التوصيل: 48 ساعة للقاهرة والجيزة والإسكندرية والقليوبية ومحافظات الدلتا والقناة، و72 ساعة للفيوم وبني سويف والمنيا وأسيوط وسوهاج وقنا والأقصر وأسوان، و4 أيام للبحر الأحمر وجنوب سيناء والعين السخنة والغردقة.",
        en: "Delivery time: 48 hours for Cairo, Giza, Alexandria, Qalyubia and the Delta and Canal governorates; 72 hours for Fayoum, Beni Suef, Minya, Assiut, Sohag, Qena, Luxor and Aswan; 4 days for the Red Sea, South Sinai, Ain Sokhna and Hurghada.",
      },
      {
        ar: "مصاريف الشحن حسب المحافظة والمنطقة: وسط القاهرة والجيزة 70 جنيه، أطراف القاهرة 75، أطراف الجيزة 80، الإسكندرية والقليوبية والدقهلية والغربية والشرقية والبحيرة وكفر الشيخ والمنوفية 95، السويس والإسماعيلية وبورسعيد ودمياط 100، الفيوم وبني سويف والمنيا 110، أسيوط وسوهاج وقنا والأقصر وأسوان 115، شمال سيناء ومطروح والوادي الجديد 150، البحر الأحمر وجنوب سيناء والعين السخنة والغردقة 160. ومفيش شحن مجاني مهما كان إجمالي الطلب. مصاريف الشحن بتظهر في إتمام الطلب بعد اختيار المحافظة والمنطقة وبتتحسب ضمن الإجمالي عند الاستلام.",
        en: "Shipping depends on your governorate and area: central Cairo & Giza 70 EGP, Cairo outskirts 75, Giza outskirts 80, Alexandria, Qalyubia, Dakahlia, Gharbia, Sharqia, Beheira, Kafr El Sheikh and Monufia 95, Suez, Ismailia, Port Said and Damietta 100, Fayoum, Beni Suef and Minya 110, Assiut, Sohag, Qena, Luxor and Aswan 115, North Sinai, Matrouh and New Valley 150, Red Sea, South Sinai, Ain Sokhna and Hurghada 160. There is no free shipping whatever the order total. The fee appears at checkout after you choose your governorate and area and is included in the cash-on-delivery total.",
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
  privacy: {
    title: { ar: "سياسة الخصوصية", en: "Privacy Policy" },
    intro: {
      ar: "آخر تحديث: 23 ديسمبر 2026. توضح هذه السياسة البيانات التي يجمعها متجر One Zero Three عند استخدامك الموقع أو التطبيق، وكيف نستخدمها ونحميها.",
      en: "Last updated: December 23, 2026. This policy explains what data One Zero Three collects when you use our website or app, and how we use and protect it.",
    },
    details: [
      {
        ar: "البيانات التي نجمعها: الاسم، رقم الموبايل، البريد الإلكتروني، المحافظة والمنطقة وعنوان التوصيل، وتفاصيل طلباتك. وعند تسجيل الدخول بحساب Google أو Facebook نستلم فقط الاسم والبريد الإلكتروني وصورة الملف الشخصي إن توفرت، ولا نستلم كلمة السر الخاصة بك أبدًا.",
        en: "Data we collect: your name, mobile number, email address, governorate, area and delivery address, and your order details. When you sign in with Google or Facebook we receive only your name, email address and profile picture if available — never your password.",
      },
      {
        ar: "كيف نستخدم البيانات: إنشاء حسابك وتسجيل دخولك، تنفيذ طلباتك وتوصيلها، التواصل معك بخصوص الطلب عبر واتساب أو الهاتف، وتحسين خدمات المتجر. لا نبيع بياناتك ولا نؤجرها لأي طرف ثالث.",
        en: "How we use it: to create your account and sign you in, process and deliver your orders, contact you about your order via WhatsApp or phone, and improve our store. We never sell or rent your data to third parties.",
      },
      {
        ar: "مشاركة البيانات: نشارك فقط البيانات اللازمة للتوصيل (الاسم ورقم الموبايل والعنوان) مع شركة الشحن المسؤولة عن توصيل طلبك، ونستخدم مزودي خدمات موثوقين لاستضافة الموقع وقاعدة البيانات وتسجيل الدخول.",
        en: "Sharing: we share only the data needed for delivery (name, mobile number and address) with the shipping company delivering your order, and we use trusted providers for website hosting, database and sign-in.",
      },
      {
        ar: "ملفات تعريف الارتباط: نستخدم ملفات تعريف ارتباط ضرورية للحفاظ على تسجيل دخولك وسلة التسوق، ولا نستخدمها لبيع بياناتك أو تتبعك خارج المتجر.",
        en: "Cookies: we use essential cookies to keep you signed in and remember your cart. We do not use them to sell your data or track you outside the store.",
      },
      {
        ar: "الاحتفاظ بالبيانات وحقوقك: نحتفظ ببياناتك طالما حسابك نشط أو حسب ما تتطلبه الطلبات والقوانين المعمول بها. يحق لك في أي وقت طلب الاطلاع على بياناتك أو تصحيحها أو حذف حسابك وبياناتك بالكامل من صفحة حذف البيانات.",
        en: "Retention and your rights: we keep your data while your account is active or as required for orders and applicable law. You may at any time request access to, correction of, or full deletion of your account and data via our data deletion page.",
      },
      {
        ar: "التواصل بخصوص الخصوصية: لأي سؤال عن هذه السياسة أو بياناتك، تواصل معنا على واتساب ‎+201094885643‎.",
        en: "Privacy contact: for any question about this policy or your data, contact us on WhatsApp at +201094885643.",
      },
    ],
  },
  "data-deletion": {
    title: { ar: "حذف البيانات", en: "Data Deletion" },
    intro: {
      ar: "يمكنك طلب حذف حسابك في One Zero Three وكل بياناتك الشخصية المرتبطة به في أي وقت، مجانًا.",
      en: "You can request deletion of your One Zero Three account and all associated personal data at any time, free of charge.",
    },
    details: [
      {
        ar: "خطوات طلب الحذف: أرسل رسالة واتساب إلى ‎+201094885643‎ من رقم الموبايل المسجل في حسابك، واكتب فيها: «أطلب حذف حسابي وبياناتي»، مع ذكر البريد الإلكتروني المستخدم في التسجيل إن وجد.",
        en: "How to request deletion: send a WhatsApp message to +201094885643 from the mobile number registered on your account saying \"I request deletion of my account and data\", including the email address you registered with if any.",
      },
      {
        ar: "ماذا يُحذف: حسابك وبيانات ملفك الشخصي (الاسم والموبايل والبريد الإلكتروني والمحافظة والمنطقة والعناوين) وبيانات تسجيل الدخول عبر Google أو Facebook المرتبطة بالحساب.",
        en: "What is deleted: your account, profile data (name, mobile, email, governorate, area and addresses) and the Google or Facebook sign-in data linked to the account.",
      },
      {
        ar: "مدة التنفيذ: نؤكد استلام طلبك، ويتم الحذف خلال 30 يومًا كحد أقصى. قد نحتفظ بسجلات الطلبات السابقة فقط بالقدر الذي تتطلبه القوانين المعمول بها، دون استخدامها لأي غرض آخر.",
        en: "Timeline: we confirm receipt of your request and complete deletion within 30 days at most. Past order records may be kept only as required by applicable law, and are not used for any other purpose.",
      },
      {
        ar: "بعد الحذف لن تتمكن من تسجيل الدخول إلى حسابك أو متابعة طلباتك السابقة من خلاله، ويمكنك إنشاء حساب جديد في أي وقت.",
        en: "After deletion you will no longer be able to sign in to your account or track past orders through it. You may create a new account at any time.",
      },
    ],
  },
};
