"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";

export default function SuggestedPacks() {
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadPacks() {
      try {
        const response = await fetch("/api/packs");
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Les formules n’ont pas pu être chargées.");
        if (!Array.isArray(data)) throw new Error("Les formules sont momentanément indisponibles.");
        if (active) setPacks(data);
      } catch (loadError) {
        if (active) setError(loadError.message || "Les formules n’ont pas pu être chargées.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPacks();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="suggested-packs" aria-live="polite">
      {loading && <p className="booking-help">Chargement des formules suggérées…</p>}
      {error && <p className="booking-message booking-error" role="alert">{error}</p>}
      {!loading && !error && packs.length === 0 && (
        <p className="booking-help">Les formules sont en préparation. Revenez bientôt.</p>
      )}
      {!loading && !error && packs.length > 0 && (
        <div className="pack-list">
          {packs.map((pack, index) => (
            <article className="pack-card" key={pack._id}>
              <span className="pack-card-number">{String(index + 1).padStart(2, "0")}</span>
              <h3>{pack.nom}</h3>
              {pack.description && <p className="pack-card-description">{pack.description}</p>}
              {pack.options?.length > 0 && (
                <ul>
                  {pack.options.map((option) => (
                    <li key={option._id}>
                      {option.nom} <span>+{formatCurrency(option.prixSupplementaire)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="pack-card-footer">
                <strong>{formatCurrency(pack.prix)}</strong>
                <Link href={`/reservations?pack=${encodeURIComponent(pack._id)}`}>
                  Choisir cette formule <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
