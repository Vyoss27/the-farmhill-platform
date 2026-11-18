import { redirect } from "next/navigation";
import { getCurrentCustomer } from "@/lib/customer-auth";
import CheckoutForm from "./CheckoutForm";

export const maxDuration = 30;

export default async function CheckoutPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect(`/store/login?next=${encodeURIComponent("/store/checkout")}`);

  return <CheckoutForm initialNama={customer.nama} initialWa={customer.wa} initialAlamat={customer.alamat ?? ""} />;
}
