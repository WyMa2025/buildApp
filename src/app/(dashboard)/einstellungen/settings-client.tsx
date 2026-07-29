"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateCompanyProfileAction,
  deleteAccountAction,
} from "@/actions/settings";
import { createCategoryAction as createReceiptCategory } from "@/actions/receipts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { signOut } from "next-auth/react";

interface SettingsClientProps {
  profile: {
    companyName: string;
    firstName: string | null;
    lastName: string | null;
    street: string | null;
    postalCode: string | null;
    city: string | null;
    country: string;
    phone: string | null;
    email: string | null;
    website: string | null;
    taxNumber: string | null;
    vatId: string | null;
    iban: string | null;
    bic: string | null;
    bankName: string | null;
    defaultPaymentTermDays: number;
    defaultVatRate: { toString(): string };
    invoicePrefix: string;
    kleinunternehmerHint: boolean;
  } | null;
  categories: Array<{ id: string; name: string; isDefault: boolean }>;
}

export function SettingsClient({ profile, categories }: SettingsClientProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  async function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const result = await updateCompanyProfileAction(formData);
    if (result.error) addToast(result.error, "error");
    else {
      addToast("Profil gespeichert", "success");
      router.refresh();
    }
    setLoading(false);
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategory.trim()) return;
    const formData = new FormData();
    formData.append("name", newCategory);
    const result = await createReceiptCategory(formData);
    if (result.error) addToast(result.error, "error");
    else {
      addToast("Kategorie erstellt", "success");
      setNewCategory("");
      router.refresh();
    }
  }

  async function handleDeleteAccount() {
    setLoading(true);
    const formData = new FormData();
    formData.append("confirm", "LOESCHEN");
    const result = await deleteAccountAction(formData);
    if (result.error) {
      addToast(result.error, "error");
      setLoading(false);
    } else {
      await signOut({ redirectTo: "/" });
    }
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Einstellungen</h1>
        <p className="text-gray-600 mt-1">Unternehmensprofil und Kategorien</p>
      </div>

      <Card title="Unternehmensprofil">
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Firmenname" name="companyName" defaultValue={profile?.companyName ?? ""} required />
            <Input label="Vorname" name="firstName" defaultValue={profile?.firstName ?? ""} />
            <Input label="Nachname" name="lastName" defaultValue={profile?.lastName ?? ""} />
            <Input label="Straße" name="street" defaultValue={profile?.street ?? ""} />
            <Input label="PLZ" name="postalCode" defaultValue={profile?.postalCode ?? ""} />
            <Input label="Ort" name="city" defaultValue={profile?.city ?? ""} />
            <Input label="Land" name="country" defaultValue={profile?.country ?? "Deutschland"} />
            <Input label="Telefon" name="phone" defaultValue={profile?.phone ?? ""} />
            <Input label="E-Mail" name="email" type="email" defaultValue={profile?.email ?? ""} />
            <Input label="Website" name="website" defaultValue={profile?.website ?? ""} />
            <Input label="Steuernummer" name="taxNumber" defaultValue={profile?.taxNumber ?? ""} />
            <Input label="USt-IdNr." name="vatId" defaultValue={profile?.vatId ?? ""} />
            <Input label="IBAN" name="iban" defaultValue={profile?.iban ?? ""} />
            <Input label="BIC" name="bic" defaultValue={profile?.bic ?? ""} />
            <Input label="Bankname" name="bankName" defaultValue={profile?.bankName ?? ""} />
            <Input label="Zahlungsziel (Tage)" name="defaultPaymentTermDays" type="number" defaultValue={profile?.defaultPaymentTermDays ?? 14} />
            <Input label="Standard-MwSt. (%)" name="defaultVatRate" type="number" defaultValue={profile?.defaultVatRate?.toString() ?? "19"} />
            <Input label="Rechnungspräfix" name="invoicePrefix" defaultValue={profile?.invoicePrefix ?? "RE"} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="kleinunternehmerHint"
              defaultChecked={profile?.kleinunternehmerHint ?? false}
            />
            Kleinunternehmer-Hinweis (§ 19 UStG) standardmäßig aktivieren
          </label>
          <Button type="submit" loading={loading}>
            Profil speichern
          </Button>
        </form>
      </Card>

      <Card title="Kategorien">
        <ul className="space-y-1 mb-4">
          {categories.map((c) => (
            <li key={c.id} className="text-sm flex items-center gap-2">
              {c.name}
              {c.isDefault && (
                <span className="text-xs bg-gray-100 px-2 py-0.5 rounded">Standard</span>
              )}
            </li>
          ))}
        </ul>
        <form onSubmit={handleAddCategory} className="flex gap-2">
          <Input
            placeholder="Neue Kategorie"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          />
          <Button type="submit">Hinzufügen</Button>
        </form>
      </Card>

      <Card title="Konto löschen">
        <p className="text-sm text-gray-600 mb-4">
          Alle Ihre Daten und hochgeladenen Dokumente werden unwiderruflich gelöscht.
        </p>
        <Button variant="danger" onClick={() => setShowDelete(true)}>
          Konto löschen
        </Button>
      </Card>

      <ConfirmDialog
        open={showDelete}
        title="Konto endgültig löschen"
        message='Geben Sie im nächsten Schritt "LOESCHEN" ein. Diese Aktion kann nicht rückgängig gemacht werden.'
        confirmLabel="Weiter"
        onConfirm={async () => {
          setShowDelete(false);
          setLoading(true);
          const formData = new FormData();
          formData.append("confirm", "LOESCHEN");
          await handleDeleteAccount();
        }}
        onCancel={() => setShowDelete(false)}
        loading={loading}
      />
    </div>
  );
}
