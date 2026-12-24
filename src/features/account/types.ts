/** Serializable account view models passed from the server page. */
export interface AccountUserView {
  email: string | null;
  fullName: string | null;
  phone: string | null;
  governorate: string | null;
  area: string | null;
  avatarUrl: string | null;
}

export interface AccountAddressView {
  id: string;
  label: string | null;
  fullName: string;
  phone: string;
  city: string | null;
  addressLine1: string | null;
  isDefault: boolean;
}

export interface AccountOrderView {
  id: string;
  referenceId: string;
  status: string;
  totalEgp: string;
  createdAt: string;
}
