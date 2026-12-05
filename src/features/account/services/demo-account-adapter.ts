import type {
  DemoAccountAdapterContract,
  DemoProfile,
  PointsOverview,
  ServiceResult,
  WalletOverview,
} from "../contracts";

const profile: DemoProfile = {
  id: "demo-account-103",
  displayName: { ar: "حساب تجريبي", en: "Demo account" },
  contactHint: { ar: "حساب تجريبي محلي", en: "Local Demo account" },
  isDemo: true,
};

const points: PointsOverview = {
  totalPoints: 1250,
  availablePoints: 1150,
  pendingPoints: 100,
  lifetimeEarned: 1250,
  lifetimeRedeemed: 100,
  conversionConfigured: false,
  expiryConfigured: false,
  isDemo: true,
  transactions: [
    {
      id: "demo-points-01",
      description: { ar: "نقاط طلب تجريبي مكتمل", en: "Completed demo order points" },
      createdAt: "2026-11-18T10:30:00.000Z",
      points: 500,
      kind: "earned",
      status: "completed",
      orderReference: "OZT-DEMO-1842",
    },
    {
      id: "demo-points-02",
      description: { ar: "نقاط شراء تجريبي", en: "Demo purchase points" },
      createdAt: "2026-11-09T14:20:00.000Z",
      points: 350,
      kind: "earned",
      status: "completed",
      orderReference: "OZT-DEMO-1776",
    },
    {
      id: "demo-points-03",
      description: { ar: "مكافأة تجريبية", en: "Demo bonus points" },
      createdAt: "2026-10-27T09:10:00.000Z",
      points: 400,
      kind: "earned",
      status: "completed",
    },
    {
      id: "demo-points-04",
      description: { ar: "استخدام نقاط تجريبي", en: "Demo points redemption" },
      createdAt: "2026-10-20T12:45:00.000Z",
      points: -100,
      kind: "redeemed",
      status: "completed",
      orderReference: "OZT-DEMO-1691",
    },
    {
      id: "demo-points-05",
      description: { ar: "طلب تجريبي قيد المراجعة", en: "Demo order awaiting review" },
      createdAt: "2026-11-30T08:15:00.000Z",
      points: 100,
      kind: "pending",
      status: "pending",
      orderReference: "OZT-DEMO-1903",
    },
  ],
};

const wallet: WalletOverview = {
  balanceEgp: 684.5,
  totalCreditsEgp: 800,
  totalDebitsEgp: 115.5,
  currency: "EGP",
  isDemo: true,
  transactions: [
    {
      id: "demo-wallet-01",
      description: { ar: "إضافة رصيد تجريبية", en: "Demo balance credit" },
      createdAt: "2026-11-16T11:00:00.000Z",
      amountEgp: 600,
      kind: "credit",
      status: "completed",
      reference: "WLT-DEMO-824",
    },
    {
      id: "demo-wallet-02",
      description: { ar: "رصيد تجريبي مسترد", en: "Demo store credit" },
      createdAt: "2026-11-02T15:35:00.000Z",
      amountEgp: 200,
      kind: "credit",
      status: "completed",
      reference: "WLT-DEMO-791",
    },
    {
      id: "demo-wallet-03",
      description: { ar: "استخدام تجريبي داخل المتجر", en: "Demo in-store use" },
      createdAt: "2026-10-25T09:50:00.000Z",
      amountEgp: -115.5,
      kind: "debit",
      status: "completed",
      reference: "OZT-DEMO-1683",
    },
  ],
};

export const DEMO_POINTS_OVERVIEW = points;
export const DEMO_WALLET_OVERVIEW = wallet;

function success<T>(data: T): ServiceResult<T> {
  return { ok: true, data };
}

const profileResult = Promise.resolve(success(profile));
const pointsResult = Promise.resolve(success(points));
const walletResult = Promise.resolve(success(wallet));

export const demoAccountAdapter: DemoAccountAdapterContract = {
  getProfile() {
    return profileResult;
  },
  getPoints() {
    return pointsResult;
  },
  getWallet() {
    return walletResult;
  },
};

export function createServiceUnavailable<T>(): ServiceResult<T> {
  return { ok: false, error: { code: "UNAVAILABLE" } };
}
