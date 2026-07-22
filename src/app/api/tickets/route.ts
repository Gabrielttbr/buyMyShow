import { getTickets } from "@/features/tickets/services/getTickets";
import { NextResponse } from "next/server";

export function GET() {
  const tickets = getTickets();

  return NextResponse.json(tickets);
}
