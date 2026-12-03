"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import AdminPacks from "./AdminPacks";
import AdminOptions from "./AdminOptions";

const sections = [
  ["overview", "Vue d’ensemble"],
  ["clients", "Clients"],
  ["services", "Services"],
  ["galleries", "Galeries"],
  ["reservations", "Réservations"],
  ["tarifs", "Tarifs"],
  ["packs", "Formules"],
  ["options", "Options"],
];

async function readJson(response, message) {
  try {
    return await response.json();
  } catch {
    throw new Error(message);
  }
}

function reservationDate(date) {
  if (!date) return "Date non définie";
  const dateKey = new Date(date).toISOString().slice(0, 10);
  return new Date(`${dateKey}T12:00:00`).toLocaleDateString("fr-TN", { day: "numeric", month: "short", year: "numeric" });
}

function reservationStatus(status) {
  return {
    en_attente: "En attente",
    confirmee: "Confirmée",
    annulee: "Annulée",
  }[status] || status;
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
      const results = await Promise.all(responses.map((response) => readJson(response, "Les données d’administration n’ont pas pu être chargées.")));
      const failed = responses.findIndex((response) => !response.ok);
      if (failed >= 0) throw new Error(results[failed].error || "Les données d’administration n’ont pas pu être chargées.");
      if (results.some((result) => !Array.isArray(result))) throw new Error("La réponse des données d’administration est invalide.");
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
      setError(loadError.message || "Les données d’administration n’ont pas pu être chargées.");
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
      await sendRequest(editingService ? `/api/services/${editingService}` : "/api/services", editingService ? "PATCH" : "POST", serviceForm, "Le service n’a pas pu être enregistré.");
      setNotice(editingService ? "Service mis à jour." : "Service créé.");
      setServiceForm({ nom: "", description: "", prixBase: "", duree: "" });
      setEditingService("");
      await loadSection("services");
    } catch (saveError) {
      setError(saveError.message || "Le service n’a pas pu être enregistré.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleService(service) {
    try {
      await sendRequest(`/api/services/${service._id}`, "PATCH", { actif: !service.actif }, "Le statut du service n’a pas pu être modifié.");
      setNotice(`Le service « ${service.nom} » est maintenant ${service.actif ? "inactif" : "actif"}.`);
      await loadSection("services");
    } catch (updateError) {
      setError(updateError.message || "Le statut du service n’a pas pu être modifié.");
    }
  }

  async function submitRule(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await sendRequest(editingRule ? `/api/tarifs/${editingRule}` : "/api/tarifs", editingRule ? "PATCH" : "POST", ruleForm, "La règle tarifaire n’a pas pu être enregistrée.");
      setRuleForm({ nom: "", service: "", type: "montant", valeur: "" });
      setEditingRule("");
      setNotice(editingRule ? "Règle tarifaire mise à jour." : "Règle tarifaire créée.");
      await loadSection("tarifs");
    } catch (saveError) {
      setError(saveError.message || "La règle tarifaire n’a pas pu être créée.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleRule(rule) {
    try {
      await sendRequest(`/api/tarifs/${rule._id}`, "PATCH", { actif: !rule.actif }, "Le statut de la règle tarifaire n’a pas pu être modifié.");
      setNotice(`La règle « ${rule.nom} » est maintenant ${rule.actif ? "inactive" : "active"}.`);
      await loadSection("tarifs");
    } catch (updateError) {
      setError(updateError.message || "Le statut de la règle tarifaire n’a pas pu être modifié.");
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
        "La galerie n’a pas pu être enregistrée.",
      );

      if (galleryFiles.length) {
        const upload = new FormData();
        upload.append("reservation", galleryForm.reservation);
        galleryFiles.forEach((file) => upload.append("photos", file));
        const response = await fetch("/api/admin/gallery-photos", { method: "POST", body: upload });
        const result = await readJson(response, "Les photos n’ont pas pu être téléversées.");
        if (!response.ok) throw new Error(result.error || "Les photos n’ont pas pu être téléversées.");
      }
      setGalleryForm({ reservation: "", titre: "", privee: true });
      setGalleryPhotos([]);
      setGalleryFiles([]);
      if (galleryFileInput.current) galleryFileInput.current.value = "";
      setEditingGallery("");
      setNotice(editingGallery ? "Galerie mise à jour." : "Galerie créée.");
      await loadSection("galleries");
    } catch (saveError) {
      setError(saveError.message || "La galerie n’a pas pu être créée.");
    } finally {
      setSaving(false);
    }
  }

  function chooseGalleryFiles(event) {
    const files = Array.from(event.target.files || []);
    const selectedFiles = [...galleryFiles, ...files];
    if (galleryPhotos.length + selectedFiles.length > 100) {
      setError("Une galerie peut contenir au maximum 100 photos.");
      event.target.value = "";
      return;
    }
    if (selectedFiles.length > 50) {
      setError("Vous pouvez ajouter au maximum 50 nouvelles photos à la fois.");
      event.target.value = "";
      return;
    }
    setError("");
    setGalleryFiles(selectedFiles);
    event.target.value = "";
  }

  async function toggleGallery(gallery) {
    try {
      await sendRequest(`/api/galleries/${gallery._id}`, "PATCH", { privee: !gallery.privee }, "La visibilité de la galerie n’a pas pu être modifiée.");
      setNotice(`La galerie « ${gallery.titre || "Galerie"} » est maintenant ${gallery.privee ? "visible pour son client" : "privée"}.`);
      await loadSection("galleries");
    } catch (updateError) {
      setError(updateError.message || "La visibilité de la galerie n’a pas pu être modifiée.");
    }
  }

  async function deleteGallery(gallery) {
    if (!window.confirm(`Supprimer définitivement « ${gallery.titre || "cette galerie"} » ?`)) return;
    try {
      await sendRequest(`/api/galleries/${gallery._id}`, "DELETE", null, "La galerie n’a pas pu être supprimée.");
      setNotice("Galerie supprimée.");
      await loadSection("galleries");
    } catch (deleteError) {
      setError(deleteError.message || "La galerie n’a pas pu être supprimée.");
    }
  }

  async function updateReservation(reservation, action) {
    try {
      await sendRequest(`/api/reservations/${reservation._id}`, "PATCH", { action }, "La réservation n’a pas pu être mise à jour.");
      setNotice(action === "confirmer" ? "Réservation confirmée." : "Réservation annulée.");
      await loadSection("reservations");
    } catch (updateError) {
      setError(updateError.message || "La réservation n’a pas pu être mise à jour.");
    }

    async function submitClient(event) {
      event.preventDefault();
      setSaving(true);
      setError("");
      setNotice("");
      try {
        await sendRequest(`/api/admin/clients/${editingClient}`, "PATCH", clientForm, "Les informations du client n’ont pas pu être enregistrées.");
        setEditingClient("");
        setClientForm({ nom: "", prenom: "", email: "", telephone: "" });
        setNotice("Informations du client mises à jour.");
        await loadSection("clients");
      } catch (saveError) {
        setError(saveError.message || "Les informations du client n’ont pas pu être enregistrées.");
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
      <nav className="admin-tabs" aria-label="Sections d’administration">
        {sections.map(([key, title]) => (
          <button className={section === key ? "is-selected" : ""} type="button" key={key} onClick={() => navigateTo(key)}>
            {title}
          </button>
        ))}
      </nav>

      {error && <p className="booking-message booking-error" role="alert">{error}</p>}
      {notice && <p className="booking-message booking-success" role="status">{notice}</p>}
      {loading && <p className="booking-help">Chargement {sections.find(([key]) => key === section)?.[1].toLowerCase()}…</p>}

      {section === "overview" && (
        <section className="admin-overview">
          <div className="admin-overview-heading">
            <p className="eyebrow"><span className="eyebrow-mark" /> Votre studio en un coup d’œil</p>
            <h2>Gérez les détails.<br /><span>Faites place aux instants.</span></h2>
          </div>
          <div className="admin-overview-grid">
            {[
              ["clients", "Clients", clientCount, "Consulter les comptes clients"],
              ["services", "Services", activeServiceCount, "Gérer les services"],
              ["galleries", "Galeries", data.galleries.length, "Gérer les galeries clients"],
              ["reservations", "Réservations", pendingCount, "Demandes en attente"],
              ["tarifs", "Tarifs", activeRuleCount, "Ajustements tarifaires actifs"],
              ["packs", "Formules", data.packs.length, "Créer et gérer les formules"],
            ].map(([key, label, count, detail]) => {
              return (
                <button className="admin-overview-card" type="button" key={label} onClick={() => navigateTo(key)}>
                  <span>{label}</span>
                  <strong>{count}</strong>
                  <small>{detail} <span aria-hidden="true">↗</span></small>
                </button>
              );
            })}
          </div>
          <p className="admin-overview-note">Les règles tarifaires sont indépendantes des formules ; les estimations de réservation utilisent les prix des services, formules et options.</p>
        </section>
      )}

      {section === "clients" && (
        <>
        {editingClient && <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Profil client</p><h2>Modifier les informations du client</h2></div></div>
          <form className="admin-pack-form" onSubmit={submitClient}>
            <div className="admin-form-row">
              <div><label htmlFor="client-first-name">Prénom</label><input id="client-first-name" value={clientForm.prenom} maxLength={100} onChange={(event) => setClientForm({ ...clientForm, prenom: event.target.value })} required /></div>
              <div><label htmlFor="client-last-name">Nom</label><input id="client-last-name" value={clientForm.nom} maxLength={100} onChange={(event) => setClientForm({ ...clientForm, nom: event.target.value })} required /></div>
            </div>
            <label htmlFor="client-email">Adresse e-mail</label><input id="client-email" type="email" value={clientForm.email} maxLength={254} onChange={(event) => setClientForm({ ...clientForm, email: event.target.value })} required />
            <label htmlFor="client-phone">Téléphone</label><input id="client-phone" value={clientForm.telephone} maxLength={30} onChange={(event) => setClientForm({ ...clientForm, telephone: event.target.value })} />
            <button className="btn" type="submit" disabled={saving}>{saving ? "Enregistrement…" : "Enregistrer le client"} <span aria-hidden="true">↗</span></button>
            <button className="admin-cancel-edit" type="button" onClick={() => setEditingClient("")}>Annuler</button>
          </form>
        </section>}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="eyebrow">Répertoire clients</p><h2>Clients <span className="admin-count">{clientCount}</span></h2></div>
            <span className="admin-panel-index">01</span>
          </div>
          {!loading && !data.clients.length && <p className="booking-help">Aucun compte client pour le moment.</p>}
          <div className="admin-pack-items">
            {data.clients.map((client) => {
              const count = data.reservations.filter((reservation) => String(reservation.client?._id) === String(client._id)).length;
              return (
                <article className="admin-pack-item" key={client._id}>
                  <div className="admin-pack-info">
                    <span className="admin-status">{client.telephone || "Aucun numéro de téléphone"}</span>
                    <h3>{client.prenom} {client.nom}</h3>
                    <p>{client.email}</p>
                  </div>
                  <div className="admin-pack-action">
                    <button type="button" onClick={() => { setEditingClient(client._id); setClientForm({ nom: client.nom || "", prenom: client.prenom || "", email: client.email || "", telephone: client.telephone || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Modifier</button>
                    <button type="button" onClick={() => navigateTo("reservations")}>{count} réservation{count === 1 ? "" : "s"}</button>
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
              <div><p className="eyebrow">{editingService ? "Modifier le service" : "Catalogue des services"}</p><h2>{editingService ? "Modifier un service" : "Ajouter un service"}</h2></div>
              <span className="admin-panel-index">02</span>
            </div>
            <form className="admin-pack-form" onSubmit={submitService}>
              <label htmlFor="service-name">Nom du service</label>
              <input id="service-name" value={serviceForm.nom} maxLength={100} onChange={(event) => setServiceForm({ ...serviceForm, nom: event.target.value })} required />
              <label htmlFor="service-description">Description</label>
              <textarea id="service-description" value={serviceForm.description} maxLength={1000} rows={2} onChange={(event) => setServiceForm({ ...serviceForm, description: event.target.value })} />
              <div className="admin-form-row">
                <div><label htmlFor="service-price">Prix de base (TND)</label><input id="service-price" type="number" min="0" value={serviceForm.prixBase} onChange={(event) => setServiceForm({ ...serviceForm, prixBase: event.target.value })} required /></div>
                <div><label htmlFor="service-duration">Durée (minutes)</label><input id="service-duration" type="number" min="1" max="1440" value={serviceForm.duree} onChange={(event) => setServiceForm({ ...serviceForm, duree: event.target.value })} /></div>
              </div>
              <button className="btn" type="submit" disabled={saving}>{saving ? "Enregistrement…" : editingService ? "Enregistrer le service" : "Ajouter le service"} <span aria-hidden="true">↗</span></button>
              {editingService && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingService(""); setServiceForm({ nom: "", description: "", prixBase: "", duree: "" }); }}>Annuler la modification</button>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Catalogue des services</p><h2>Tous les services <span className="admin-count">{data.services.length}</span></h2></div></div>
            {data.services.map((service) => (
              <article className={`admin-pack-item${service.actif ? "" : " is-inactive"}`} key={service._id}>
                <div className="admin-pack-info"><span className={`admin-status${service.actif ? " is-active" : ""}`}>{service.actif ? "Actif" : "Inactif"}{service.duree ? ` · ${service.duree} min` : ""}</span><h3>{service.nom}</h3><p>{service.description}</p></div>
                <div className="admin-pack-action"><strong>{formatCurrency(service.prixBase)}</strong><button type="button" onClick={() => { setEditingService(service._id); setServiceForm({ nom: service.nom, description: service.description || "", prixBase: String(service.prixBase), duree: service.duree ? String(service.duree) : "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Modifier</button><button type="button" onClick={() => toggleService(service)}>{service.actif ? "Désactiver" : "Activer"}</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "galleries" && (
        <>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">{editingGallery ? "Modifier la livraison" : "Livrer les photos"}</p><h2>{editingGallery ? "Modifier la galerie" : "Créer une galerie"}</h2></div><span className="admin-panel-index">03</span></div>
            <form className="admin-pack-form" onSubmit={submitGallery}>
              {!editingGallery && <><label htmlFor="gallery-reservation">Réservation</label>
                <select id="gallery-reservation" value={galleryForm.reservation} onChange={(event) => setGalleryForm({ ...galleryForm, reservation: event.target.value })} required>
                  <option value="">Choisissez une réservation</option>
                  {reservationsWithoutGallery.map((reservation) => (
                    <option value={reservation._id} key={reservation._id}>{reservation.client?.prenom} {reservation.client?.nom} · {reservation.typeReservation} · {reservationDate(reservation.dateSeance)}</option>
                  ))}
                </select></>}
              {!editingGallery && !loading && !reservationsWithoutGallery.length && (
                <p className="booking-help">
                  {data.reservations.length
                    ? "Chaque réservation possède déjà une galerie. Utilisez « Modifier les photos » ci-dessous pour en ajouter."
                    : "Aucune réservation pour le moment. Créez une réservation avant de créer une galerie."}
                </p>
              )}
              <label htmlFor="gallery-title">Titre de la galerie</label>
              <input id="gallery-title" value={galleryForm.titre} maxLength={150} onChange={(event) => setGalleryForm({ ...galleryForm, titre: event.target.value })} required />
              <label htmlFor="gallery-photos">Ajouter des photos <span>(sélectionnez des images sur votre appareil, 50 au maximum à la fois)</span></label>
              <input ref={galleryFileInput} id="gallery-photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple onChange={chooseGalleryFiles} />
              {!!(galleryPhotos.length || galleryFiles.length) && (
                <div className="admin-gallery-photos" aria-label="Photos de cette galerie">
                  {galleryPhotos.map((photo, index) => (
                    <div className="admin-gallery-photo" key={`${photo.url}-${index}`}>
                      <img src={photo.url} alt="" />
                      <span title={photo.nom}>{photo.nom}</span>
                      <button type="button" aria-label={`Supprimer ${photo.nom}`} onClick={() => setGalleryPhotos((current) => current.filter((_, photoIndex) => photoIndex !== index))}>Supprimer</button>
                    </div>
                  ))}
                  {galleryFiles.map((file, index) => (
                    <div className="admin-gallery-photo" key={`${file.name}-${index}`}>
                      <span className="admin-gallery-photo-placeholder" aria-hidden="true">+</span>
                      <span title={file.name}>{file.name}</span>
                      <button type="button" aria-label={`Supprimer ${file.name}`} onClick={() => setGalleryFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))}>Supprimer</button>
                    </div>
                  ))}
                </div>
              )}
              {!editingGallery && <label className="admin-inline-check"><input type="checkbox" checked={galleryForm.privee} onChange={(event) => setGalleryForm({ ...galleryForm, privee: event.target.checked })} /> Garder la galerie privée jusqu’à ce que le client soit prêt</label>}
              <button className="btn" type="submit" disabled={saving}>{saving ? "Enregistrement…" : editingGallery ? "Enregistrer la galerie" : "Créer la galerie"} <span aria-hidden="true">↗</span></button>
              {editingGallery && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingGallery(""); setGalleryForm({ reservation: "", titre: "", privee: true }); setGalleryPhotos([]); setGalleryFiles([]); if (galleryFileInput.current) galleryFileInput.current.value = ""; }}>Annuler la modification</button>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Galeries clients</p><h2>Galeries <span className="admin-count">{data.galleries.length}</span></h2></div></div>
            {data.galleries.map((gallery) => (
              <article className="admin-pack-item" key={gallery._id}>
                <div className="admin-pack-info"><span className="admin-status">{gallery.privee ? "Privée" : "Visible par le client"} · {gallery.photos?.length || 0} photos</span><h3>{gallery.titre || "Galerie sans titre"}</h3><p>{gallery.reservation?.client?.prenom} {gallery.reservation?.client?.nom} · {gallery.reservation?.typeReservation} · {reservationDate(gallery.reservation?.dateSeance)}</p></div>
                <div className="admin-pack-action"><button type="button" onClick={() => { setEditingGallery(gallery._id); setGalleryForm({ reservation: String(gallery.reservation?._id || gallery.reservation), titre: gallery.titre || "", privee: gallery.privee }); setGalleryPhotos(gallery.photos || []); setGalleryFiles([]); if (galleryFileInput.current) galleryFileInput.current.value = ""; window.scrollTo({ top: 0, behavior: "smooth" }); }}>Modifier les photos</button><button type="button" onClick={() => toggleGallery(gallery)}>{gallery.privee ? "Partager avec le client" : "Rendre privée"}</button><button type="button" onClick={() => deleteGallery(gallery)}>Supprimer</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "reservations" && (
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Demandes de séance</p><h2>Réservations <span className="admin-count">{data.reservations.length}</span></h2></div><span className="admin-panel-index">04</span></div>
          {!loading && !data.reservations.length && <p className="booking-help">Aucune réservation pour le moment.</p>}
          {data.reservations.map((reservation) => (
            <article className="admin-reservation-item" key={reservation._id}>
              <div className="admin-reservation-main">
                <span className={`admin-status${reservation.statutReservation === "confirmee" ? " is-active" : ""}`}>{reservationStatus(reservation.statutReservation)}</span>
                <h3>{reservation.client?.prenom} {reservation.client?.nom} <span>· {reservation.typeReservation}</span></h3>
                <p>{reservation.client?.email} {reservation.client?.telephone ? `· ${reservation.client.telephone}` : ""}</p>
                <p>{[reservation.service?.nom, reservation.pack?.nom].filter(Boolean).join(" + ") || (reservation.requestType === "custom" ? "Formule personnalisée" : "Aucune formule")} · {reservationDate(reservation.dateSeance)} · {reservation.disponibilite?.heureDebut ? `${reservation.disponibilite.heureDebut}–${reservation.disponibilite.heureFin}` : new Date(reservation.dateSeance).toISOString().slice(11, 16)}</p>
                {reservation.optionsSnapshot?.length > 0 && (
                  <p>Options : {reservation.optionsSnapshot.map((option) => `${option.name} (${formatCurrency(option.price)})`).join(" · ")}</p>
                )}
                {reservation.quoteRequired && <p className="admin-reservation-notes">La demande non listée nécessite un devis séparé.</p>}
                {reservation.description && <p className="admin-reservation-notes">{reservation.description}</p>}
              </div>
              <div className="admin-reservation-side"><strong>{reservation.quoteRequired ? "Sous-total connu : " : ""}{formatCurrency(reservation.montantTotal || 0)}</strong>
                {reservation.statutReservation === "en_attente" && <button type="button" onClick={() => updateReservation(reservation, "confirmer")}>Confirmer</button>}
                {reservation.statutReservation !== "annulee" && <button type="button" onClick={() => updateReservation(reservation, "annuler")}>Annuler</button>}
              </div>
            </article>
          ))}
        </section>
      )}

      {section === "tarifs" && (
        <>
          <section className="admin-panel">
            <div className="admin-panel-heading"><div><p className="eyebrow">Ajustements des prix des services</p><h2>{editingRule ? "Modifier une règle tarifaire" : "Ajouter une règle tarifaire"}</h2></div><span className="admin-panel-index">05</span></div>
            <form className="admin-pack-form" onSubmit={submitRule}>
              <label htmlFor="rule-name">Nom de la règle</label><input id="rule-name" value={ruleForm.nom} maxLength={100} onChange={(event) => setRuleForm({ ...ruleForm, nom: event.target.value })} required />
              <label htmlFor="rule-service">Service</label><select id="rule-service" value={ruleForm.service} onChange={(event) => setRuleForm({ ...ruleForm, service: event.target.value })} required><option value="">Choisissez un service</option>{data.services.map((service) => <option value={service._id} key={service._id}>{service.nom}</option>)}</select>
              <div className="admin-form-row">
                <div><label htmlFor="rule-type">Type d’ajustement</label><select id="rule-type" value={ruleForm.type} onChange={(event) => setRuleForm({ ...ruleForm, type: event.target.value })}><option value="montant">Montant fixe (TND)</option><option value="pourcentage">Pourcentage</option></select></div>
                <div><label htmlFor="rule-value">Valeur{ruleForm.type === "pourcentage" ? " (%)" : " (TND)"}</label><input id="rule-value" type="number" min="0" max={ruleForm.type === "pourcentage" ? 100 : undefined} value={ruleForm.valeur} onChange={(event) => setRuleForm({ ...ruleForm, valeur: event.target.value })} required /></div>
              </div>
              <button className="btn" type="submit" disabled={saving || !data.services.length}>{saving ? "Enregistrement…" : editingRule ? "Enregistrer la règle" : "Créer la règle tarifaire"} <span aria-hidden="true">↗</span></button>
              {editingRule && <button className="admin-cancel-edit" type="button" onClick={() => { setEditingRule(""); setRuleForm({ nom: "", service: "", type: "montant", valeur: "" }); }}>Annuler la modification</button>}
              {!data.services.length && <p className="booking-help">Créez un service avant d’ajouter une règle tarifaire.</p>}
            </form>
          </section>
          <section className="admin-panel admin-pack-list">
            <div className="admin-panel-heading"><div><p className="eyebrow">Ajustements tarifaires</p><h2>Règles tarifaires <span className="admin-count">{data.tarifs.length}</span></h2></div></div>
            {data.tarifs.map((rule) => (
              <article className={`admin-pack-item${rule.actif ? "" : " is-inactive"}`} key={rule._id}>
                <div className="admin-pack-info"><span className={`admin-status${rule.actif ? " is-active" : ""}`}>{rule.actif ? "Active" : "Inactive"} · {rule.service?.nom || "Service supprimé"}</span><h3>{rule.nom}</h3><p>{rule.type === "pourcentage" ? `${rule.valeur}%` : formatCurrency(rule.valeur)} d’ajustement</p></div>
                <div className="admin-pack-action"><button type="button" onClick={() => { setEditingRule(rule._id); setRuleForm({ nom: rule.nom, service: rule.service?._id || "", type: rule.type, valeur: String(rule.valeur) }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Modifier</button><button type="button" onClick={() => toggleRule(rule)}>{rule.actif ? "Désactiver" : "Activer"}</button></div>
              </article>
            ))}
          </section>
        </>
      )}

      {section === "packs" && <AdminPacks />}
      {section === "options" && <AdminOptions />}
    </div>
  );
}
