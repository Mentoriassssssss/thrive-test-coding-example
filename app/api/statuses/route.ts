import { NextResponse } from "next/server";
import { getStatuses } from "@/lib/db";

export async function GET() {
  try {
    const statuses = await getStatuses();
    return NextResponse.json(statuses);
  } catch (error) {
    console.error("Error fetching statuses:", error);
    return NextResponse.json({ error: "Failed to fetch statuses" }, { status: 500 });
  }
}
