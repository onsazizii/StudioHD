"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/currency";

function formatSlot(slot) {
  const date = new Date(slot.date);
  const day = date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return `${day} · ${slot.heureDebut}–${slot.heureFin}`;
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function slotDateKey(date) {
  return new Date(date).toISOString().slice(0, 10);
}

async function readJson(response, fallbackMessage) {
  try {
    return await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }
}

const bookingOptions = [
  { id: "pack", title: "Choose an existing pack", detail: "Pick a ready-made package and optional extras." },
  { id: "service", title: "Choose a service", detail: "Select one studio service at its base price." },
  { id: "custom", title: "Create a custom package", detail: "Choose a base service and describe your preferences." },
];

export default function Reservations() {
  const [packs, setPacks] = useState([]);
  const [services, setServices] = useState([]);
  const [slots, setSlots] = useState([]);
  const [unavailableDates, setUnavailableDates] = useState([]);
  const [bookingMode, setBookingMode] = useState("pack");
  const [packId, setPackId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [slotId, setSlotId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [typeReservation, setTypeReservation] = useState("Weddings");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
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
        const [packsResponse, servicesResponse, slotsResponse] = await Promise.all([
          fetch("/api/packs"),
          fetch("/api/services"),
          fetch("/api/disponibilites"),
        ]);
        const [packsData, servicesData, availabilityData] = await Promise.all([
          readJson(packsResponse, "Packages could not be loaded."),
          readJson(servicesResponse, "Services could not be loaded."),
          readJson(slotsResponse, "Available times could not be loaded."),
        ]);

        if (!packsResponse.ok) throw new Error(packsData.error || "Packages could not be loaded.");
        if (!servicesResponse.ok) throw new Error(servicesData.error || "Services could not be loaded.");
        if (!slotsResponse.ok) throw new Error(slotsData.error || "Available times could not be loaded.");
        if (
          !Array.isArray(packsData)
          || !Array.isArray(servicesData)
          || !Array.isArray(availabilityData?.slots)
          || !Array.isArray(availabilityData?.unavailableDates)
        ) {
          throw new Error("Booking options are unavailable right now.");
        }

        if (active) {
          setPacks(packsData);
          setServices(servicesData);
          setSlots(availabilityData.slots);
          setUnavailableDates(availabilityData.unavailableDates);
          const requestedPack = new URLSearchParams(window.location.search).get("pack");
          if (requestedPack && packsData.some((pack) => String(pack._id) === requestedPack)) {
            setPackId(requestedPack);
          }
        }
      } catch (loadError) {
        if (active) setError(loadError.message || "Booking options could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadBookingOptions();
    return () => {
      active = false;
    };
  }, []);

  const selectedPack = packs.find((pack) => String(pack._id) === packId);
  const selectedService = services.find((service) => String(service._id) === serviceId);
  const slotsForDate = sessionDate
    ? slots.filter((slot) => slotDateKey(slot.date) === sessionDate)
    : [];
  const unavailableDateSet = new Set(unavailableDates);
  const todayKey = dateKey(new Date());
  const firstWeekday = (calendarMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const calendarCells = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];
  const monthLabel = calendarMonth.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const canGoToPreviousMonth = calendarMonth.getFullYear() > new Date().getFullYear()
    || calendarMonth.getFullYear() === new Date().getFullYear() && calendarMonth.getMonth() > new Date().getMonth();
  const hasSelection = bookingMode === "pack" ? Boolean(packId) : Boolean(serviceId);
  const canEstimate = hasSelection && (bookingMode !== "custom" || Boolean(description.trim()));

  function chooseBookingMode(mode) {
    setBookingMode(mode);
    setEstimate(null);
    setEstimateError("");
    setError("");
  }

  function changePack(event) {
    setPackId(event.target.value);
    setOptions([]);
    setEstimate(null);
    setEstimateError("");
  }

  function changeService(event) {
    setServiceId(event.target.value);
    setEstimate(null);
    setEstimateError("");
  }

  function chooseCalendarDate(key) {
    if (key < todayKey || unavailableDateSet.has(key)) return;
    setSessionDate(key);
    setSlotId("");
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

    const request = bookingMode === "pack"
      ? { requestType: "pack", packId, options }
      : { requestType: bookingMode, serviceId, description };

    try {
      const response = await fetch("/api/estimations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result = await readJson(response, "Your estimate could not be calculated.");
      if (!response.ok) throw new Error(result.error || "Your estimate could not be calculated.");
      setEstimate(result);
    } catch (estimateError) {
      setEstimateError(estimateError.message || "Your estimate could not be calculated.");
    } finally {
      setEstimating(false);
    }
  }

  async function submitReservation(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!sessionDate) {
      setError("Choose a session date.");
      return;
    }
    if (unavailableDateSet.has(sessionDate)) {
      setError("That date has become fully booked. Choose another date.");
      return;
    }
    setSubmitting(true);

    const request = {
      requestType: bookingMode,
      ...(bookingMode === "pack" ? { packId, options } : { serviceId }),
      dateSeance: sessionDate,
      disponibiliteId: slotId || undefined,
      typeReservation,
      description,
    };

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      const result = await readJson(response, "Your booking could not be completed.");

      if (response.status === 401) {
        setError("Sign in to complete your booking.");
        return;
      }
      if (!response.ok) throw new Error(result.error || "Your booking could not be completed.");

      if (slotId) {
        const bookedSlot = slots.find((slot) => String(slot._id) === slotId);
        const bookedDate = bookedSlot ? slotDateKey(bookedSlot.date) : null;
        const remainingSlots = slots.filter((slot) => String(slot._id) !== slotId);
        setSlots(remainingSlots);
        if (bookedDate && !remainingSlots.some((slot) => slotDateKey(slot.date) === bookedDate)) {
          setUnavailableDates((current) => [...new Set([...current, bookedDate])]);
        }
      }
      setPackId("");
      setServiceId("");
      setSlotId("");
      setSessionDate("");
      setDescription("");
      setOptions([]);
      setEstimate(null);
      setNotice("Your session request has been received.");
    } catch (submitError) {
      setError(submitError.message || "Your booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  }

  const estimateName = estimate?.packName || estimate?.serviceName;

  return (
    <main className="booking-page">
      <div className="booking-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> The next frame is yours</p>
        <h1>Book a<br /><span>session.</span></h1>
        <p>Choose a ready-made pack, book one service, or describe a custom session. We&apos;ll confirm the final details with you.</p>
      </div>

      <form className="booking-form" onSubmit={submitReservation}>
        <div className="booking-step">
          <span className="booking-step-number">01</span>
          <div className="booking-step-content">
            <h2>How would you like to book?</h2>
            <div className="booking-choice-grid" role="group" aria-label="Booking option">
              {bookingOptions.map((option) => (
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

            <label htmlFor="booking-type">Photography type</label>
            <select id="booking-type" value={typeReservation} onChange={(event) => setTypeReservation(event.target.value)}>
              <option>Weddings</option>
              <option>Baby shoots</option>
              <option>Events</option>
            </select>

            {bookingMode === "pack" && (
              <>
                <label htmlFor="booking-pack">Session pack</label>
                <select id="booking-pack" value={packId} onChange={changePack} required disabled={loading}>
                  <option value="">{loading ? "Loading packs…" : "Select a pack"}</option>
                  {packs.map((pack) => (
                    <option key={pack._id} value={pack._id}>
                      {pack.nom} — {formatCurrency(pack.prix)}
                    </option>
                  ))}
                </select>
                {!loading && packs.length === 0 && <p className="booking-help">No active packs are available. Choose a service or custom request instead.</p>}
                {selectedPack?.description && <p className="booking-help">{selectedPack.description}</p>}
                {selectedPack?.options?.length > 0 && (
                  <fieldset className="booking-extras">
                    <legend>Optional extras</legend>
                    {selectedPack.options.map((option) => (
                      <label className="booking-checkbox" key={option._id}>
                        <input
                          type="checkbox"
                          checked={options.includes(String(option._id))}
                          onChange={() => toggleOption(String(option._id))}
                        />
                        <span>{option.nom}</span>
                        <span>+{formatCurrency(option.prixSupplementaire)}</span>
                      </label>
                    ))}
                  </fieldset>
                )}
              </>
            )}

            {bookingMode !== "pack" && (
              <>
                <label htmlFor="booking-service">{bookingMode === "custom" ? "Base service" : "Service"}</label>
                <select id="booking-service" value={serviceId} onChange={changeService} required disabled={loading}>
                  <option value="">{loading ? "Loading services…" : "Select a service"}</option>
                  {services.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.nom} — {formatCurrency(service.prixBase)}
                    </option>
                  ))}
                </select>
                {!loading && services.length === 0 && <p className="booking-help">No active services are available yet.</p>}
                {selectedService?.description && <p className="booking-help">{selectedService.description}</p>}
              </>
            )}

            {bookingMode !== "pack" && (
              <>
                <label htmlFor="booking-notes">
                  {bookingMode === "custom" ? "Your preferences" : "Session notes"}
                  {bookingMode === "service" && <span> (optional)</span>}
                </label>
                <textarea
                  id="booking-notes"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  maxLength={2000}
                  placeholder={bookingMode === "custom"
                    ? "Describe the style, timing, people, or special requests you have in mind."
                    : "Add any details that will help us prepare for your session."}
                  required={bookingMode === "custom"}
                />
                {bookingMode === "custom" && (
                  <p className="booking-help">AI suggestions will be added later. For now, your preferences help the studio prepare a custom quote.</p>
                )}
              </>
            )}

            {bookingMode === "pack" && (
              <>
                <label htmlFor="booking-pack-notes">Session notes <span>(optional)</span></label>
                <textarea
                  id="booking-pack-notes"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={3}
                  maxLength={2000}
                  placeholder="Share any details or requests for your session."
                />
              </>
            )}

            <div className="estimate-panel">
              <button
                className="btn estimate-button"
                type="button"
                onClick={requestEstimate}
                disabled={!canEstimate || loading || estimating}
              >
                {estimating ? "Calculating estimate…" : "Calculate price estimate"}
                <span aria-hidden="true">↗</span>
              </button>
              {estimateError && <p className="estimate-error" role="alert">{estimateError}</p>}
              {estimate && (
                <div className="estimate-result" role="status">
                  <p><span>{estimateName}</span><strong>{formatCurrency(estimate.basePrice)}</strong></p>
                  {estimate.extras?.map((extra) => (
                    <p key={extra.id}><span>{extra.name}</span><strong>+{formatCurrency(extra.price)}</strong></p>
                  ))}
                  <p className="estimate-total"><span>Estimated price</span><strong>{formatCurrency(estimate.total)}</strong></p>
                  <p className="estimate-disclaimer">{estimate.disclaimer}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="booking-step">
          <span className="booking-step-number">02</span>
          <div className="booking-step-content">
            <h2>Choose a date</h2>
            <div className="booking-calendar" role="group" aria-label="Choose a preferred session date">
              <p className="booking-calendar-label">Preferred session date</p>
              <div className="booking-calendar-heading">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => changeCalendarMonth(-1)}
                  disabled={!canGoToPreviousMonth || loading}
                >
                  ‹
                </button>
                <strong aria-live="polite">{monthLabel}</strong>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => changeCalendarMonth(1)}
                  disabled={loading}
                >
                  ›
                </button>
              </div>
              <div className="booking-calendar-weekdays" aria-hidden="true">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((weekday) => (
                  <span key={weekday}>{weekday}</span>
                ))}
              </div>
              <div className="booking-calendar-grid">
                {calendarCells.map((day, index) => {
                  if (day === null) return <span className="booking-calendar-empty" key={`empty-${index}`} aria-hidden="true" />;
                  const key = dateKey(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), day));
                  const fullyBooked = unavailableDateSet.has(key);
                  const pastDate = key < todayKey;
                  return (
                    <button
                      type="button"
                      key={key}
                      className={`booking-calendar-day${sessionDate === key ? " is-selected" : ""}${fullyBooked ? " is-unavailable" : ""}`}
                      aria-label={`${key}${fullyBooked ? ", fully booked" : ""}`}
                      aria-pressed={sessionDate === key}
                      title={fullyBooked ? "Fully booked" : undefined}
                      disabled={loading || pastDate || fullyBooked}
                      onClick={() => chooseCalendarDate(key)}
                    >
                      {day}
                      {fullyBooked && <span>Full</span>}
                    </button>
                  );
                })}
              </div>
              <p className="booking-calendar-legend">
                <span className="booking-calendar-legend-full" aria-hidden="true" /> Full dates have no available times. Dates without published times can still be requested.
              </p>
              <p className="booking-help" aria-live="polite">
                {sessionDate
                  ? `Selected: ${new Date(`${sessionDate}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`
                  : "Select an available future date."}
              </p>
            </div>

            <label htmlFor="booking-slot">Preferred time <span>(optional)</span></label>
            <select
              id="booking-slot"
              value={slotId}
              onChange={(event) => setSlotId(event.target.value)}
              disabled={loading || !sessionDate || slotsForDate.length === 0}
            >
              <option value="">{loading ? "Loading times…" : sessionDate ? "No time preference" : "Choose a date first"}</option>
              {slotsForDate.map((slot) => (
                <option key={slot._id} value={slot._id}>{formatSlot(slot)}</option>
              ))}
            </select>
            {!loading && sessionDate && slotsForDate.length === 0 && (
              <p className="booking-help">No times are listed for this date. You can still request it.</p>
            )}
          </div>
        </div>

        {error && (
          <div className="booking-message booking-error" role="alert">
            <p>{error}</p>
            {error === "Sign in to complete your booking." && (
              <Link href="/login">Sign in <span aria-hidden="true">↗</span></Link>
            )}
          </div>
        )}
        {notice && <p className="booking-message booking-success" role="status">{notice}</p>}

        <div className="booking-submit">
          <p>Estimated price <strong>{estimate ? formatCurrency(estimate.total) : "Calculate first"}</strong></p>
          <button className="btn" type="submit" disabled={loading || submitting || !hasSelection || !sessionDate || !estimate}>
            {submitting ? "Sending request…" : "Request this session"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>
    </main>
  );
}
