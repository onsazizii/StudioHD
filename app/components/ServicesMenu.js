"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function ServicesMenu() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const response = await fetch("/api/services");
        let data;
        try {
          data = await response.json();
        } catch {
          throw new Error("Les services n’ont pas pu être chargés.");
        }

        if (!response.ok) throw new Error(data.error || "Les services n’ont pas pu être chargés.");
        if (
          !Array.isArray(data)
          || data.some((service) => (
            !service
            || typeof service._id !== "string"
            || typeof service.nom !== "string"
            || typeof service.actif !== "boolean"
          ))
        ) {
          throw new Error("Les services sont momentanément indisponibles.");
        }

        if (active) setServices(data.filter((service) => service.actif));
      } catch (loadError) {
        if (active) setError(loadError.message || "Les services n’ont pas pu être chargés.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadServices();
    return () => {
      active = false;
    };
  }, []);

  return (
    <details className="nav-dropdown">
      <summary>Services <span aria-hidden="true">⌄</span></summary>
      <div className="nav-dropdown-menu" aria-live="polite">
        {loading && <span className="nav-menu-message" role="status">Chargement des services…</span>}
        {error && <span className="nav-menu-message nav-menu-error" role="alert">{error}</span>}
        {!loading && !error && services.length === 0 && (
          <span className="nav-menu-message">Aucun service actif n’est disponible.</span>
        )}
        {!loading && !error && services.map((service) => (
          <Link
            href={`/reservations?service=${encodeURIComponent(service._id)}`}
            key={service._id}
          >
            {service.nom}
          </Link>
        ))}
      </div>
    </details>
  );
}
