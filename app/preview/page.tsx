"use client";

import { useEffect, useState } from "react";
import DataTable from "@/components/DataTable";
import DownloadButton from "@/components/DownloadButton";
import { Product } from "@/types/product";
import Link from "next/link";

export default function PreviewPage() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("convertedProducts");
    if (!stored) return;
    try {
      const parsed = JSON.parse(stored) as Product[];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProducts(parsed);
    } catch (error) {
      console.error("Failed to parse stored products", error);
    }
  }, []);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">Preview</p>
          <h1 className="text-3xl font-bold text-white">Converted POS sheet</h1>
          <p className="text-slate-400">Review the AI-mapped data. Download once you are satisfied.</p>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-slate-800 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand"
        >
          Back to upload
        </Link>
      </header>

      <div className="flex items-center justify-end">
        <DownloadButton products={products} />
      </div>

      <DataTable products={products} />

      {!products.length ? (
        <p className="text-sm text-slate-400">
          No converted data found. Go back to the uploader, convert a CSV, then return here to preview.
        </p>
      ) : null}
    </main>
  );
}
