import { NextResponse } from "next/server";
import { parseCsv } from "@/lib/parseCsv";
import { aiConvertToProducts } from "@/lib/aiConvert";
import { Product } from "@/types/product";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "CSV file is required." }, { status: 400 });
    }

    const text = await file.text();
    const parsedRows = parseCsv(text);

    if (parsedRows.length === 0) {
      return NextResponse.json({ error: "CSV contained no data rows." }, { status: 400 });
    }

    const products = await aiConvertToProducts(parsedRows);

    const sanitized: Product[] = products.map((product) => ({
      ...product,
      productName: product.productName || "Untitled Product",
      category: product.category || "Uncategorized",
      status: "Active",
    }));

    return NextResponse.json({ products: sanitized });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to convert CSV." },
      { status: 500 }
    );
  }
}
