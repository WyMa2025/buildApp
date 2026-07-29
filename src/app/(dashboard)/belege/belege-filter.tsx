"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface Category {
  id: string;
  name: string;
}

export function BelegeFilter({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  function updateFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/belege?${params.toString()}`);
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
      <Input
        label="Suche"
        placeholder="Lieferant, Rechnungsnr."
        defaultValue={searchParams.get("search") ?? ""}
        onBlur={(e) => updateFilter("search", e.target.value)}
      />
      <Select
        label="Status"
        options={[
          { value: "", label: "Alle" },
          { value: "UPLOADED", label: "Hochgeladen" },
          { value: "ANALYZING", label: "Wird analysiert" },
          { value: "ANALYSIS_COMPLETE", label: "Analyse abgeschlossen" },
          { value: "MANUAL_REVIEW", label: "Manuelle Prüfung" },
          { value: "CONFIRMED", label: "Bestätigt" },
          { value: "ERROR", label: "Fehler" },
        ]}
        defaultValue={searchParams.get("status") ?? ""}
        onChange={(e) => updateFilter("status", e.target.value)}
      />
      <Select
        label="Kategorie"
        options={[
          { value: "", label: "Alle" },
          ...categories.map((c) => ({ value: c.id, label: c.name })),
        ]}
        defaultValue={searchParams.get("categoryId") ?? ""}
        onChange={(e) => updateFilter("categoryId", e.target.value)}
      />
      <Input
        label="Von"
        type="date"
        defaultValue={searchParams.get("dateFrom") ?? ""}
        onBlur={(e) => updateFilter("dateFrom", e.target.value)}
      />
      <Input
        label="Bis"
        type="date"
        defaultValue={searchParams.get("dateTo") ?? ""}
        onBlur={(e) => updateFilter("dateTo", e.target.value)}
      />
    </div>
  );
}
