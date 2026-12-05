import type { LocalizedString } from "@/types/commerce";

export type ServiceErrorCode =
  | "UNAVAILABLE"
  | "UNAUTHENTICATED"
  | "NOT_FOUND"
  | "INVALID_INPUT";

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ServiceErrorCode } };

export interface DemoProfile {
  id: string;
  displayName: LocalizedString;
  contactHint: LocalizedString;
  isDemo: true;
}

export type PointsTransactionKind = "earned" | "redeemed" | "pending" | "expired";
export type DemoTransactionStatus = "completed" | "pending" | "reversed";

export interface PointsTransaction {
  id: string;
  description: LocalizedString;
  createdAt: string;
  points: number;
  kind: PointsTransactionKind;
  status: DemoTransactionStatus;
  orderReference?: string;
}

export interface PointsOverview {
  totalPoints: number;
  availablePoints: number;
  pendingPoints: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  conversionConfigured: false;
  expiryConfigured: false;
  transactions: PointsTransaction[];
  isDemo: true;
}

export type WalletTransactionKind = "credit" | "debit";

export interface WalletTransaction {
  id: string;
  description: LocalizedString;
  createdAt: string;
  amountEgp: number;
  kind: WalletTransactionKind;
  status: DemoTransactionStatus;
  reference?: string;
}

export interface WalletOverview {
  balanceEgp: number;
  totalCreditsEgp: number;
  totalDebitsEgp: number;
  currency: "EGP";
  transactions: WalletTransaction[];
  isDemo: true;
}

export interface DemoAccountAdapterContract {
  getProfile(): Promise<ServiceResult<DemoProfile>>;
  getPoints(): Promise<ServiceResult<PointsOverview>>;
  getWallet(): Promise<ServiceResult<WalletOverview>>;
}
