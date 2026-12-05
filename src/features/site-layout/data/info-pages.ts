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
    title: { ar: "شروط الاستبدال والاسترجاع", en: "Returns and exchanges" },
    intro: { ar: "سيتم نشر الشروط المعتمدة هنا قبل تفعيل الطلبات الفعلية.", en: "The approved terms will be published here before live ordering is enabled." },
    details: [
      { ar: "مدة الطلب وآلية إثبات الشراء لم يتم اعتمادهما بعد.", en: "The request window and proof of purchase requirements have not been confirmed yet." },
      { ar: "حالات الاستبدال والاسترجاع والرسوم المرتبطة بها قيد الاعتماد.", en: "Eligible exchange and refund cases, including any fees, are pending approval." },
    ],
  },
  shipping: {
    title: { ar: "شروط الشحن", en: "Shipping terms" },
    intro: { ar: "تفاصيل التوصيل ستضاف بعد اعتماد نطاق الخدمة والتكلفة والمدة.", en: "Delivery details will be added when service areas, fees, and timing are confirmed." },
    details: [
      { ar: "لا نعرض حالياً مدة توصيل أو تكلفة غير مؤكدة.", en: "No unconfirmed delivery estimate or shipping fee is shown." },
      { ar: "ستظهر التفاصيل النهائية قبل تفعيل الشحن للطلبات.", en: "Final details will be shown before shipping is enabled for orders." },
    ],
  },
  "after-sales": {
    title: { ar: "خدمة ما بعد البيع", en: "After-sales service" },
    intro: { ar: "قنوات الدعم ونطاق الخدمة قيد الإعداد.", en: "Support channels and service coverage are being prepared." },
    details: [
      { ar: "سيتم إضافة إجراءات الضمان والصيانة بعد اعتمادها من المتجر.", en: "Warranty and maintenance procedures will be added after store approval." },
      { ar: "لم يتم تحديد قناة تواصل رسمية لهذه الخدمة بعد.", en: "An official support contact for this service has not been provided yet." },
    ],
  },
  contact: {
    title: { ar: "تواصل معنا", en: "Contact us" },
    intro: { ar: "صفحة التواصل غير متاحة حالياً.", en: "The contact page is not available yet." },
    details: [{ ar: "سيتم تفعيلها عند اعتماد بيانات التواصل الرسمية.", en: "It will be enabled once official contact details are confirmed." }],
    unavailable: true,
  },
  about: {
    title: { ar: "إحنا مين", en: "About us" },
    intro: { ar: "One Zero Three متجر لإكسسوارات الموبايلات من الصين والإمارات.", en: "One Zero Three offers mobile accessories sourced from China and the UAE." },
    details: [
      { ar: "نعرض الفئات والمنتجات المتاحة في الكتالوج الحالي.", en: "We present the categories and products available in the current catalog." },
      { ar: "سيضاف المزيد عن المتجر وخدماته بعد اعتماد المعلومات الرسمية.", en: "More about the store and its services will be added when official information is approved." },
    ],
  },
  location: {
    title: { ar: "اللوكيشن", en: "Location" },
    intro: { ar: "صفحة الموقع غير متاحة حالياً.", en: "The location page is not available yet." },
    details: [{ ar: "لم يتم اعتماد عنوان أو موقع خريطة للمتجر بعد.", en: "A store address or map location has not been confirmed yet." }],
    unavailable: true,
  },
};
