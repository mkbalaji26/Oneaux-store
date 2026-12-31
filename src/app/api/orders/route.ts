import { NextResponse } from "next/server";
import { getRecentOrders } from "@/lib/products";

export async function GET() {
  try {
    const orders = await getRecentOrders(20);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}
