import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminWorkspace from "./AdminWorkspace";

export const metadata = {
  title: "Studio management — StudioHD",
};

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "administrateur") redirect("/");

  return (
    <main className="admin-page">
      <header className="admin-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> Studio management</p>
        <h1>Everything<br /><span>in its place.</span></h1>
        <p>Manage your clients, services, galleries, reservations, pricing, and session packs.</p>
      </header>
      <AdminWorkspace />
    </main>
  );
}
