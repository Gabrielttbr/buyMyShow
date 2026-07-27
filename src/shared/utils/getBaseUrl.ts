import { headers } from "next/headers";

export async function getBaseUrl(): Promise<string> {
  if (process.env.INTERNAL_BASE_URL) {
    return process.env.INTERNAL_BASE_URL;
  }

  const headersList = await headers();
  const host = headersList.get("host");

  if (!host) {
    return `http://localhost:${process.env.PORT ?? 3000}`;
  }

  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";

  return `${protocol}://${host}`;
}
