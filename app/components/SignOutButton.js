"use client";

import { useState } from "react";

export default function SignOutButton() {
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("La déconnexion a échoué. Veuillez réessayer.");
      window.location.assign("/");
    } catch (signOutError) {
      setError(signOutError.message || "La déconnexion a échoué. Veuillez réessayer.");
      setSigningOut(false);
    }
  }

  return (
    <>
      <button className="nav-signout" type="button" onClick={signOut} disabled={signingOut}>
        {signingOut ? "Déconnexion…" : "Se déconnecter"}
      </button>
      {error && <span className="nav-signout-error" role="alert">{error}</span>}
    </>
  );
}
