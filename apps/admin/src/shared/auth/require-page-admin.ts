import "server-only";

import { redirect } from "next/navigation";

import { AUTH_ERROR_CODE, requireAdmin } from "@repo/auth/server";

import { URLS } from "@/constants";

export async function requirePageAdmin() {
  try {
    return await requireAdmin();
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error) {
      if (error.code === AUTH_ERROR_CODE.UNAUTHORIZED) {
        redirect(`${URLS.CLIENT.LOGIN}?error=unauthorized`);
      }
      if (error.code === AUTH_ERROR_CODE.FORBIDDEN) {
        redirect(`${URLS.CLIENT.LOGIN}?error=forbidden`);
      }
    }
    throw error;
  }
}
