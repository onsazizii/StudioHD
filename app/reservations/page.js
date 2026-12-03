import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import ReservationsClient from "./ReservationsClient";

export const metadata = {
  title: "Réserver une séance — StudioHD",
};

export default async function ReservationsPage({ searchParams }) {
  const session = await getSession();
  if (session?.role === "administrateur") redirect("/admin");
  if (session?.role !== "client") {
    const nextParams = new URLSearchParams();
    if (typeof searchParams?.pack === "string") nextParams.set("pack", searchParams.pack);
    if (typeof searchParams?.service === "string") nextParams.set("service", searchParams.service);
    const query = nextParams.toString();
    const next = query ? `/reservations?${query}` : "/reservations";
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  return <ReservationsClient canBook />;
}
