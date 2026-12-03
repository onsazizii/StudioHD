"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";

const emptyOption = {
  nom: "",
  description: "",
  prixSupplementaire: "",
  serviceIds: [],
  packIds: [],
};

async function readJson(response, message) {
  try {
    return await response.json();
  } catch {
    throw new Error(message);
  }
}

export default function AdminOptions() {
  const [options, setOptions] = useState([]);
  const [services, setServices] = useState([]);
  const [packs, setPacks] = useState([]);
  const [form, setForm] = useState(emptyOption);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadOptions() {
    setError("");
    try {
      const responses = await Promise.all([
        fetch("/api/options"),
        fetch("/api/services"),
        fetch("/api/packs"),
      ]);
      const results = await Promise.all(responses.map((response) => readJson(response, "Les options n’ont pas pu être chargées.")));
      const failedIndex = responses.findIndex((response) => !response.ok);
      if (failedIndex >= 0) throw new Error(results[failedIndex].error || "Les options n’ont pas pu être chargées.");
      if (results.some((result) => !Array.isArray(result))) throw new Error("La réponse des options est invalide.");
      setOptions(results[0]);
      setServices(results[1]);
      setPacks(results[2]);
    } catch (loadError) {
      setError(loadError.message || "Les options n’ont pas pu être chargées.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOptions();
  }, []);

  function toggleAssociation(field, id) {
    setForm((current) => ({
      ...current,
      [field]: current[field].includes(id)
        ? current[field].filter((currentId) => currentId !== id)
        : [...current[field], id],
    }));
  }

  async function saveOption(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editingId ? `/api/options/${encodeURIComponent(editingId)}` : "/api/options",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const result = await readJson(response, "L’option n’a pas pu être enregistrée.");
      if (!response.ok) throw new Error(result.error || "L’option n’a pas pu être enregistrée.");
      setNotice(editingId ? `L’option « ${result.nom} » a été mise à jour.` : `L’option « ${result.nom} » a été créée.`);
      setForm(emptyOption);
      setEditingId("");
      await loadOptions();
    } catch (saveError) {
      setError(saveError.message || "L’option n’a pas pu être enregistrée.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(option) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/options/${encodeURIComponent(option._id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actif: !option.actif }),
      });
      const result = await readJson(response, "Le statut de l’option n’a pas pu être modifié.");
      if (!response.ok) throw new Error(result.error || "Le statut de l’option n’a pas pu être modifié.");
      setNotice(`L’option « ${result.nom} » est maintenant ${result.actif ? "active" : "inactive"}.`);
      await loadOptions();
    } catch (updateError) {
      setError(updateError.message || "Le statut de l’option n’a pas pu être modifié.");
    }
  }

  function editOption(option) {
    setEditingId(option._id);
    setForm({
      nom: option.nom,
      description: option.description || "",
      prixSupplementaire: String(option.prixSupplementaire),
      serviceIds: option.services.map((service) => service._id),
      packIds: option.packs.map((pack) => pack._id),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="admin-content">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">{editingId ? "Modifier l’option" : "Catalogue des options"}</p>
            <h2>{editingId ? "Modifier une option" : "Ajouter une option"}</h2>
          </div>
          <span className="admin-panel-index">06</span>
        </div>
        <form className="admin-pack-form" onSubmit={saveOption}>
          <label htmlFor="option-name">Nom de l’option</label>
          <input
            id="option-name"
            value={form.nom}
            maxLength={100}
            onChange={(event) => setForm({ ...form, nom: event.target.value })}
            required
          />
          <label htmlFor="option-description">Description</label>
          <textarea
            id="option-description"
            value={form.description}
            maxLength={1000}
            rows={2}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
          />
          <label htmlFor="option-price">Prix supplémentaire (TND)</label>
          <input
            id="option-price"
            type="number"
            min="0"
            step="0.01"
            value={form.prixSupplementaire}
            onChange={(event) => setForm({ ...form, prixSupplementaire: event.target.value })}
            required
          />

          <fieldset className="admin-options admin-option-scopes">
            <legend>
              <span>Disponible pour ces services</span>
              <span className="admin-scope-summary">
                {!services.length
                  ? "Aucun service"
                  : form.serviceIds.length
                    ? `${form.serviceIds.length} sélection${form.serviceIds.length === 1 ? "" : "s"}`
                    : "Tous les services"}
              </span>
            </legend>
            {services.length > 0 ? (
              <div className="admin-scope-grid">
                {services.map((service) => {
                  const selected = form.serviceIds.includes(service._id);
                  return (
                    <label className={`admin-scope-choice${selected ? " is-selected" : ""}`} key={service._id}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleAssociation("serviceIds", service._id)}
                      />
                      <span className="admin-scope-name">{service.nom}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="booking-help">Créez d’abord un service ou laissez cette option disponible pour tous.</p>
            )}
          </fieldset>

          <fieldset className="admin-options admin-option-scopes">
            <legend>
              <span>Disponible pour ces formules</span>
              <span className="admin-scope-summary">
                {!packs.length
                  ? "Aucune formule"
                  : form.packIds.length
                    ? `${form.packIds.length} sélection${form.packIds.length === 1 ? "" : "s"}`
                    : "Toutes les formules"}
              </span>
            </legend>
            {packs.length > 0 ? (
              <div className="admin-scope-grid">
                {packs.map((pack) => {
                  const selected = form.packIds.includes(pack._id);
                  return (
                    <label className={`admin-scope-choice${selected ? " is-selected" : ""}`} key={pack._id}>
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleAssociation("packIds", pack._id)}
                      />
                      <span className="admin-scope-name">{pack.nom}</span>
                    </label>
                  );
                })}
              </div>
            ) : (
              <p className="booking-help">Créez d’abord une formule ou laissez cette option disponible pour tous.</p>
            )}
          </fieldset>
          <p className="booking-help">Sans service ni formule sélectionnés, l’option sera disponible pour toutes les réservations.</p>
          {error && <p className="booking-message booking-error" role="alert">{error}</p>}
          {notice && <p className="booking-message booking-success" role="status">{notice}</p>}
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Enregistrement…" : editingId ? "Enregistrer l’option" : "Créer l’option"} <span aria-hidden="true">↗</span>
          </button>
          {editingId && (
            <button
              className="admin-cancel-edit"
              type="button"
              onClick={() => { setEditingId(""); setForm(emptyOption); }}
            >
              Annuler la modification
            </button>
          )}
        </form>
      </section>

      <section className="admin-panel admin-pack-list">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">Options enregistrées</p>
            <h2>Toutes les options <span className="admin-count">{options.length}</span></h2>
          </div>
        </div>
        {loading && <p className="booking-help" role="status">Chargement des options…</p>}
        {!loading && !options.length && <p className="booking-help">Aucune option pour le moment. Ajoutez-en une ci-dessus.</p>}
        <div className="admin-pack-items">
          {options.map((option) => (
            <article className={`admin-pack-item${option.actif ? "" : " is-inactive"}`} key={option._id}>
              <div className="admin-pack-info">
                <span className={`admin-status${option.actif ? " is-active" : ""}`}>
                  {option.actif ? "Active" : "Inactive"}
                </span>
                <h3>{option.nom}</h3>
                {option.description && <p>{option.description}</p>}
                <p>
                  {option.services.length || option.packs.length
                    ? [...option.services.map((service) => service.nom), ...option.packs.map((pack) => pack.nom)].join(" · ")
                    : "Disponible pour toutes les réservations"}
                </p>
              </div>
              <div className="admin-pack-action">
                <strong>{formatCurrency(option.prixSupplementaire)}</strong>
                <button type="button" onClick={() => editOption(option)}>Modifier</button>
                <button type="button" onClick={() => toggleActive(option)}>
                  {option.actif ? "Désactiver" : "Activer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
