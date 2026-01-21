"use client";

import { useState } from "react";
import UploadForm from "@/components/UploadForm";
import DataTable from "@/components/DataTable";
import DownloadButton from "@/components/DownloadButton";
import { Product } from "@/types/product";
import Link from "next/link";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12">
      <header className="flex flex-col gap-2">
        <p className="text-sm text-slate-400">AI CSV → POS Conversion</p>
        <h1 className="text-3xl font-bold text-white md:text-4xl">Transform supplier CSVs into POS-ready sheets</h1>
        <p className="text-slate-400">
          Upload a CSV, let AI map supplier fields to your POS schema, preview the cleaned data, then download the
          converted sheet.
        </p>
      </header>

      <UploadForm onConverted={setProducts} />

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-100">Preview</p>
            <p className="text-sm text-slate-400">Scroll to inspect the converted products before downloading.</p>
          </div>
          <div className="flex items-center gap-3">
            <DownloadButton products={products} />
            <Link
              href="/preview"
              className="rounded-lg border border-slate-800 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-brand hover:text-brand"
            >
              Open preview page
            </Link>
          </div>
        </div>
        <DataTable products={products} />
      </section>
    </main>
  );
}
