import Papa from "papaparse";
import { Product } from "@/types/product";

export function generateCsv(products: Product[]): string {
  return Papa.unparse(products, {
    columns: [
      "productName",
      "sku",
      "barcode",
      "category",
      "brand",
      "costPrice",
      "sellingPrice",
      "stockQuantity",
      "status",
    ],
  });
}
