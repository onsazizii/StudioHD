"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import AdminPacks from "./AdminPacks";

const sections = [
  ["overview", "Overview"],
  ["clients", "Clients"],
  ["services", "Services"],
  ["galleries", "Galleries"],
  ["reservations", "Reservations"],
  ["tarifs", "Tariff rules"],
  ["packs", "Packs"],
];

async function readJson(response, message) {
  try {
    return await response.json();
  } catch {
    throw new Error(message);
  }
}

function reservationDate(date) {
  return date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "Date not set";
}

export default function AdminWorkspace() {
  const [section, setSection] = useState("overview");
  const [data, setData] = useState({ clients: [], services: [], galleries: [], reservations: [], tarifs: [], packs: [] });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [serviceForm, setServiceForm] = useState({ nom: "", description: "", prixBase: "", duree: "" });
  const [editingService, setEditingService] = useState("");
  const [ruleForm, setRuleForm] = useState({ nom: "", service: "", type: "montant", valeur: "" });
  const [editingRule, setEditingRule] = useState("");
  const [clientForm, setClientForm] = useState({ nom: "", prenom: "", email: "", telephone: "" });
  const [editingClient, setEditingClient] = useState("");
  const [galleryForm, setGalleryForm] = useState({ reservation: "", titre: "", privee: true });
  const [galleryPhotos, setGalleryPhotos] = useState([]);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const galleryFileInput = useRef(null);
  const [editingGallery, setEditingGallery] = useState("");

  const loadSection = useCallback(async (key) => {
    if (!["overview", "clients", "services", "galleries", "reservations", "tarifs"].includes(key)) return;
    setLoading(true);
    setError("");
    const endpoints = {
      overview: ["/api/admin/clients", "/api/services", "/api/galleries", "/api/reservations", "/api/tarifs", "/api/packs"],
      clients: ["/api/admin/clients", "/api/reservations"],
      services: ["/api/services"],
      galleries: ["/api/galleries", "/api/reservations"],
      reservations: ["/api/reservations"],
      tarifs: ["/api/tarifs", "/api/services"],
    };
    try {
      const responses = await Promise.all(endpoints[key].map((endpoint) => fetch(endpoint)));
      const results = await Promise.all(responses.map((response) => readJson(response, "Admin data could not be loaded.")));
      const failed = responses.findIndex((response) => !response.ok);
      if (failed >= 0) throw new Error(results[failed].error || "Admin data could not be loaded.");
      if (results.some((result) => !Array.isArray(result))) throw new Error("The admin data response was invalid.");
      if (key === "overview") {
        setData((current) => ({
          ...current,
          clients: results[0],
          services: results[1],
          galleries: results[2],
          reservations: results[3],
          tarifs: results[4],
          packs: results[5],
        }));
      } else if (key === "clients") setData((current) => ({ ...current, clients: results[0], reservations: results[1] }));
      else if (key === "galleries") setData((current) => ({ ...current, galleries: results[0], reservations: results[1] }));
      else if (key === "tarifs") setData((current) => ({ ...current, tarifs: results[0], services: results[1] }));
      else setData((current) => ({ ...current, [key]: results[0] }));
    } catch (loadError) {
      setError(loadError.message || "Admin data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSection(section);
  }, [section, loadSection]);

  function navigateTo(key) {
    setError("");
    setNotice("");
    setSection(key);
  }

  async function sendRequest(url, method, body, fallback) {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await readJson(response, fallback);
    if (!response.ok) throw new Error(result.error || fallback);
    return result;
  }

  async function submitService(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await sendRequest(editingService ? `/api/services/${editingService}` : "/api/services", editingService ? "PATCH" : "POST", serviceForm, "Service could not be saved.");
      setNotice(editingService ? "Service updated." : "Service created.");
      setServiceForm({ nom: "", description: "", prixBase: "", duree: "" });
      setEditingService("");
      await loadSection("services");
    } catch (saveError) {
      setError(saveError.message || "Service could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleService(service) {
    try {
      await sendRequest(`/api/services/${service._id}`, "PATCH", { actif: !service.actif }, "Service status could not be updated.");
      setNotice(`${service.nom} is now ${service.actif ? "inactive" : "active"}.`);
      await loadSection("services");
    } catch (updateError) {
      setError(updateError.message || "Service status could not be updated.");
    }
  }

  async function submitRule(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await sendRequest(editingRule ? `/api/tarifs/${editingRule}` : "/api/tarifs", editingRule ? "PATCH" : "POST", ruleForm, "Tariff rule could not be saved.");
      setRuleForm({ nom: "", service: "", type: "montant", valeur: "" });
      setEditingRule("");
      setNotice(editingRule ? "Tariff rule updated." : "Tariff rule created.");
      await loadSection("tarifs");
    } catch (saveError) {
      setError(saveError.message || "Tariff rule could not be created.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleRule(rule) {
    try {
      await sendRequest(`/api/tarifs/${rule._id}`, "PATCH", { actif: !rule.actif }, "Tariff rule status could not be updated.");
      setNotice(`${rule.nom} is now ${rule.actif ? "inactive" : "active"}.`);
      await loadSection("tarifs");
    } catch (updateError) {
      setError(updateError.message || "Tariff rule status could not be updated.");
    }
  }

  async function submitGallery(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const galleryDetails = editingGallery
        ? { titre: galleryForm.titre, photos: galleryPhotos }
        : { ...galleryForm };
      await sendRequest(
        editingGallery ? `/api/galleries/${editingGallery}` : "/api/galleries",
        editingGallery ? "PATCH" : "POST",
        galleryDetails,
        "Gallery could not be saved.",
      );

      if (galleryFiles.length) {
        const upload = new FormData();
        upload.append("reservation", galleryForm.reservation);
        galleryFiles.forEach((file) => upload.append("photos", file));
        const response = await fetch("/api/admin/gallery-photos", { method: "POST", body: upload });
        const result = await readJson(response, "Photos could not be uploaded.");
        if (!response.ok) throw new Error(result.error || "Photos could not be uploaded.");
      }
      setGalleryForm({ reservation: "", titre: "", privee: true });
      setGalleryPhotos([]);
      setGalleryFiles([]);
      if (galleryFileInput.current) galleryFileInput.current.value = "";
      setEditingGallery("");
      setNotice(editingGallery ? "Gallery updated." : "Gallery created.");
      await loadSection("galleries");
    } catch (saveError) {
      setError(saveError.message || "Gallery could not be created.");
    } finally {
      setSaving(false);
    }
  }

  function chooseGalleryFiles(event) {
    const files = Array.from(event.target.files || []);
    const selectedFiles = [...galleryFiles, ...files];
    if (galleryPhotos.length + selectedFiles.length > 100) {
      setError("A gallery can contain at most 100 photos.");
      event.target.value = "";
      return;
    }
    if (selectedFiles.length > 50) {
      setError("Choose at most 50 new photos at a time.");
      event.target.value = "";
      return;
    }
    setError("");
    setGalleryFiles(selectedFiles);
    event.target.value = "";
  }

  async function toggleGallery(gallery) {
    try {
      await sendRequest(`/api/galleries/${gallery._id}`, "PATCH", { privee: !gallery.privee }, "Gallery visibility could not be changed.");
      setNotice(`${gallery.titre || "Gallery"} is now ${gallery.privee ? "visible to its client" : "private"}.`);
      await loadSection("galleries");
    } catch (updateError) {
      setError(updateError.message || "Gallery visibility could not be changed.");
    }
  }

  async function deleteGallery(gallery) {
    if (!window.confirm(`Permanently delete "${gallery.titre || "this gallery"}"?`)) return;
    try {
      await sendRequest(`/api/galleries/${gallery._id}`, "DELETE", null, "Gallery could not be deleted.");
      setNotice("Gallery deleted.");
      await loadSection("galleries");
    } catch (deleteError) {
      setError(deleteError.message || "Gallery could not be deleted.");
    }
  }

  async function updateReservation(reservation, action) {
    try {
      await sendRequest(`/api/reservations/${reservation._id}`, "PATCH", { action }, "Reservation could not be updated.");
      setNotice(action === "confirmer" ? "Reservation confirmed." : "Reservation cancelled.");
      await loadSection("reservations");
    } catch (updateError) {
      setError(updateError.message || "Reservation could not be updated.");
    }

    async function submitClient(event) {
      event.preventDefault();
      setSaving(true);
      setError("");
      setNotice("");
      try {
        await sendRequest(`/api/admin/clients/${editingClient}`, "PATCH", clientForm, "Client details could not be saved.");
        setEditingClient("");
        setClientForm({ nom: "", prenom: "", email: "", telephone: "" });
        setNotice("Client details updated.");
        await loadSection("clients");
      } catch (saveError) {
        setError(saveError.message || "Client details could not be saved.");
      } finally {
        setSaving(false);
      }
    }
  }

  const clientCount = data.clients.length;
  const pendingCount = data.reservations.filter((item) => item.statutReservation === "en_attente").length;
  const activeServiceCount = data.services.filter((item) => item.actif).length;
  const activeRuleCount = data.tarifs.filter((item) => item.actif).length;
  const reservationsWithoutGallery = data.reservations.filter((reservation) =>
    !data.galleries.some((gallery) =>
      String(gallery.reservation?._id || gallery.reservation) === String(reservation._id)
    )
  );

  return (
    <div className="admin-workspace">
      <nav className="admin-tabs" aria-label="Admin sections">
        {sections.map(([key, title]) => (
          <button className={section === key ? "is-selected" : ""} type="button" key={key} onClick={() => navigateTo(key)}>
            {title}
          </button>
        ))}
      </nav>

      {error && <p className="booking-message booking-error" role="alert">{error}</p>}
      {notice && <p className="booking-message booking-success" role="status">{notice}</p>}
      {loading && <p className="booking-help">Loading {sections.find(([key]) => key === section)?.[1].toLowerCase()}…</p>}

      {section === "overview" && (
        <section className="admin-overview">
          <div className="admin-overview-heading">
            <p className="eyebrow"><span className="eyebrow-mark" /> Your studio at a glance</p>
            <h2>Manage the details.<br /><span>Make room for the moments.</span></h2>
          </div>
          <div className="admin-overview-grid">
            {[
              ["Clients", clientCount, "Browse client accounts"],
              ["Services", activeServiceCount, "Manage your services"],
              ["Galleries", data.galleries.length, "Manage client galleries"],
              ["Reservations", pendingCount, "Pending reservations"],
              ["Tariff rules", activeRuleCount, "Active pricing adjustments"],
              ["Packs", data.packs.length, "Create and manage session packs"],
            ].map(([label, count, detail]) => {
              const key = label === "Tariff rules" ? "tarifs" : label.toLowerCase();
              return (
                <button className="admin-overview-card" type="button" key={label} onClick={() => navigateTo(key)}>
                  <span>{label}</span>
                  <strong>{count}</strong>
                  <small>{detail} <span aria-hidden="true">↗</span></small>
                </button>
              );
            })}
          </div>
          <p className="admin-overview-note">Tariff rules are managed separately from session packs; booking estimates use pack and extra prices.</p>
        </section>
      )}

      {section === "clients" && (
        <>
        {editingClient && <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Client profile</p><h2>Edit client details</h2></div></div>
          <form className="admin-pack-form" onSubmit={submitClient}>
            <div className="admin-form-row">
              <div><label htmlFor="client-first-name">First name</label><input id="client-first-name" value={clientForm.prenom} maxLength={100} onChange={(event) => setClientForm({ ...clientForm, prenom: event.target.value })} required /></div>
              <div><label htmlFor="client-last-name">Last name</label><input id="client-last-name" value={clientForm.nom} maxLength={100} onChange={(event) => setClientForm({ ...clientForm, nom: event.target.value })} required /></div>
            </div>
            <label htmlFor="client-email">Email</label><input id="client-email" type="email" value={clientForm.email} maxLength={254} onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })} required />
            <label htmlFor="client-phone">Phone</label><input id="client-phone" value={clientForm.telephone} maxLength={30} onChange={(event) => setClientForm({ ...clientForm, telephone: event.target.value })} />
            <button className="btn" type="submit" disabled={saving}>{saving ? "Saving…" : "Save client"} <span aria-hidden="true">↗</span></button>
            <button className="admin-cancel-edit" type="button" onClick={() => setEditingClient("")}>Cancel</button>
          </form>
        </section>}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="eyebrow">Client directory</p><h2>Clients <span className="admin-count">{clientCount}</span></h2></div>
            <span className="admin-panel-index">01</span>
          </div>
          {!loading && !data.clients.length && <p className="booking-help">No client accounts yet.</p>}
          <div className="admin-pack-items">
            {data.clients.map((client) => {
              const count = data.reservations.filter((reservation) => String(reservation.client?._id) === String(client._id)).length;
              return (
                <article className="admin-pack-item" key={client._id}>
                  <div className="admin-pack-info">
                    <span className="admin-status">{client.telephone || "No phone on file"}</span>
                    <h3>{client.prenom} {client.nom}</h3>
                    <p>{client.email}</p>
                  </div>
                  <div className="admin-pack-action">
                    <button type="button" onClick={() => { setEditingClient(client._id); setClientForm({ nom: client.nom || "", prenom: client.prenom || "", email: client.email || "", telephone: client.telephone || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button>
                    <button type="button" onClick={() => navigateTo("reservations")}>{count} {count === 1 ? "reservation" : "reservations"}</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
        </>
      )}

      {section === "services" && (
        <>
          <section className="admin-panel">
            <div className="admin-panel-heading">
              <div><p className="eyebrow">{editingService ? "Update service" : "Service catalog"}</p><h2>{editingService ? "Edit service" : "Add a service"}</h2></div>
              <span className="admin-panel-index">02</span>
            </div>
            <form className="admin-pack-form" onSubmit={submitService}>
              <label htmlFor="service-name">Service name</label>
              <input id="service-name" value={serviceForm.nom} maxLength={100} onChange={(event) => setServiceForm({ ...serviceForm, nom: event.target.value })} required />
              <label htmlFor="service-description">Description</label>
              <textarea id="service-description" value={serviceForm.description} maxLength={1000} rows={2} onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })} />
              <div className="admin-form-row">
                <div><label htmlFor="service-price">Base price (TND)</label><input id="service-price" type="number" min="0" value={serviceForm.prixBase} onChange={(event) => setServiceForm({ ...serviceForm, prixBase: event.target.value })} required /></div>
                <div><label htmlFor="service-duration">Duration (minutes)</label><input id="service-duration" type="number" min="1" max="1440" value={serviceForm.duree} onChange={(event) => setServiceForm({ ...serviceForm, duree: event.target.value })} /></div>
              </div>
              <button className="btn" type="submit" disabled={saving}>{saving ? "Saving…" : editingService ? "Save service" : "Add service"} <span aria-hidden="true">↗</span></button>
              {editingService && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingService(""); setServiceForm({ nom: "", description: "", prixBase: "", duree: "" }); }}>Cancel editing</button>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Service catalog</p><h2>All services <span className="admin-count">{data.services.length}</span></h2></div></div>
            {data.services.map((service) => (
              <article className={`admin-pack-item${service.actif ? "" : " is-inactive"}`} key={service._id}>
                <div className="admin-pack-info"><span className={`admin-status${service.actif ? " is-active" : ""}`}>{service.actif ? "Active" : "Inactive"}{service.duree ? ` · ${service.duree} min` : ""}</span><h3>{service.nom}</h3><p>{service.description}</p></div>
                <div className="admin-pack-action"><strong>{formatCurrency(service.prixBase)}</strong><button type="button" onClick={() => { setEditingService(service._id); setServiceForm({ nom: service.nom, description: service.description || "", prixBase: String(service.prixBase), duree: service.duree ? String(service.duree) : "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><button type="button" onClick={() => toggleService(service)}>{service.actif ? "Deactivate" : "Activate"}</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "galleries" && (
        <>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">{editingGallery ? "Update delivery" : "Deliver photographs"}</p><h2>{editingGallery ? "Edit gallery" : "Create a gallery"}</h2></div><span className="admin-panel-index">03</span></div>
            <form className="admin-pack-form" onSubmit={submitGallery}>
              {!editingGallery && <><label htmlFor="gallery-reservation">Reservation</label>
                <select id="gallery-reservation" value={galleryForm.reservation} onChange={(event) => setGalleryForm({ ...galleryForm, reservation: event.target.value })} required>
                  <option value="">Choose a reservation</option>
                  {reservationsWithoutGallery.map((reservation) => (
                    <option value={reservation._id} key={reservation._id}>{reservation.client?.prenom} {reservation.client?.nom} · {reservation.typeReservation} · {reservationDate(reservation.dateSeance)}</option>
                  ))}
                </select></>}
              {!editingGallery && !loading && !reservationsWithoutGallery.length && (
                <p className="booking-help">
                  {data.reservations.length
                    ? "Every reservation already has a gallery. Use Edit photos below to add photos to an existing gallery."
                    : "There are no reservations yet. Create a reservation before creating a gallery."}
                </p>
              )}
              <label htmlFor="gallery-title">Gallery title</label>
              <input id="gallery-title" value={galleryForm.titre} maxLength={150} onChange={(event) => setGalleryForm({ ...galleryForm, titre: event.target.value })} required />
              <label htmlFor="gallery-photos">Add photos <span>(select image files from your device; up to 50 at a time)</span></label>
              <input ref={galleryFileInput} id="gallery-photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={chooseGalleryFiles} />
              {!!(galleryPhotos.length || galleryFiles.length) && (
                <div className="admin-gallery-photos" aria-label="Photos in this gallery">
                  {galleryPhotos.map((photo, index) => (
                    <div className="admin-gallery-photo" key={`${photo.url}-${index}`}>
                      <img src={photo.url} alt="" />
                      <span title={photo.nom}>{photo.nom}</span>
                      <button type="button" aria-label={`Remove ${photo.nom}`} onClick={() => setGalleryPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}>Remove</button>
                    </div>
                  ))}
                  {galleryFiles.map((file, index) => (
                    <div className="admin-gallery-photo" key={`${file.name}-${index}`}>
                      <span className="admin-gallery-photo-placeholder" aria-hidden="true">+</span>
                      <span title={file.name}>{file.name}</span>
                      <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setGalleryFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}>Remove</button>
                    </div>
                  ))}
                </div>
              )}
              {!editingGallery && <label className="admin-inline-check"><input type="checkbox" checked={galleryForm.privee} onChange={(event) => setGalleryForm({ ...galleryForm, privee: event.target.checked })} /> Keep private until the client is ready</label>}
              <button className="btn" type="submit" disabled={saving}>{saving ? "Saving…" : editingGallery ? "Save gallery" : "Create gallery"} <span aria-hidden="true">↗</span></button>
              {editingGallery && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingGallery(""); setGalleryForm({ reservation: "", titre: "", privee: true }); setGalleryPhotos([]); setGalleryFiles([]); if (galleryFileInput.current) galleryFileInput.current.value = ""; }}>Cancel editing</button>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Client delivery</p><h2>Galleries <span className="admin-count">{data.galleries.length}</span></h2></div></div>
            {data.galleries.map((gallery) => (
              <article className="admin-pack-item" key={gallery._id}>
                <div className="admin-pack-info"><span className="admin-status">{gallery.privee ? "Private" : "Client can view"} · {gallery.photos?.length || 0} photos</span><h3>{gallery.titre || "Untitled gallery"}</h3><p>{gallery.reservation?.client?.prenom} {gallery.reservation?.client?.nom} · {gallery.reservation?.typeReservation} · {reservationDate(gallery.reservation?.dateSeance)}</p></div>
                <div className="admin-pack-action"><button type="button" onClick={() => { setEditingGallery(gallery._id); setGalleryForm({ reservation: String(gallery.reservation?._id || gallery.reservation), titre: gallery.titre || "", privee: gallery.privee }); setGalleryPhotos(gallery.photos || []); setGalleryFiles([]); if (galleryFileInput.current) galleryFileInput.current.value = ""; window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit photos</button><button type="button" onClick={() => toggleGallery(gallery)}>{gallery.privee ? "Share with client" : "Make private"}</button><button type="button" onClick={() => deleteGallery(gallery)}>Delete</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "reservations" && (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Session requests</p><h2>Reservations <span className="admin-count">{data.reservations.length}</span></h2></div><span className="admin-panel-index">04</span></div>
          {!loading && !data.reservations.length && <p className="booking-help">No reservations yet.</p>}
          {data.reservations.map((reservation) => (
            <article className="admin-reservation-item" key={reservation._id}>
              <div className="admin-reservation-main">
                <span className={`admin-status${reservation.statutReservation === "confirmee" ? " is-active" : ""}`}>{reservation.statutReservation?.replace("_", " ")}</span>
                <h3>{reservation.client?.prenom} {reservation.client?.nom} <span>· {reservation.typeReservation}</span></h3>
                <p>{reservation.client?.email} {reservation.client?.telephone ? `· ${reservation.client.telephone}` : ""}</p>
                <p>{reservation.pack?.nom || reservation.service?.nom || (reservation.requestType === "custom" ? "Custom session" : "No pack")} · {reservationDate(reservation.dateSeance)}{reservation.disponibilite?.heureDebut ? ` · ${reservation.disponibilite.heureDebut}–${reservation.disponibilite.heureFin}` : ""}</p>
                {reservation.description && <p className="admin-reservation-notes">{reservation.description}</p>}
              </div>
              <div className="admin-reservation-side"><strong>{formatCurrency(reservation.montantTotal || 0)}</strong>
                {reservation.statutReservation === "en_attente" && <button type="button" onClick={() => updateReservation(reservation, "confirmer")}>Confirm</button>}
                {reservation.statutReservation !== "annulee" && <button type="button" onClick={() => updateReservation(reservation, "annuler")}>Cancel</button>}
              </div>
            </article>
          ))}
        </section>
      )}

      {section === "tarifs" && (
        <>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">Service price adjustments</p><h2>{editingRule ? "Edit tariff rule" : "Add a tariff rule"}</h2></div><span className="admin-panel-index">05</span></div>
            <form className="admin-pack-form" onSubmit={submitRule}>
              <label htmlFor="rule-name">Rule name</label><input id="rule-name" value={ruleForm.nom} maxLength={100} onChange={(event) => setRuleForm({ ...ruleForm, nom: event.target.value })} required />
              <label htmlFor="rule-service">Service</label><select id="rule-service" value={ruleForm.service} onChange={(event) => setRuleForm({ ...ruleForm, service: event.target.value })} required><option value="">Choose a service</option>{data.services.map((service) => <option value={service._id} key={service._id}>{service.nom}</option>)}</select>
              <div className="admin-form-row">
                <div><label htmlFor="rule-type">Adjustment type</label><select id="rule-type" value={ruleForm.type} onChange={(event) => setRuleForm({ ...ruleForm, type: event.target.value })}><option value="montant">Fixed amount (TND)</option><option value="pourcentage">Percentage</option></select></div>
                <div><label htmlFor="rule-value">Value{ruleForm.type === "pourcentage" ? " (%)" : " (TND)"}</label><input id="rule-value" type="number" min="0" max={ruleForm.type === "pourcentage" ? 100 : undefined} value={ruleForm.valeur} onChange={(event) => setRuleForm({ ...ruleForm, valeur: event.target.value })} required /></div>
              </div>
              <button className="btn" type="submit" disabled={saving || !data.services.length}>{saving ? "Saving…" : editingRule ? "Save tariff rule" : "Create tariff rule"} <span aria-hidden="true">↗</span></button>
              {editingRule && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingRule(""); setRuleForm({ nom: "", service: "", type: "montant", valeur: "" }); }}>Cancel editing</button>}
              {!data.services.length && <p className="booking-help">Create a service before adding tariff rules.</p>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Pricing adjustments</p><h2>Tariff rules <span className="admin-count">{data.tarifs.length}</span></h2></div></div>
            {data.tarifs.map((rule) => (
              <article className={`admin-pack-item${rule.actif ? "" : " is-inactive"}`} key={rule._id}>
                <div className="admin-pack-info"><span className={`admin-status${rule.actif ? " is-active" : ""}`}>{rule.actif ? "Active" : "Inactive"} · {rule.service?.nom || "Service removed"}</span><h3>{rule.nom}</h3><p>{rule.type === "pourcentage" ? `${rule.valeur}%` : formatCurrency(rule.valeur)} adjustment</p></div>
                <div className="admin-pack-action"><button type="button" onClick={() => { setEditingRule(rule._id); setRuleForm({ nom: rule.nom, service: rule.service?._id || "", type: rule.type, valeur: String(rule.valeur) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button><button type="button" onClick={() => toggleRule(rule)}>{rule.actif ? "Deactivate" : "Activate"}</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "packs" && <AdminPacks />}
    </div>
  );
}
