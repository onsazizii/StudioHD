"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";
import { BOOKING_HOURS } from "@/lib/booking-hours";

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatSessionDate(date) {
  const key = new Date(date).toISOString().slice(0, 10);
  return new Date(`${key}T12:00:00`).toLocaleDateString("fr-TN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function isFutureHour(date, hour, now) {
  return new Date(`${date}T${hour}:00`) > now;
}

async function readJson(response, fallbackMessage) {
  try {
    return await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }
}

const packageOptions = [
  { id: "pack", title: "Choisir une formule existante", detail: "Commencez avec une formule proposée par le studio." },
  { id: "custom", title: "Créer une formule personnalisée", detail: "Composez votre séance avec des services et des options." },
];

function redirectToSignIn(packId, serviceId) {
  const nextUrl = new URL(window.location.href);
  if (packId) nextUrl.searchParams.set("pack", packId);
  else nextUrl.searchParams.delete("pack");
  if (serviceId) nextUrl.searchParams.set("service", serviceId);
  else nextUrl.searchParams.delete("service");
  const next = `${nextUrl.pathname}${nextUrl.search}`;
  window.location.assign(`/login?next=${encodeURIComponent(next)}`);
}

export default function ReservationsClient({ canBook = false }) {
  const [packs, setPacks] = useState([]);
  const [services, setServices] = useState([]);
  const [catalogOptions, setCatalogOptions] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [bookingMode, setBookingMode] = useState("pack");
  const [packId, setPackId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [selectedHour, setSelectedHour] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState([]);
  const [optionsLoading, setOptionsLoading] = useState(false);
  const [optionsError, setOptionsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [galleries, setGalleries] = useState([]);
  const [galleriesLoading, setGalleriesLoading] = useState(true);
  const [galleryError, setGalleryError] = useState("");
  const [galleryNeedsSignIn, setGalleryNeedsSignIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [estimateError, setEstimateError] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    let active = true;

    async function loadBookingOptions() {
      setLoading(true);
      setError("");

      try {
        const [packsResponse, servicesResponse, availabilityResponse] = await Promise.all([
          fetch("/api/packs"),
          fetch("/api/services"),
          fetch("/api/disponibilites"),
        ]);
        const [packsData, servicesData, availabilityData] = await Promise.all([
          readJson(packsResponse, "Les formules n’ont pas pu être chargées."),
          readJson(servicesResponse, "Les services n’ont pas pu être chargés."),
          readJson(availabilityResponse, "Les dates réservées n’ont pas pu être chargées."),
        ]);

        if (!packsResponse.ok) throw new Error(packsData.error || "Les formules n’ont pas pu être chargées.");
        if (!servicesResponse.ok) throw new Error(servicesData.error || "Les services n’ont pas pu être chargés.");
        if (!availabilityResponse.ok) throw new Error(availabilityData.error || "Les dates réservées n’ont pas pu être chargées.");
        if (
          !Array.isArray(packsData)
          || !Array.isArray(servicesData)
          || !Array.isArray(availabilityData?.unavailableDates)
        ) {
          throw new Error("Les options de réservation sont momentanément indisponibles.");
        }

        if (active) {
          setPacks(packsData);
          setServices(servicesData);
          setUnavailableDates(availabilityData.unavailableDates);
          const searchParams = new URLSearchParams(window.location.search);
          const requestedService = searchParams.get("service");
          const matchingService = servicesData.find((service) => String(service._id) === requestedService);
          if (matchingService) setServiceId(requestedService);
          const requestedPack = searchParams.get("pack");
          if (
            requestedPack
            && packsData.some((pack) => String(pack._id) === requestedPack)
          ) {
            setPackId(requestedPack);
          }
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Les options de réservation n’ont pas pu être chargées.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookingOptions();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAvailableOptions() {
      setOptionsLoading(true);
      setOptionsError("");
      setCatalogOptions([]);

      const params = new URLSearchParams();
      if (serviceId) params.set("serviceId", serviceId);
      if (bookingMode === "pack" && packId) params.set("packId", packId);

      try {
        const response = await fetch(`/api/options?${params.toString()}`);
        const data = await readJson(response, "Les options disponibles n’ont pas pu être chargées.");
        if (!response.ok) throw new Error(data.error || "Les options disponibles n’ont pas pu être chargées.");
        if (
          !Array.isArray(data)
          || data.some((option) => (
            !option
            || typeof option._id !== "string"
            || typeof option.nom !== "string"
            || !Number.isFinite(Number(option.prixSupplementaire))
          ))
        ) {
          throw new Error("Les options disponibles sont momentanément indisponibles.");
        }
        if (active) setCatalogOptions(data);
      } catch (loadError) {
        if (active) setOptionsError(loadError.message || "Les options disponibles n’ont pas pu être chargées.");
      } finally {
        if (active) setOptionsLoading(false);
      }
    }

    loadAvailableOptions();
    return () => {
      active = false;
    };
  }, [bookingMode, packId, serviceId]);

  useEffect(() => {
    let active = true;

    async function loadClientGalleries() {
      try {
        const response = await fetch("/api/galleries");
        const result = await readJson(response, "Vos galeries n’ont pas pu être chargées.");
        if (response.status === 401) {
          if (active) setGalleryNeedsSignIn(true);
          return;
        }
        if (!response.ok) throw new Error(result.error || "Vos galeries n’ont pas pu être chargées.");
        if (!Array.isArray(result)) throw new Error("Vos galeries n’ont pas pu être chargées.");
        if (active) setGalleries(result);
      } catch (loadError) {
        if (active) setGalleryError(loadError.message || "Vos galeries n’ont pas pu être chargées.");
      } finally {
        if (active) setGalleriesLoading(false);
      }
    }

    loadClientGalleries();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function refreshAvailability() {
      try {
        const response = await fetch("/api/disponibilites");
        const result = await readJson(response, "Les dates réservées n’ont pas pu être actualisées.");
        if (!response.ok) throw new Error(result.error || "Les dates réservées n’ont pas pu être actualisées.");
        if (!Array.isArray(result?.unavailableDates)) {
          throw new Error("Les dates réservées n’ont pas pu être actualisées.");
        }
        if (active) {
          setUnavailableDates(result.unavailableDates);
        }
      } catch (refreshError) {
        if (active) setError(refreshError.message || "Les dates réservées n’ont pas pu être actualisées.");
      }
    }

    window.addEventListener("focus", refreshAvailability);
    return () => {
      active = false;
      window.removeEventListener("focus", refreshAvailability);
    };
  }, []);

  const selectedPack = packs.find((pack) => String(pack._id) === packId);
  const selectedService = services.find((service) => String(service._id) === serviceId);
  const availableHours = BOOKING_HOURS;
  const selectableHours = sessionDate && sessionDate === dateKey(new Date())
    ? availableHours.filter((hour) => isFutureHour(sessionDate, hour, new Date()))
    : availableHours;
  const unavailableDateSet = new Set(unavailableDates);
  const todayKey = dateKey(new Date());
  const firstWeekday = (calendarMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = calendarMonth.toLocaleDateString("fr-TN", { month: "long", year: "numeric" });
  const canGoToPreviousMonth = calendarMonth.getFullYear() > new Date().getFullYear()
    || calendarMonth.getFullYear() === new Date().getFullYear() && calendarMonth.getMonth() > new Date().getMonth();
  const legacyPackOptions = bookingMode === "pack" && Array.isArray(selectedPack?.options)
    ? selectedPack.options
    : [];
  const availableOptionsById = new Map(
    [...legacyPackOptions, ...catalogOptions].map((option) => [
      String(option._id || option.id),
      option,
    ]),
  );
  const availableOptions = [...availableOptionsById.values()];
  const hasSelection = bookingMode === "pack"
    ? Boolean(packId)
    : Boolean(serviceId || options.length || description.trim());
  const canEstimate = hasSelection;

  function chooseBookingMode(mode) {
    setBookingMode(mode);
    if (mode === "custom") setPackId("");
    setOptions([]);
    setSelectedHour("");
    setEstimate(null);
    setEstimateError("");
    setError("");
  }

  function changePack(event) {
    setPackId(event.target.value);
    setSelectedHour("");
    setOptions([]);
    setEstimate(null);
    setEstimateError("");
  }

  function changeService(event) {
    setServiceId(event.target.value);
    setOptions([]);
    setSelectedHour("");
    setEstimate(null);
    setEstimateError("");
  }

  function chooseCalendarDate(key) {
    if (key < todayKey || unavailableDateSet.has(key)) return;
    setSessionDate(key);
    setSelectedHour("");
  }

  function changeCalendarMonth(amount) {
    setCalendarMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function toggleOption(optionId) {
    setOptions((current) => current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId]);
    setEstimate(null);
    setEstimateError("");
  }

  async function requestEstimate() {
    setEstimateError("");
    setEstimate(null);
    setEstimating(true);

    const request = {
      requestType: bookingMode,
      ...(bookingMode === "pack" ? { packId } : {}),
      ...(serviceId ? { serviceId } : {}),
      optionIds: options,
      description,
    };

    try {
      const response = await fetch("/api/estimations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result = await readJson(response, "L’estimation n’a pas pu être calculée.");
      if (!response.ok) throw new Error(result.error || "L’estimation n’a pas pu être calculée.");
      setEstimate(result);
    } catch (estimateError) {
      setEstimateError(estimateError.message || "L’estimation n’a pas pu être calculée.");
    } finally {
      setEstimating(false);
    }
  }

  async function submitReservation(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!canBook) {
      redirectToSignIn(bookingMode === "pack" ? packId : "", serviceId);
      return;
    }
    if (!sessionDate) {
      setError("Choisissez une date pour votre séance.");
      return;
    }
    if (!selectedHour) {
      setError("Choisissez un horaire disponible.");
      return;
    }
    if (unavailableDateSet.has(sessionDate)) {
      setError("Cette date vient d’être réservée. Choisissez-en une autre.");
      return;
    }
    setSubmitting(true);

    const request = {
      requestType: bookingMode,
      ...(bookingMode === "pack" ? { packId } : {}),
      ...(serviceId ? { serviceId } : {}),
      optionIds: options,
      dateSeance: sessionDate,
      heureSeance: selectedHour,
      typeReservation: selectedService?.nom || selectedPack?.nom || "Formule personnalisée",
      description,
    };

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result = await readJson(response, "Votre demande de réservation n’a pas pu être envoyée.");

      if (response.status === 401) {
        redirectToSignIn(bookingMode === "pack" ? packId : "", serviceId);
        return;
      }
      if (response.status === 403) throw new Error("Seuls les comptes clients peuvent réserver une séance.");
      if (!response.ok) throw new Error(result.error || "Votre demande de réservation n’a pas pu être envoyée.");

      setUnavailableDates((current) => [...new Set([...current, sessionDate])]);
      setPackId("");
      setServiceId("");
      setSelectedHour("");
      setSessionDate("");
      setDescription("");
      setOptions([]);
      setEstimate(null);
      setNotice("Votre demande de séance a bien été reçue.");
    } catch (submitError) {
      setError(submitError.message || "Votre demande de réservation n’a pas pu être envoyée.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="booking-page">
      <div className="booking-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> Le prochain instant est à vous</p>
        <h1>Réservez une<br /><span>séance.</span></h1>
        <p>Choisissez un service, ajoutez les options souhaitées, puis sélectionnez une formule ou créez la vôtre.</p>
      </div>

      <div className="booking-content">
        <section className="client-galleries" aria-labelledby="client-galleries-title">
          <div className="client-galleries-heading">
            <p className="eyebrow"><span className="eyebrow-mark" /> Partagées avec vous</p>
            <h2 id="client-galleries-title">Vos galeries</h2>
          </div>
          {galleriesLoading && <p className="booking-help" role="status">Recherche de galeries partagées…</p>}
          {!galleriesLoading && galleryNeedsSignIn && (
            <p className="booking-help">Connectez-vous pour voir les galeries que le studio a partagées avec vous. <Link href="/login">Se connecter <span aria-hidden="true">↗</span></Link></p>
          )}
          {!galleriesLoading && galleryError && <p className="client-gallery-error" role="alert">{galleryError}</p>}
          {!galleriesLoading && !galleryNeedsSignIn && !galleryError && galleries.length === 0 && (
            <p className="booking-help">Les galeries de vos séances apparaîtront ici lorsque le studio les partagera avec vous.</p>
          )}
          {!galleriesLoading && !galleryNeedsSignIn && !galleryError && galleries.length > 0 && (
            <div className="client-gallery-list">
              {galleries.map((gallery) => {
                const sessionDate = gallery.reservation?.dateSeance
                  ? formatSessionDate(gallery.reservation.dateSeance)
                  : "";
                return (
                  <article className="client-gallery" key={gallery._id}>
                    <div className="client-gallery-heading">
                      <h3>{gallery.titre || "Galerie de la séance"}</h3>
                      <p>
                        {[gallery.reservation?.typeReservation, sessionDate].filter(Boolean).join(" · ")}
                        {gallery.photos?.length > 0 && ` · ${gallery.photos.length} photo${gallery.photos.length === 1 ? "" : "s"}`}
                      </p>
                    </div>
                    {gallery.photos?.length > 0 ? (
                      <div className="client-gallery-photos">
                        {gallery.photos.map((photo) => (
                          <a
                            className="client-gallery-photo"
                            href={photo.url}
                            key={photo.id || photo._id || photo.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Ouvrir ${photo.nom}`}
                          >
                            <img src={photo.url} alt={photo.nom} loading="lazy" />
                          </a>
                        ))}
                      </div>
                    ) : (
                      <p className="booking-help">Cette galerie est prête, mais elle ne contient pas encore de photos.</p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <form className="booking-form" onSubmit={submitReservation}>
        <div className="booking-step">
          <span className="booking-step-number">01</span>
          <div className="booking-step-content">
            <h2>Commencez par un service</h2>
            <label htmlFor="booking-service">Service <span>(facultatif)</span></label>
            <select id="booking-service" value={serviceId} onChange={changeService} disabled={loading}>
              <option value="">{loading ? "Chargement des services…" : "Aucun service / choisir plus tard"}</option>
              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.nom} — {formatCurrency(service.prixBase)}
                </option>
              ))}
            </select>
            {!loading && services.length === 0 && <p className="booking-help">Aucun service actif pour le moment. Vous pouvez tout de même choisir une formule ou décrire une séance personnalisée.</p>}
            {selectedService?.description && <p className="booking-help">{selectedService.description}</p>}

            <h2 className="booking-subheading">Choisissez une formule ou créez la vôtre</h2>
            <div className="booking-choice-grid" role="group" aria-label="Choix de la formule">
              {packageOptions.map((option) => (
                <button
                  className={`booking-choice${bookingMode === option.id ? " is-selected" : ""}`}
                  type="button"
                  key={option.id}
                  aria-pressed={bookingMode === option.id}
                  onClick={() => chooseBookingMode(option.id)}
                >
                  <strong>{option.title}</strong>
                  <span>{option.detail}</span>
                </button>
              ))}
            </div>

            {bookingMode === "pack" && (
              <>
                <label htmlFor="booking-pack">Formule</label>
                <select id="booking-pack" value={packId} onChange={changePack} required={canBook} disabled={loading}>
                  <option value="">{loading ? "Chargement des formules…" : "Choisissez une formule"}</option>
                  {packs.map((pack) => (
                    <option key={pack._id} value={pack._id}>
                      {pack.nom} — {formatCurrency(pack.prix)}
                    </option>
                  ))}
                </select>
                {!loading && packs.length === 0 && <p className="booking-help">Aucune formule active pour le moment. Créez plutôt une formule personnalisée.</p>}
                {selectedPack?.description && <p className="booking-help">{selectedPack.description}</p>}
              </>
            )}

            <fieldset className="booking-extras">
              <legend>Options disponibles</legend>
              {optionsLoading && <p className="booking-help" role="status">Chargement des options disponibles…</p>}
              {optionsError && <p className="booking-error" role="alert">{optionsError}</p>}
              {!optionsLoading && !optionsError && availableOptions.length === 0 && (
                <p className="booking-help">Aucune option supplémentaire n’est disponible pour cette sélection.</p>
              )}
              {availableOptions.map((option) => {
                const optionId = String(option._id || option.id);
                return (
                  <label className="booking-checkbox" key={optionId}>
                    <input
                      type="checkbox"
                      checked={options.includes(optionId)}
                      onChange={() => toggleOption(optionId)}
                      disabled={optionsLoading || Boolean(optionsError)}
                    />
                    <span>{option.nom}</span>
                    <span>+{formatCurrency(option.prixSupplementaire)}</span>
                  </label>
                );
              })}
            </fieldset>

            <label htmlFor="booking-notes">Une demande non listée ? <span>(facultatif)</span></label>
            <textarea
              id="booking-notes"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setEstimate(null);
                setEstimateError("");
              }}
              rows={4}
              maxLength={2000}
              placeholder="Décrivez une demande supplémentaire, comme une prise de vue par drone. Le studio vous proposera un devis séparé."
            />
            <p className="booking-help">Le studio étudiera et chiffrera séparément les demandes non listées. Elles ne sont pas incluses dans l’estimation.</p>

            <div className="estimate-panel">
              <button
                className="btn estimate-button"
                type="button"
                onClick={requestEstimate}
                disabled={!canEstimate || loading || optionsLoading || estimating}
              >
                {estimating ? "Calcul de l’estimation…" : "Calculer l’estimation"}
                <span aria-hidden="true">↗</span>
              </button>
              {estimateError && <p className="estimate-error" role="alert">{estimateError}</p>}
              {estimate && (
                <div className="estimate-result" role="status">
                  {estimate.baseItems?.map((item) => (
                    <p key={`${item.type}-${item.id}`}><span>{item.name}</span><strong>{formatCurrency(item.price)}</strong></p>
                  ))}
                  {estimate.extras?.map((extra) => (
                    <p key={extra.id}><span>{extra.name}</span><strong>+{formatCurrency(extra.price)}</strong></p>
                  ))}
                  <p className="estimate-total">
                    <span>{estimate.requiresQuote ? "Sous-total des éléments connus" : "Prix estimé"}</span>
                    <strong>{estimate.requiresQuote && estimate.total === 0 ? "Devis nécessaire" : formatCurrency(estimate.total)}</strong>
                  </p>
                  <p className="estimate-disclaimer">{estimate.disclaimer}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="booking-step">
          <span className="booking-step-number">02</span>
          <div className="booking-step-content">
            <h2>Choisissez une date</h2>
            <div className="booking-calendar" role="group" aria-label="Choisir la date souhaitée pour la séance">
              <p className="booking-calendar-label">Date souhaitée</p>
              <div className="booking-calendar-heading">
                <button
                  type="button"
                  aria-label="Mois précédent"
                  onClick={() => changeCalendarMonth(-1)}
                  disabled={!canGoToPreviousMonth || loading}
                >
                  ‹
                </button>
                <strong aria-live="polite">{monthLabel}</strong>
                <button
                  type="button"
                  aria-label="Mois suivant"
                  onClick={() => changeCalendarMonth(1)}
                  disabled={loading}
                >
                  ›
                </button>
              </div>
              <div className="booking-calendar-weekdays" aria-hidden="true">
                {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((weekday) => (
                  <span key={weekday}>{weekday}</span>
                ))}
              </div>
              <div className="booking-calendar-grid">
                {calendarCells.map((day, index) => {
                  if (day === null) return <span className="booking-calendar-empty" key={`empty-${index}`} aria-hidden="true" />;
                  const key = dateKey(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day));
                  const fullyBooked = unavailableDateSet.has(key);
                  const pastDate = key < todayKey;
                  const accessibleDate = new Date(`${key}T12:00:00`).toLocaleDateString("fr-TN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  });
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`booking-calendar-day${sessionDate === key ? " is-selected" : ""}${fullyBooked ? " is-unavailable" : ""}`}
                      aria-label={`${accessibleDate}${fullyBooked ? ", complet" : ""}`}
                      aria-pressed={sessionDate === key}
                      title={fullyBooked ? "Complet" : undefined}
                      disabled={loading || pastDate || fullyBooked}
                      onClick={() => chooseCalendarDate(key)}
                    >
                      {day}
                      {fullyBooked && <span>Complet</span>}
                    </button>
                  );
                })}
              </div>
              <p className="booking-calendar-legend">
                <span className="booking-calendar-legend-full" aria-hidden="true" /> Les dates déjà réservées ne sont plus disponibles.
              </p>
              <p className="booking-help" aria-live="polite">
                {sessionDate
                  ? `Date sélectionnée : ${new Date(`${sessionDate}T12:00:00`).toLocaleDateString("fr-TN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`
                  : "Choisissez une date disponible à venir."}
              </p>
            </div>

            <label htmlFor="booking-hour">Choisissez un horaire</label>
            <select
              id="booking-hour"
              value={selectedHour}
              onChange={(event) => setSelectedHour(event.target.value)}
              disabled={loading || !sessionDate || selectableHours.length === 0}
              required={canBook}
            >
              <option value="">
                {loading
                  ? "Chargement des horaires…"
                  : !sessionDate
                    ? "Choisissez d’abord une date"
                    : !selectableHours.length
                      ? "Aucun horaire futur disponible"
                      : "Choisissez un horaire"}
              </option>
              {selectableHours.map((hour) => (
                <option key={hour} value={hour}>{hour}</option>
              ))}
            </select>
            <p className="booking-help">Les créneaux sont proposés chaque heure, de 9 h à 3 h le lendemain.</p>
            {!loading && sessionDate && availableHours.length > 0 && !selectableHours.length && (
              <p className="booking-help">Il ne reste aucun horaire aujourd’hui. Choisissez une autre date.</p>
            )}
          </div>
        </div>

        {!canBook && (
          <p className="booking-help">Découvrez les services, les formules et les dates disponibles. Connectez-vous avec un compte client pour envoyer une demande.</p>
        )}
        {error && (
          <div className="booking-message booking-error" role="alert">
            <p>{error}</p>
          </div>
        )}
        {notice && <p className="booking-message booking-success" role="status">{notice}</p>}

        <div className="booking-submit">
          <p>
            {estimate?.requiresQuote ? "Sous-total des éléments connus" : "Prix estimé"}
            <strong>
              {!estimate
                ? "Calculez d’abord l’estimation"
                : estimate.requiresQuote && estimate.total === 0
                  ? "Devis nécessaire"
                  : formatCurrency(estimate.total)}
            </strong>
          </p>
          <button className="btn" type="submit" disabled={loading || (canBook && (submitting || !hasSelection || !sessionDate || !selectedHour || !estimate))}>
            {!canBook ? "Connectez-vous pour réserver" : submitting ? "Envoi de la demande…" : "Envoyer la demande"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
        </form>
      </div>
    </main>
  );
}
