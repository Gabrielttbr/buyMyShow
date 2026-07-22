import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TicketCard } from "@/features/tickets/components/TicketCard";
import type { Ticket } from "@/features/tickets/types/ticket";

const availableTicket: Ticket = {
  id: "1",
  eventName: "Rock in Rio 2026",
  venue: "Parque Olímpico, Rio de Janeiro",
  date: "2026-09-18T20:00:00",
  price: 450,
  availableQuantity: 120,
};

const soldOutTicket: Ticket = {
  ...availableTicket,
  id: "2",
  availableQuantity: 0,
};

describe("TicketCard", () => {
  it("renderiza os dados do ingresso", () => {
    render(<TicketCard ticket={availableTicket} onBuy={jest.fn()} />);

    expect(screen.getByText("Rock in Rio 2026")).toBeInTheDocument();
    expect(
      screen.getByText("Parque Olímpico, Rio de Janeiro"),
    ).toBeInTheDocument();
    expect(screen.getByText("R$ 450,00")).toBeInTheDocument();
    expect(screen.getByText("120 disponíveis")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Comprar" })).toBeEnabled();
  });

  it("desabilita o botão quando o ingresso está esgotado", () => {
    render(<TicketCard ticket={soldOutTicket} onBuy={jest.fn()} />);

    const buyButton = screen.getByRole("button", { name: "Esgotado" });

    expect(buyButton).toBeDisabled();
    expect(screen.getAllByText("Esgotado")).toHaveLength(2);
  });

  it("chama onBuy com o id do ingresso ao clicar em Comprar", async () => {
    const user = userEvent.setup();
    const onBuy = jest.fn();

    render(<TicketCard ticket={availableTicket} onBuy={onBuy} />);

    await user.click(screen.getByRole("button", { name: "Comprar" }));

    expect(onBuy).toHaveBeenCalledWith("1");
  });
});
