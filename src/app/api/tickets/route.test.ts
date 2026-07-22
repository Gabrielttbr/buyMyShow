/**
 * @jest-environment node
 */

import { GET } from "@/app/api/tickets/route";
import { getTickets } from "@/features/tickets/services/getTickets";

jest.mock("@/features/tickets/services/getTickets");

describe("GET /api/tickets", () => {
  it("retorna status 200 com a lista de ingressos em JSON", async () => {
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

    jest.mocked(getTickets).mockReturnValue(mockTickets);

    const response = GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(mockTickets);
  });
});
