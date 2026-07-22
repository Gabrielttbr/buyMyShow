"use client";

import type { Ticket } from "@/features/tickets/types/ticket";
import { TicketCard } from "@/features/tickets/components/TicketCard";

type TicketListProps = {
  tickets: Ticket[];
  onBuy?: (ticketId: string) => void;
};

export function TicketList({ tickets, onBuy }: TicketListProps) {
  const handleBuy = onBuy ?? ((ticketId: string) => {
    console.log("Comprar ingresso:", ticketId);
  });

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tickets.map((ticket) => (
        <TicketCard key={ticket.id} ticket={ticket} onBuy={handleBuy} />
      ))}
    </div>
  );
}
