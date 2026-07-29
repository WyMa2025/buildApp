"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createCustomerAction } from "@/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function NeuerKundePage() {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const result = await createCustomerAction(formData);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      addToast("Kunde angelegt", "success");
      router.push("/kunden");
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/kunden" className="text-sm text-primary-600 hover:underline">
          ← Zurück
        </Link>
        <h1 className="text-2xl font-bold mt-2">Neuer Kunde</h1>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Kundennummer" name="customerNumber" required />
            <Input label="Firmenname" name="companyName" required />
            <Input label="Ansprechpartner" name="contactPerson" />
            <Input label="Straße" name="street" />
            <Input label="PLZ" name="postalCode" />
            <Input label="Ort" name="city" />
            <Input label="Land" name="country" defaultValue="Deutschland" />
            <Input label="E-Mail" name="email" type="email" />
            <Input label="Telefon" name="phone" />
            <Input label="USt-IdNr." name="vatId" />
          </div>
          <Input label="Notizen" name="notes" />
          <Button type="submit" loading={loading}>
            Kunde speichern
          </Button>
        </form>
      </Card>
    </div>
  );
}
