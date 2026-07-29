"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const result = await registerAction(formData);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-8">
      <Card className="w-full max-w-md" title="Registrieren">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}
          <Input label="Name" name="name" required autoComplete="name" />
          <Input label="Firmenname" name="companyName" required />
          <Input label="E-Mail" name="email" type="email" required autoComplete="email" />
          <Input
            label="Passwort"
            name="password"
            type="password"
            required
            autoComplete="new-password"
          />
          <p className="text-xs text-gray-500">
            Mindestens 8 Zeichen, ein Großbuchstabe und eine Zahl.
          </p>
          <Button type="submit" className="w-full" loading={loading}>
            Konto erstellen
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Bereits registriert?{" "}
          <Link href="/login" className="text-primary-600 hover:underline">
            Anmelden
          </Link>
        </p>
      </Card>
    </div>
  );
}
