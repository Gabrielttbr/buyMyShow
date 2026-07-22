import { findAllTickets } from "@/features/tickets/repositories/ticketsRepository";
import type { Ticket } from "@/features/tickets/types/ticket";

export function getTickets(): Ticket[] {
  return findAllTickets();
}
