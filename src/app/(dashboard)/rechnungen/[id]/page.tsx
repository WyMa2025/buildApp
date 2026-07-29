import { notFound } from "next/navigation";
import { getInvoiceAction } from "@/actions/invoices";
import { InvoiceDetailClient } from "./invoice-detail-client";

export default async function RechnungDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await getInvoiceAction(id);
  if (!invoice) notFound();
  return <InvoiceDetailClient invoice={invoice} />;
}
