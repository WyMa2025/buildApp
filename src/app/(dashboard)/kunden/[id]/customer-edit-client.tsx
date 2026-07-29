"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { updateCustomerAction, deleteCustomerAction } from "@/actions/customers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

interface CustomerEditProps {
  customer: {
    id: string;
    customerNumber: string;
    companyName: string;
    contactPerson: string | null;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    country: string;
    email: string | null;
    phone: string | null;
    vatId: string | null;
    notes: string | null;
  };
}

export function CustomerEditClient({ customer }: CustomerEditProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await updateCustomerAction(customer.id, formData);
    if (result.error) addToast(result.error, "error");
    else {
      addToast("Kunde aktualisiert", "success");
      router.refresh();
    }
    setLoading(false);
  }

  async function handleDelete() {
    setLoading(true);
    const result = await deleteCustomerAction(customer.id);
    if (result.error) {
      addToast(result.error, "error");
      setLoading(false);
    } else {
      addToast("Kunde gelöscht", "success");
      router.push("/kunden");
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <Link href="/kunden" className="text-sm text-primary-600 hover:underline">
            ← Zurück
          </Link>
          <h1 className="text-2xl font-bold mt-2">{customer.companyName}</h1>
        </div>
        <Button variant="danger" onClick={() => setShowDelete(true)}>
          Löschen
        </Button>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Kundennummer" name="customerNumber" defaultValue={customer.customerNumber} required />
            <Input label="Firmenname" name="companyName" defaultValue={customer.companyName} required />
            <Input label="Ansprechpartner" name="contactPerson" defaultValue={customer.contactPerson ?? ""} />
            <Input label="Straße" name="street" defaultValue={customer.street ?? ""} />
            <Input label="PLZ" name="postalCode" defaultValue={customer.postalCode ?? ""} />
            <Input label="Ort" name="city" defaultValue={customer.city ?? ""} />
            <Input label="Land" name="country" defaultValue={customer.country} />
            <Input label="E-Mail" name="email" type="email" defaultValue={customer.email ?? ""} />
            <Input label="Telefon" name="phone" defaultValue={customer.phone ?? ""} />
            <Input label="USt-IdNr." name="vatId" defaultValue={customer.vatId ?? ""} />
          </div>
          <Input label="Notizen" name="notes" defaultValue={customer.notes ?? ""} />
          <Button type="submit" loading={loading}>
            Speichern
          </Button>
        </form>
      </Card>
      <ConfirmDialog
        open={showDelete}
        title="Kunde löschen"
        message="Möchten Sie diesen Kunden wirklich löschen?"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
        loading={loading}
      />
    </div>
  );
}
