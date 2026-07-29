import { notFound } from "next/navigation";
import { getReceiptAction, getCategoriesAction } from "@/actions/receipts";
import { ReceiptDetailClient } from "./receipt-detail-client";

export default async function BelegDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [receipt, categories] = await Promise.all([
    getReceiptAction(id),
    getCategoriesAction(),
  ]);

  if (!receipt) notFound();

  return <ReceiptDetailClient receipt={receipt} categories={categories} />;
}
