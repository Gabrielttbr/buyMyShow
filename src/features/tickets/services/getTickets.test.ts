import { getTickets } from "@/features/tickets/services/getTickets";
import { findAllTickets } from "@/features/tickets/repositories/ticketsRepository";

jest.mock("@/features/tickets/repositories/ticketsRepository");

describe("getTickets", () => {
  it("retorna a lista de ingressos do repositório", () => {
    const mockTickets = [
      {
        id: "1",
        eventName: "Rock in Rio 2026",
        venue: "Parque Olímpico, Rio de Janeiro",
        date: "2026-09-18T20:00:00",
        price: 450,
        availableQuantity: 120,
      },
    ];

    jest.mocked(findAllTickets).mockReturnValue(mockTickets);

    const tickets = getTickets();

    expect(findAllTickets).toHaveBeenCalled();
    expect(tickets).toEqual(mockTickets);
  });
});
