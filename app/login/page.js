"use client";
import { useState } from "react";

function postLoginPath(role) {
  if (role === "administrateur") return "/admin";
  const requestedPath = new URLSearchParams(window.location.search).get("next");
  if (!requestedPath) return "/reservations";
  try {
    const target = new URL(requestedPath, window.location.origin);
    if (target.origin === window.location.origin && target.pathname === "/reservations") {
      return `${target.pathname}${target.search}${target.hash}`;
    }
  } catch {
    return "/reservations";
  }
  return "/reservations";
}

export default function Login() {
  const [mode, setMode] = useState("login");
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await res.json();
    if (res.ok) location.href = postLoginPath(result.role);
    else setErr(result.error || "La connexion a échoué. Veuillez réessayer.");
  }
  return (
    <main className="page">
      <h1 style={{ marginBottom: "2rem" }}>{mode === "login" ? "Connexion" : "Créer un compte"}</h1>
      <form onSubmit={submit}>
        {mode === "register" && <><label>Nom<input name="nom" required /></label><label>Prénom<input name="prenom" required /></label><label>Téléphone<input name="telephone" /></label></>}
        <label>Adresse e-mail<input name="email" type="email" required /></label>
        <label>Mot de passe<input name="motDePasse" type="password" required /></label>
        {err && <p role="alert" style={{ marginBottom: "1rem" }}>{err}</p>}
        <button className="btn">{mode === "login" ? "Se connecter" : "Créer mon compte"}</button>
      </form>
      <p style={{ marginTop: "1.5rem" }}><a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "register" : "login"); }}>{mode === "login" ? "Pas encore de compte ? Créez-en un" : "Déjà inscrit ? Connectez-vous"}</a></p>
    </main>
  );
}
