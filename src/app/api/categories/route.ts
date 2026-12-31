import { NextResponse } from "next/server";
import { getFilterOptions } from "@/lib/products";

export async function GET() {
  try {
    const filters = await getFilterOptions();
    return NextResponse.json(filters);
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json(
      { error: "Failed to fetch filter options." },
      { status: 500 }
    );
  }
}
