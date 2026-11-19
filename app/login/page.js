"use client";
import { useState } from "react";
export default function Login() {
  const [mode, setMode] = useState("login");
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    const res = await fetch(`/api/auth/${mode}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await res.json();
    if (res.ok) location.href = result.role === "administrateur" ? "/admin" : "/reservations";
    else setErr(result.error || "Sign in could not be completed.");
  }
  return (
    <main className="page">
      <h1 style={{ marginBottom: "2rem" }}>{mode === "login" ? "Sign in" : "Create account"}</h1>
      <form onSubmit={submit}>
        {mode === "register" && <><label>Last name<input name="nom" required /></label><label>First name<input name="prenom" required /></label><label>Phone<input name="telephone" /></label></>}
        <label>Email<input name="email" type="email" required /></label>
        <label>Password<input name="motDePasse" type="password" required /></label>
        {err && <p role="alert" style={{ marginBottom: "1rem" }}>{err}</p>}
        <button className="btn">{mode === "login" ? "Sign in" : "Create account"}</button>
      </form>
      <p style={{ marginTop: "1.5rem" }}><a href="#" onClick={(e) => { e.preventDefault(); setMode(mode === "login" ? "register" : "login"); }}>{mode === "login" ? "No account yet? Create one" : "Already registered? Sign in"}</a></p>
    </main>
  );
}
