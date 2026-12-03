import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminWorkspace from "./AdminWorkspace";

export const metadata = {
  title: "Administration du studio — StudioHD",
};

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "administrateur") redirect("/");

  return (
    <main className="admin-page">
      <header className="admin-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> Administration du studio</p>
        <h1>Tout est<br /><span>à sa place.</span></h1>
        <p>Gérez vos clients, services, galeries, réservations, tarifs et formules.</p>
      </header>
      <AdminWorkspace />
    </main>
  );
}
