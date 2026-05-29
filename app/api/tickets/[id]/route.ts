import { NextRequest, NextResponse } from "next/server";
import { updateTicketStatus, updateTicket } from "@/lib/db";
import { TicketUpdateSchema } from "@/lib/schemas";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: ticketId } = await params;
    const body = await request.json();
    
    // If only statusId is provided, just update status
    if (Object.keys(body).length === 1 && body.statusId) {
      await updateTicketStatus(ticketId, body.statusId);
      return NextResponse.json({ success: true });
    }
    
    // Otherwise, expect a full update
    const result = TicketUpdateSchema.safeParse(body);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      result.error.issues.forEach(issue => {
        fieldErrors[issue.path[0] as string] = issue.message;
      });
      return NextResponse.json({ error: "Validation failed", fieldErrors }, { status: 400 });
    }
    
    const { title, description, statusId, author } = result.data;
    const ticket = await updateTicket(ticketId, title, description, statusId, author);
    return NextResponse.json(ticket);
  } catch (error) {
    console.error("Error updating ticket:", error);
    return NextResponse.json({ error: "Failed to update ticket" }, { status: 500 });
  }
}
