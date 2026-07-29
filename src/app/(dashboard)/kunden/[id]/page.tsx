import { notFound } from "next/navigation";
import { getCustomerAction } from "@/actions/customers";
import { CustomerEditClient } from "./customer-edit-client";

export default async function KundeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerAction(id);
  if (!customer) notFound();
  return <CustomerEditClient customer={customer} />;
}
