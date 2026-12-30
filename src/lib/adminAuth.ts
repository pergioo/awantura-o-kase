import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";

const ADMIN_COOKIE_NAME = "awok_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const getAdminPassword = () => process.env.ADMIN_PASSWORD || "awok";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

const safeEqual = (a: string, b: string) => timingSafeEqual(sha256(a), sha256(b));

const getExpectedToken = () =>
  createHmac("sha256", getAdminPassword())
    .update("awok-admin-session-v1")
    .digest("hex");

const verifyAdminPassword = (password: string) =>
  safeEqual(password, getAdminPassword());

const isAdminAuthenticated = async () => {
  const token = (await cookies()).get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  return safeEqual(token, getExpectedToken());
};

const setAdminSession = async () => {
  const headerStore = await headers();
  const isHttps = headerStore.get("x-forwarded-proto") === "https";

  (await cookies()).set(ADMIN_COOKIE_NAME, getExpectedToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
};

const clearAdminSession = async () => {
  (await cookies()).delete(ADMIN_COOKIE_NAME);
};

export {
  verifyAdminPassword,
  isAdminAuthenticated,
  setAdminSession,
  clearAdminSession,
};
