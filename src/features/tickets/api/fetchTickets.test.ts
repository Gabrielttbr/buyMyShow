import { fetchTickets } from "@/features/tickets/api/fetchTickets";
import { getBaseUrl } from "@/shared/utils/getBaseUrl";

jest.mock("@/shared/utils/getBaseUrl");

describe("fetchTickets", () => {
  it("retorna ingressos quando a API responde com sucesso", async () => {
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

    jest.mocked(getBaseUrl).mockResolvedValue("http://localhost:3000");
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockTickets,
    });

    const tickets = await fetchTickets();

    expect(fetch).toHaveBeenCalledWith("http://localhost:3000/api/tickets", {
      cache: "no-store",
    });
    expect(tickets).toEqual(mockTickets);
  });

  it("lança erro quando a API responde com falha", async () => {
    jest.mocked(getBaseUrl).mockResolvedValue("http://localhost:3000");
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
    });

    await expect(fetchTickets()).rejects.toThrow("Falha ao buscar ingressos");
  });
});
