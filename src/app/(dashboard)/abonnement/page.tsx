import { getSubscriptionInfoAction } from "@/actions/subscription";
import { SubscriptionClient } from "./subscription-client";

export default async function AbonnementPage() {
  const info = await getSubscriptionInfoAction();
  return <SubscriptionClient info={info} />;
}
