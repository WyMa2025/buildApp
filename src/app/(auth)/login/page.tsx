"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const result = await loginAction(formData);
    if (result.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <Card className="w-full max-w-md" title="Anmelden">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}
          <Input label="E-Mail" name="email" type="email" required autoComplete="email" />
          <Input
            label="Passwort"
            name="password"
            type="password"
            required
            autoComplete="current-password"
          />
          <Button type="submit" className="w-full" loading={loading}>
            Anmelden
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600">
          Noch kein Konto?{" "}
          <Link href="/register" className="text-primary-600 hover:underline">
            Registrieren
          </Link>
        </p>
        <p className="mt-2 text-center text-xs text-gray-400">
          Demo: demo@rechnungski.de / Demo1234!
        </p>
      </Card>
    </div>
  );
}
