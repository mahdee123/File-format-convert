"use client";

import { Product } from "@/types/product";

type Props = {
  products: Product[];
};

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function DataTable({ products }: Props) {
  if (!products.length) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-sm text-slate-400">
        No data yet. Upload a CSV to preview the converted POS sheet.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 shadow-lg shadow-black/30">
      <div className="max-h-[460px] overflow-auto">
        <table className="min-w-full text-left text-sm text-slate-200">
          <thead className="sticky top-0 bg-slate-900 text-xs uppercase tracking-wide text-slate-400">
            <tr>
              {[
                "Product Name",
                "SKU",
                "Barcode",
                "Category",
                "Brand",
                "Cost",
                "Selling",
                "Stock",
                "Status",
              ].map((header) => (
                <th key={header} className="px-4 py-3 font-semibold">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {products.map((product, idx) => (
              <tr key={`${product.sku}-${idx}`} className="hover:bg-slate-800/40">
                <td className="px-4 py-3 font-medium text-slate-100">{product.productName}</td>
                <td className="px-4 py-3 text-xs text-slate-300">{product.sku}</td>
                <td className="px-4 py-3 text-xs text-slate-300">{product.barcode}</td>
                <td className="px-4 py-3">{product.category}</td>
                <td className="px-4 py-3">{product.brand}</td>
                <td className="px-4 py-3 text-emerald-300">{currency.format(product.costPrice)}</td>
                <td className="px-4 py-3 text-amber-300">{currency.format(product.sellingPrice)}</td>
                <td className="px-4 py-3">{product.stockQuantity}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-300">
                    {product.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
