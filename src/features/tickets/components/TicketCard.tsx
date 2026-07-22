import type { Ticket } from "@/features/tickets/types/ticket";

type TicketCardProps = {
  ticket: Ticket;
  onBuy: (ticketId: string) => void;
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(date));
}

export function TicketCard({ ticket, onBuy }: TicketCardProps) {
  const isSoldOut = ticket.availableQuantity === 0;

  return (
    <article className="flex flex-col rounded-lg border border-gray-200 bg-white p-6 shadow-md transition-shadow hover:shadow-lg">
      <h2 className="text-lg font-semibold text-gray-900">{ticket.eventName}</h2>

      <p className="mt-2 text-sm text-gray-600">{ticket.venue}</p>
      <p className="mt-1 text-sm text-gray-500">{formatDate(ticket.date)}</p>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-2xl font-bold text-indigo-600">
            {formatPrice(ticket.price)}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {isSoldOut
              ? "Esgotado"
              : `${ticket.availableQuantity} disponíveis`}
          </p>
        </div>

        <button
          type="button"
          disabled={isSoldOut}
          onClick={() => onBuy(ticket.id)}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
        >
          {isSoldOut ? "Esgotado" : "Comprar"}
        </button>
      </div>
    </article>
  );
}
