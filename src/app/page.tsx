import { mockTickets } from "@/features/tickets/data/mockTickets";
import { TicketList } from "@/features/tickets/components/TicketList";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
      <h1 className="mb-8 text-3xl font-bold text-black">
        Ingressos disponíveis
      </h1>
      <TicketList tickets={mockTickets} />
    </main>
  );
}
