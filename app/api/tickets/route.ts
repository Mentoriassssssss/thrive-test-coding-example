import { NextRequest, NextResponse } from "next/server";
import { getTickets, addTicket, getTicketByTitle } from "@/lib/db";
import { TicketSchema } from "@/lib/schemas";

export async function GET(request: NextRequest) {
  try {
    const customerId = request.nextUrl.searchParams.get("customerId");
    if (!customerId) {
      return NextResponse.json({ error: "customerId is required" }, { status: 400 });
    }
    const tickets = await getTickets(customerId);
    return NextResponse.json(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json({ error: "Failed to fetch tickets" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const result = TicketSchema.safeParse(body);
    
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });
      return NextResponse.json({ error: "Validation failed", fieldErrors }, { status: 400 });
    }
    
    const { customerId, title, description, statusId, author } = result.data;

    const existingTicket = await getTicketByTitle(customerId, title);
    if (existingTicket) {
      return NextResponse.json({ 
        error: "Validation failed", 
        fieldErrors: { title: "A ticket with this title already exists" } 
      }, { status: 400 });
    }
    
    const newTicket = await addTicket(customerId, title, description, statusId, author);
    return NextResponse.json(newTicket, { status: 201 });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return NextResponse.json({ error: "Failed to create ticket" }, { status: 500 });
  }
}
