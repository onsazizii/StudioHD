"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";

const emptyOption = { nom: "", prixSupplementaire: "" };

async function readJson(response, fallbackMessage) {
  try {
    return await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }
}

export default function AdminPacks() {
  const [packs, setPacks] = useState([]);
  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [prix, setPrix] = useState("");
  const [options, setOptions] = useState([]);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPacks() {
    setError("");
    try {
      const response = await fetch("/api/packs");
      const data = await readJson(response, "Les formules n’ont pas pu être chargées.");
      if (!response.ok) throw new Error(data.error || "Les formules n’ont pas pu être chargées.");
      if (!Array.isArray(data)) throw new Error("La réponse des formules est invalide.");
      setPacks(data);
    } catch (loadError) {
      setError(loadError.message || "Les formules n’ont pas pu être chargées.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPacks();
  }, []);

  function updateOption(index, field, value) {
    setOptions((current) => current.map((option, optionIndex) => (
      optionIndex === index ? { ...option, [field]: value } : option
    )));
  }

  async function createPack(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);
    try {
      const response = await fetch(editingId ? `/api/packs/${encodeURIComponent(editingId)}` : "/api/packs", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nom,
          description,
          prix,
          options: options.filter((option) => option.nom.trim() || option.prixSupplementaire !== ""),
        }),
      });
      const result = await readJson(response, "La formule n’a pas pu être créée.");
      if (!response.ok) throw new Error(result.error || "La formule n’a pas pu être enregistrée.");

      setPacks((current) => {
        const updated = editingId
          ? current.map((item) => item._id === result._id ? result : item)
          : [...current, result];
        return updated.sort((a, b) => a.nom.localeCompare(b.nom));
      });
      setNom("");
      setDescription("");
      setPrix("");
      setOptions([]);
      setEditingId("");
      setNotice(editingId ? `La formule « ${result.nom} » a été mise à jour.` : `La formule « ${result.nom} » a été créée.`);
    } catch (saveError) {
      setError(saveError.message || "La formule n’a pas pu être créée.");
    } finally {
      setSaving(false);
    }
  }

  async function setPackActive(pack, actif) {
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/packs/${encodeURIComponent(pack._id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actif }),
      });
      const result = await readJson(response, "Le statut de la formule n’a pas pu être modifié.");
      if (!response.ok) throw new Error(result.error || "Le statut de la formule n’a pas pu être modifié.");
      setPacks((current) => current.map((item) => item._id === result._id ? result : item));
      setNotice(`La formule « ${result.nom} » est maintenant ${actif ? "active" : "inactive"}.`);
    } catch (updateError) {
      setError(updateError.message || "Le statut de la formule n’a pas pu être modifié.");
    }
  }

  return (
    <div className="admin-content">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">{editingId ? "Modifier la formule" : "Nouvelle formule"}</p>
            <h2>{editingId ? "Modifier une formule" : "Créer une formule"}</h2>
          </div>
          <span className="admin-panel-index">01</span>
        </div>
        <form className="admin-pack-form" onSubmit={createPack}>
          <label htmlFor="pack-name">Nom de la formule</label>
          <input id="pack-name" value={nom} onChange={(event) => setNom(event.target.value)} maxLength={100} required />

          <label htmlFor="pack-price">Prix (TND)</label>
          <input id="pack-price" type="number" min="0" step="1" value={prix} onChange={(event) => setPrix(event.target.value)} required />

          <label htmlFor="pack-description">Description</label>
          <textarea
            id="pack-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={3}
            maxLength={1000}
          />

          <fieldset className="admin-options">
            <legend>Options supplémentaires</legend>
            {options.map((option, index) => (
              <div className="admin-option-row" key={index}>
                <label className="visually-hidden" htmlFor={`option-name-${index}`}>Nom de l’option</label>
                <input
                  id={`option-name-${index}`}
                  value={option.nom}
                  onChange={(event) => updateOption(index, "nom", event.target.value)}
                  placeholder="Nom de l’option"
                  maxLength={100}
                />
                <label className="visually-hidden" htmlFor={`option-price-${index}`}>Prix de l’option en TND</label>
                <input
                  id={`option-price-${index}`}
                  type="number"
                  min="0"
                  step="1"
                  value={option.prixSupplementaire}
                  onChange={(event) => updateOption(index, "prixSupplementaire", event.target.value)}
                  placeholder="Prix (TND)"
                />
                <button className="admin-remove-option" type="button" onClick={() => setOptions((current) => current.filter((_, optionIndex) => optionIndex !== index))} aria-label={`Supprimer l’option ${index + 1}`}>×</button>
              </div>
            ))}
            <button className="admin-add-option" type="button" onClick={() => setOptions((current) => [...current, { ...emptyOption }])} disabled={options.length >= 20}>
              + Ajouter une option
            </button>
          </fieldset>

          <p className="booking-help">Toutes les formules suivent les mêmes horaires : de 9 h à 3 h le lendemain.</p>

          {error && <p className="booking-message booking-error" role="alert">{error}</p>}
          {notice && <p className="booking-message booking-success" role="status">{notice}</p>}
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Créer la formule"} <span aria-hidden="true">↗</span>
          </button>
          {editingId && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingId(""); setNom(""); setDescription(""); setPrix(""); setOptions([]); }}>Annuler la modification</button>}
        </form>
      </section>

      <section className="admin-pack-list">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">Formules enregistrées</p>
            <h2>Toutes les formules <span className="admin-count">{packs.length}</span></h2>
          </div>
          <span className="admin-panel-index">02</span>
        </div>
        {loading && <p className="booking-help">Chargement des formules…</p>}
        {!loading && packs.length === 0 && <p className="booking-help">Aucune formule pour le moment. Créez la première ci-dessus.</p>}
        <div className="admin-pack-items">
          {packs.map((pack) => (
            <article className={`admin-pack-item${pack.actif ? "" : " is-inactive"}`} key={pack._id}>
              <div className="admin-pack-info">
                <span className={`admin-status${pack.actif ? " is-active" : ""}`}>{pack.actif ? "Active" : "Inactive"}</span>
                <h3>{pack.nom}</h3>
                {pack.description && <p>{pack.description}</p>}
                {pack.options?.length > 0 && <span className="admin-pack-extra-count">{pack.options.length} options</span>}
              </div>
              <div className="admin-pack-action">
                <strong>{formatCurrency(pack.prix)}</strong>
                <button type="button" onClick={() => {
                  setEditingId(pack._id);
                  setNom(pack.nom);
                  setDescription(pack.description || "");
                  setPrix(String(pack.prix));
                  setOptions((pack.options || []).map((option) => ({ nom: option.nom, prixSupplementaire: String(option.prixSupplementaire) })));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}>Modifier</button>
                <button type="button" onClick={() => setPackActive(pack, !pack.actif)}>
                  {pack.actif ? "Désactiver" : "Activer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
