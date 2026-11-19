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
      const data = await readJson(response, "Packs could not be loaded.");
      if (!response.ok) throw new Error(data.error || "Packs could not be loaded.");
      if (!Array.isArray(data)) throw new Error("The packs response is invalid.");
      setPacks(data);
    } catch (loadError) {
      setError(loadError.message || "Packs could not be loaded.");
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
      const result = await readJson(response, "Pack could not be created.");
      if (!response.ok) throw new Error(result.error || "Pack could not be saved.");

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
      setNotice(editingId ? `${result.nom} was updated successfully.` : `${result.nom} was created successfully.`);
    } catch (saveError) {
      setError(saveError.message || "Pack could not be created.");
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
      const result = await readJson(response, "Pack status could not be updated.");
      if (!response.ok) throw new Error(result.error || "Pack status could not be updated.");
      setPacks((current) => current.map((item) => item._id === result._id ? result : item));
      setNotice(`${result.nom} is now ${actif ? "active" : "inactive"}.`);
    } catch (updateError) {
      setError(updateError.message || "Pack status could not be updated.");
    }
  }

  return (
    <div className="admin-content">
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">{editingId ? "Update package" : "New package"}</p>
            <h2>{editingId ? "Edit a pack" : "Create a pack"}</h2>
          </div>
          <span className="admin-panel-index">01</span>
        </div>
        <form className="admin-pack-form" onSubmit={createPack}>
          <label htmlFor="pack-name">Pack name</label>
          <input id="pack-name" value={nom} onChange={(event) => setNom(event.target.value)} maxLength={100} required />

          <label htmlFor="pack-price">Price (TND)</label>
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
            <legend>Optional extras</legend>
            {options.map((option, index) => (
              <div className="admin-option-row" key={index}>
                <label className="visually-hidden" htmlFor={`option-name-${index}`}>Extra name</label>
                <input
                  id={`option-name-${index}`}
                  value={option.nom}
                  onChange={(event) => updateOption(index, "nom", event.target.value)}
                  placeholder="Extra name"
                  maxLength={100}
                />
                <label className="visually-hidden" htmlFor={`option-price-${index}`}>Extra price in TND</label>
                <input
                  id={`option-price-${index}`}
                  type="number"
                  min="0"
                  step="1"
                  value={option.prixSupplementaire}
                  onChange={(event) => updateOption(index, "prixSupplementaire", event.target.value)}
                  placeholder="Price (TND)"
                />
                <button className="admin-remove-option" type="button" onClick={() => setOptions((current) => current.filter((_, optionIndex) => optionIndex !== index))} aria-label={`Remove extra ${index + 1}`}>×</button>
              </div>
            ))}
            <button className="admin-add-option" type="button" onClick={() => setOptions((current) => [...current, { ...emptyOption }])} disabled={options.length >= 20}>
              + Add an extra
            </button>
          </fieldset>

          {error && <p className="booking-message booking-error" role="alert">{error}</p>}
          {notice && <p className="booking-message booking-success" role="status">{notice}</p>}
          <button className="btn" type="submit" disabled={saving}>
            {saving ? "Saving pack…" : editingId ? "Save changes" : "Create pack"} <span aria-hidden="true">↗</span>
          </button>
          {editingId && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingId(""); setNom(""); setDescription(""); setPrix(""); setOptions([]); }}>Cancel editing</button>}
        </form>
      </section>

      <section className="admin-pack-list">
        <div className="admin-panel-heading">
          <div>
            <p className="eyebrow">Database packages</p>
            <h2>All packs <span className="admin-count">{packs.length}</span></h2>
          </div>
          <span className="admin-panel-index">02</span>
        </div>
        {loading && <p className="booking-help">Loading packs…</p>}
        {!loading && packs.length === 0 && <p className="booking-help">No packs yet. Create your first one above.</p>}
        <div className="admin-pack-items">
          {packs.map((pack) => (
            <article className={`admin-pack-item${pack.actif ? "" : " is-inactive"}`} key={pack._id}>
              <div className="admin-pack-info">
                <span className={`admin-status${pack.actif ? " is-active" : ""}`}>{pack.actif ? "Active" : "Inactive"}</span>
                <h3>{pack.nom}</h3>
                {pack.description && <p>{pack.description}</p>}
                {pack.options?.length > 0 && <span className="admin-pack-extra-count">{pack.options.length} extras</span>}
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
                }}>Edit</button>
                <button type="button" onClick={() => setPackActive(pack, !pack.actif)}>
                  {pack.actif ? "Deactivate" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
