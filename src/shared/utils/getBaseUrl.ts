import { getServerEnv } from "@/lib/env/server";
import { headers } from "next/headers";

export async function getBaseUrl(): Promise<string> {
  const serverEnv = getServerEnv();

  if (serverEnv.INTERNAL_BASE_URL) {
    return serverEnv.INTERNAL_BASE_URL;
  }

  const headersList = await headers();
  const host = headersList.get("host");

  if (!host) {
    return `http://localhost:${serverEnv.PORT}`;
  }

  const protocol = serverEnv.NODE_ENV === "development" ? "http" : "https";

  return `${protocol}://${host}`;
}
