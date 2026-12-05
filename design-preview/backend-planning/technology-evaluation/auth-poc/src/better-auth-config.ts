import { betterAuth } from "better-auth";
import { phoneNumber, twoFactor } from "better-auth/plugins";

export const betterAuthPoc = betterAuth({
  secret: "local-only-poc-secret-not-for-production",
  baseURL: "http://localhost:3000",
  emailAndPassword: { enabled: true },
  account: { accountLinking: { disableImplicitLinking: true } },
  plugins: [
    phoneNumber({ sendOTP: async () => undefined, allowedAttempts: 3 }),
    twoFactor(),
  ],
});
