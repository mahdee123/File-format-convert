import OpenAI from "openai";
import { Product } from "@/types/product";
import { RawRow } from "@/lib/parseCsv";

const SYSTEM_PROMPT = `You are a data transformation assistant.
Convert supplier CSV data into POS product format.
Rules:
- Infer column meanings intelligently.
- Map supplier fields to POS product fields.
- Generate SKU if missing (concise, uppercase, hyphenated words; no spaces).
- Calculate selling price as cost price * 1.3 if no selling price is present.
- Normalize category names to title case.
- Clean text and numeric values.
- Stock quantity must be an integer.
- Status is always "Active".
Return ONLY a valid JSON array with objects containing exactly:
productName, sku, barcode, category, brand, costPrice, sellingPrice, stockQuantity, status.`;

function getClient() {
  const apiKey = process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("Missing API key: set GROQ_API_KEY or OPENAI_API_KEY in .env.local.");
  }

  const isGroq = Boolean(process.env.GROQ_API_KEY);
  return new OpenAI({
    apiKey,
    baseURL: isGroq ? "https://api.groq.com/openai/v1" : undefined,
  });
}

function normalizeProduct(input: any): Product {
  return {
    productName: String(input.productName ?? "").trim(),
    sku: String(input.sku ?? "").trim() || crypto.randomUUID().slice(0, 8).toUpperCase(),
    barcode: String(input.barcode ?? "").trim(),
    category: String(input.category ?? "Uncategorized").trim(),
    brand: String(input.brand ?? "").trim(),
    costPrice: Number.parseFloat(input.costPrice ?? input.cost ?? 0) || 0,
    sellingPrice: Number.parseFloat(input.sellingPrice ?? input.price ?? 0) || 0,
    stockQuantity: Number.isFinite(Number(input.stockQuantity))
      ? Math.max(0, Math.trunc(Number(input.stockQuantity)))
      : 0,
    status: "Active",
  };
}

export async function aiConvertToProducts(rows: RawRow[]): Promise<Product[]> {
  const client = getClient();

  const serialized = JSON.stringify(rows).slice(0, 12000);

  const model = process.env.OPENAI_MODEL || (process.env.GROQ_API_KEY ? "llama-3.3-70b-versatile" : "gpt-4o-mini");

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.2,
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: `Source data as JSON array:\n${serialized}\nReturn only the JSON array.`,
      },
    ],
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error("AI response was empty.");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch (error) {
    throw new Error("AI response was not valid JSON.");
  }

  if (!Array.isArray(parsed)) {
    throw new Error("AI response was not a JSON array.");
  }

  const normalized = parsed.map(normalizeProduct);

  normalized.forEach((product) => {
    if (!product.sellingPrice) {
      product.sellingPrice = Number((product.costPrice * 1.3).toFixed(2));
    }
    if (!product.sku) {
      product.sku = crypto.randomUUID().slice(0, 8).toUpperCase();
    }
  });

  return normalized;
}
