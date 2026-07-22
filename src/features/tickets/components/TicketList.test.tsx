import { render, screen } from "@testing-library/react";
import { TicketList } from "@/features/tickets/components/TicketList";
import type { Ticket } from "@/features/tickets/types/ticket";

const tickets: Ticket[] = [
  {
    id: "1",
    eventName: "Rock in Rio 2026",
    venue: "Parque Olímpico, Rio de Janeiro",
    date: "2026-09-18T20:00:00",
    price: 450,
    availableQuantity: 120,
  },
  {
    id: "2",
    eventName: "Lollapalooza Brasil",
    venue: "Autódromo de Interlagos, São Paulo",
    date: "2026-03-28T14:00:00",
    price: 380,
    availableQuantity: 85,
  },
];

describe("TicketList", () => {
  it("renderiza um card para cada ingresso da lista", () => {
    render(<TicketList tickets={tickets} />);

    expect(screen.getByText("Rock in Rio 2026")).toBeInTheDocument();
    expect(screen.getByText("Lollapalooza Brasil")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Comprar" })).toHaveLength(2);
  });
});
