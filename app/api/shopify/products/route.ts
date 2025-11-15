import { NextRequest, NextResponse } from "next/server";
import { getAllProducts, searchProducts } from "@/lib/shopify";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    let products;

    if (query) {
      products = await searchProducts(query);
    } else {
      products = await getAllProducts();
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Error al obtener productos" },
      { status: 500 }
    );
  }
}
