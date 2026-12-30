"use server";

import { revalidatePath } from "next/cache";

import {
  clearAdminSession,
  setAdminSession,
  verifyAdminPassword,
} from "@/lib/adminAuth";

const loginAdmin = async (password: string) => {
  if (!verifyAdminPassword(password)) return "Nieprawidłowe hasło.";
  await setAdminSession();
  revalidatePath("/admin");
  revalidatePath("/database");
  return null;
};

const logoutAdmin = async () => {
  await clearAdminSession();
  revalidatePath("/admin");
  revalidatePath("/database");
};

export { loginAdmin, logoutAdmin };
