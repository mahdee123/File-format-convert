"use client";

import { useCallback, useRef, useState } from "react";
import { Product } from "@/types/product";

type Props = {
  onConverted: (products: Product[]) => void;
};

export default function UploadForm({ onConverted }: Props) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const convertFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/convert", {
          method: "POST",
          body: formData,
        });

        const payload = await response.json();

        if (!response.ok) {
          throw new Error(payload.error ?? "Conversion failed.");
        }

        const products: Product[] = payload.products ?? [];
        onConverted(products);
        localStorage.setItem("convertedProducts", JSON.stringify(products));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to convert CSV.");
      } finally {
        setIsLoading(false);
      }
    },
    [onConverted]
  );

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      setIsDragging(false);
      if (!event.dataTransfer.files?.length) return;
      const file = event.dataTransfer.files[0];
      if (inputRef.current) {
        inputRef.current.files = event.dataTransfer.files;
      }
      void convertFile(file);
    },
    [convertFile]
  );

  const handleChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        void convertFile(file);
      }
    },
    [convertFile]
  );

  return (
    <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl shadow-black/40">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-lg font-semibold text-slate-50">Upload CSV</p>
          <p className="text-sm text-slate-400">Drag & drop supplier CSV and convert to POS products.</p>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
          AI-powered mapping
        </div>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
          isDragging ? "border-brand bg-brand/10" : "border-slate-800 bg-slate-900/50"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleChange}
        />
        <div className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">CSV → POS</div>
        <p className="text-lg font-medium text-slate-100">Drop your CSV here, or click to browse</p>
        <p className="text-sm text-slate-500">We process files in-memory. No data is stored.</p>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <select
          className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-200"
          defaultValue="supplier"
          disabled
        >
          <option value="supplier">Supplier → POS Product Sheet</option>
        </select>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isLoading ? "Converting..." : "Choose CSV"}
        </button>
        <p className="text-xs text-slate-500">Single conversion type for MVP.</p>
      </div>

      {error ? <p className="text-sm text-rose-400">{error}</p> : null}
    </div>
  );
}
