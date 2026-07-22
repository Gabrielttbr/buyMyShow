import type { Ticket } from "@/features/tickets/types/ticket";
import { getBaseUrl } from "@/shared/utils/getBaseUrl";

export async function fetchTickets(): Promise<Ticket[]> {
  const baseUrl = await getBaseUrl();
  const response = await fetch(`${baseUrl}/api/tickets`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Falha ao buscar ingressos");
  }

  return response.json();
}
