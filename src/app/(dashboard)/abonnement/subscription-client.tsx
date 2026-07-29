"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mockCheckoutAction } from "@/actions/subscription";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { formatCurrencyDE } from "@/lib/format/german";

interface Plan {
  id: string;
  slug: string;
  name: string;
  priceMonthly: { toString(): string };
  maxDocumentsPerMonth: number | null;
  maxInvoicesPerMonth: number | null;
  advancedExports: boolean;
}

interface SubscriptionInfo {
  subscription: {
    plan: Plan;
    status: string;
    currentPeriodEnd: Date;
  } | null;
  plans: Plan[];
  usage: {
    documents: number;
    invoices: number;
    maxDocuments: number | null;
    maxInvoices: number | null;
  };
}

export function SubscriptionClient({ info }: { info: SubscriptionInfo }) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleCheckout(slug: string) {
    setLoading(slug);
    const result = await mockCheckoutAction(slug);
    if (result.error) addToast(result.error, "error");
    else {
      addToast(result.message ?? "Tarif aktiviert", "success");
      router.refresh();
    }
    setLoading(null);
  }

  const currentPlan = info.subscription?.plan;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Abonnement</h1>
        <p className="text-gray-600 mt-1">
          Aktueller Tarif: {currentPlan?.name ?? "Starter"}
        </p>
      </div>

      <Card title="Nutzung diesen Monat">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">Dokumente</p>
            <p className="text-xl font-bold">
              {info.usage.documents}
              {info.usage.maxDocuments !== null && ` / ${info.usage.maxDocuments}`}
            </p>
            {info.usage.maxDocuments !== null && (
              <div className="mt-2 h-2 bg-gray-200 rounded-full">
                <div
                  className="h-2 bg-primary-600 rounded-full"
                  style={{
                    width: `${Math.min(100, (info.usage.documents / info.usage.maxDocuments) * 100)}%`,
                  }}
                />
              </div>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500">Rechnungen</p>
            <p className="text-xl font-bold">
              {info.usage.invoices}
              {info.usage.maxInvoices !== null && ` / ${info.usage.maxInvoices}`}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid md:grid-cols-3 gap-6">
        {info.plans.map((plan) => {
          const isCurrent = currentPlan?.slug === plan.slug;
          return (
            <Card
              key={plan.id}
              className={`relative ${isCurrent ? "ring-2 ring-primary-600" : ""}`}
            >
              {isCurrent && (
                <span className="absolute -top-3 left-4 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                  Aktuell
                </span>
              )}
              <h3 className="text-lg font-bold">{plan.name}</h3>
              <p className="text-3xl font-bold mt-2">
                {formatCurrencyDE(Number(plan.priceMonthly))}
                <span className="text-sm font-normal text-gray-500"> / Monat</span>
              </p>
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                <li>
                  {plan.maxDocumentsPerMonth === null
                    ? "∞ Dokumente"
                    : `${plan.maxDocumentsPerMonth} Dokumente`}{" "}
                  / Monat
                </li>
                <li>
                  {plan.maxInvoicesPerMonth === null
                    ? "∞ Rechnungen"
                    : `${plan.maxInvoicesPerMonth} Rechnungen`}{" "}
                  / Monat
                </li>
                {plan.advancedExports && <li>Erweiterte Exporte</li>}
              </ul>
              {!isCurrent && (
                <Button
                  className="w-full mt-6"
                  onClick={() => handleCheckout(plan.slug)}
                  loading={loading === plan.slug}
                >
                  Tarif wählen (Mock)
                </Button>
              )}
            </Card>
          );
        })}
      </div>

      <p className="text-xs text-gray-500">
        Mock-Checkout ohne echte Zahlung. Die Zahlungslogik kann später durch Stripe ersetzt werden.
      </p>
    </div>
  );
}
