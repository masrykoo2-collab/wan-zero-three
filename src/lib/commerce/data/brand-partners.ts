export interface BrandPartner {
  id: string;
  name: string;
  /** Add an approved official logo under public/images/partners when available. */
  logoPath?: string;
}

export const BRAND_PARTNERS: BrandPartner[] = [
  { id: "anker", name: "Anker", logoPath: "/images/partners/anker.png" },
  { id: "apple", name: "Apple", logoPath: "/images/partners/apple.png" },
  { id: "oraimo", name: "Oraimo", logoPath: "/images/partners/oraimo.png" },
  { id: "xiaomi", name: "Xiaomi", logoPath: "/images/partners/xiaomi.png" },
  { id: "general", name: "General", logoPath: "/images/partners/general.png" },
  { id: "samsung", name: "Samsung", logoPath: "/images/partners/samsung.png" },
];
