import "server-only";

import { getServerEnv } from "@/lib/env/server";

export function getDatabaseUrl(): string {
  const { DATABASE_URL } = getServerEnv();

  if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured");
  }

  return DATABASE_URL;
}
