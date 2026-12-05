export interface BrandPartner {
  id: string;
  name: string;
  /** Add an approved official logo under public/images/partners when available. */
  logoPath?: string;
}

export const BRAND_PARTNERS: BrandPartner[] = [
  { id: "anker", name: "Anker" },
  { id: "g-room", name: "G-Room" },
  { id: "huawei", name: "Huawei" },
  { id: "oraimo", name: "Oraimo" },
  { id: "bluekame", name: "Bluekame" },
  { id: "hollyland", name: "Hollyland" },
];
