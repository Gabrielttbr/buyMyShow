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
  {
    id: "3",
    eventName: "Coldplay - Music of the Spheres",
    venue: "Allianz Parque, São Paulo",
    date: "2026-04-10T21:00:00",
    price: 520,
    availableQuantity: 0,
  },
  {
    id: "4",
    eventName: "Festival de Inverno de Garanhuns",
    venue: "Parque Euclides Dourado, Garanhuns",
    date: "2026-07-15T18:00:00",
    price: 150,
    availableQuantity: 200,
  },
  {
    id: "5",
    eventName: "Anitta - Funk Generation Tour",
    venue: "Jeunesse Arena, Rio de Janeiro",
    date: "2026-05-22T20:30:00",
    price: 290,
    availableQuantity: 45,
  },
  {
    id: "6",
    eventName: "Stand Up Comedy Night",
    venue: "Teatro Bradesco, São Paulo",
    date: "2026-06-05T19:00:00",
    price: 80,
    availableQuantity: 30,
  },
];

export function findAllTickets(): Ticket[] {
  return tickets;
}
