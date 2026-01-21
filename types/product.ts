export type ProductStatus = "Active";

export interface Product {
  productName: string;
  sku: string;
  barcode: string;
  category: string;
  brand: string;
  costPrice: number;
  sellingPrice: number;
  stockQuantity: number;
  status: ProductStatus;
}
