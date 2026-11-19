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

async function readJson(response, fallbackMessage) {
  try {
    return await response.json();
  } catch {
    throw new Error(fallbackMessage);
  }
}

export default function Reservations() {
  const [packs, setPacks] = useState([]);
  const [slots, setSlots] = useState([]);
  const [packId, setPackId] = useState("");
  const [slotId, setSlotId] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [typeReservation, setTypeReservation] = useState("Weddings");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [aiEstimating, setAiEstimating] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [estimate, setEstimate] = useState(null);
  const [estimateError, setEstimateError] = useState("");
  const [aiEstimate, setAiEstimate] = useState(null);
  const [aiEstimateError, setAiEstimateError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadBookingOptions() {
      setLoading(true);
      setError("");

      try {
        const [packsResponse, slotsResponse] = await Promise.all([
          fetch("/api/packs"),
          fetch("/api/disponibilites"),
        ]);
        const [packsData, slotsData] = await Promise.all([
          readJson(packsResponse, "Packages could not be loaded."),
          readJson(slotsResponse, "Available times could not be loaded."),
        ]);

        if (!packsResponse.ok) {
          throw new Error(packsData.error || "Packages could not be loaded.");
        }
        if (!slotsResponse.ok) {
          throw new Error(slotsData.error || "Available times could not be loaded.");
        }
        if (!Array.isArray(packsData) || !Array.isArray(slotsData)) {
          throw new Error("Booking options are unavailable right now.");
        }

        if (active) {
          setPacks(packsData);
          setSlots(slotsData);
          const requestedPack = new URLSearchParams(window.location.search).get("pack");
          if (requestedPack && packsData.some((pack) => String(pack._id) === requestedPack)) {
            setPackId(requestedPack);
          }
        }
      } catch (loadError) {
        if (active) {
          setError(loadError.message || "Booking options could not be loaded.");
        }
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
  const slotsForDate = sessionDate
    ? slots.filter((slot) => new Date(slot.date).toISOString().slice(0, 10) === sessionDate)
    : [];

  function changePack(event) {
    setPackId(event.target.value);
    setOptions([]);
    setEstimate(null);
    setEstimateError("");
    setAiEstimate(null);
    setAiEstimateError("");
  }

  function changeSessionDate(event) {
    setSessionDate(event.target.value);
    setSlotId("");
  }

  function toggleOption(optionId) {
    setOptions((current) => current.includes(optionId)
      ? current.filter((id) => id !== optionId)
      : [...current, optionId]);
    setEstimate(null);
    setEstimateError("");
    setAiEstimate(null);
    setAiEstimateError("");
  }

  async function requestEstimate() {
    setEstimateError("");
    setEstimate(null);
    setEstimating(true);

    try {
      const response = await fetch("/api/estimations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packId, options }),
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

  async function requestAiEstimate() {
    setAiEstimateError("");
    setAiEstimate(null);
    setEstimate(null);
    setEstimateError("");
    setAiEstimating(true);

    try {
      const response = await fetch("/api/estimations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description, sessionType: typeReservation }),
      });
      const result = await readJson(response, "Your session suggestion could not be generated.");
      if (!response.ok) throw new Error(result.error || "Your session suggestion could not be generated.");
      setAiEstimate(result);
    } catch (suggestionError) {
      setAiEstimateError(suggestionError.message || "Your session suggestion could not be generated.");
    } finally {
      setAiEstimating(false);
    }
  }

  function acceptAiEstimate() {
    if (!aiEstimate?.matchFound) return;
    setPackId(aiEstimate.packId);
    setOptions(aiEstimate.extras.map((extra) => extra.id));
    setEstimate(aiEstimate);
    setEstimateError("");
    setAiEstimate(null);
  }

  async function submitReservation(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packId,
          dateSeance: sessionDate,
          disponibiliteId: slotId || undefined,
          typeReservation,
          description,
          options,
        }),
      });
      const result = await readJson(response, "Your booking could not be completed.");

      if (response.status === 401) {
        setError("Sign in to complete your booking.");
        return;
      }
      if (!response.ok) {
        throw new Error(result.error || "Your booking could not be completed.");
      }

      if (slotId) setSlots((current) => current.filter((slot) => String(slot._id) !== slotId));
      setSlotId("");
      setSessionDate("");
      setDescription("");
      setOptions([]);
      setNotice("Your session request has been received.");
    } catch (submitError) {
      setError(submitError.message || "Your booking could not be completed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="booking-page">
      <div className="booking-heading">
        <p className="eyebrow"><span className="eyebrow-mark" /> The next frame is yours</p>
        <h1>Book a<br /><span>session.</span></h1>
        <p>Choose a pack, request the date that suits you, and tell us a little about what you have in mind. A time is optional.</p>
      </div>

      <form className="booking-form" onSubmit={submitReservation}>
        <div className="booking-step">
          <span className="booking-step-number">01</span>
          <div className="booking-step-content">
            <h2>Describe your session</h2>
            <label htmlFor="booking-type">Photography</label>
            <select
              id="booking-type"
              value={typeReservation}
              onChange={(event) => {
                setTypeReservation(event.target.value);
                setAiEstimate(null);
                setAiEstimateError("");
                setEstimate(null);
                setEstimateError("");
              }}
            >
              <option>Weddings</option>
              <option>Baby shoots</option>
              <option>Events</option>
            </select>

            <label htmlFor="booking-notes">What are you planning?</label>
            <textarea
              id="booking-notes"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value);
                setAiEstimate(null);
                setAiEstimateError("");
                setEstimate(null);
                setEstimateError("");
              }}
              rows={4}
              maxLength={2000}
              placeholder="For example: a family portrait outdoors, 5 people, 2 hours, with 20 edited photos."
            />
            <p className="booking-help">
              Share the occasion, people, timing, style, or photos you have in mind.
              Your description is sent to OpenAI to match it to the studio&apos;s active packs.
            </p>
            <div className="estimate-panel">
              <button
                className="btn estimate-button"
                type="button"
                onClick={requestAiEstimate}
                disabled={!description.trim() || loading || aiEstimating}
              >
                {aiEstimating ? "Finding the right pack…" : "Suggest a pack with AI"}
                <span aria-hidden="true">↗</span>
              </button>
              {aiEstimateError && <p className="estimate-error" role="alert">{aiEstimateError}</p>}
              {aiEstimate && (
                <div className="estimate-result" role="status">
                  {aiEstimate.matchFound ? (
                    <>
                      <p className="estimate-recommendation">{aiEstimate.recommendation}</p>
                      <p><span>{aiEstimate.packName}</span><strong>{formatCurrency(aiEstimate.basePrice)}</strong></p>
                      {aiEstimate.extras.map((extra) => (
                        <p key={extra.id}><span>{extra.name}</span><strong>+{formatCurrency(extra.price)}</strong></p>
                      ))}
                      <p className="estimate-total"><span>Estimated price</span><strong>{formatCurrency(aiEstimate.total)}</strong></p>
                      <button className="btn estimate-button" type="button" onClick={acceptAiEstimate}>
                        Use this suggestion <span aria-hidden="true">↓</span>
                      </button>
                      <p className="estimate-disclaimer">{aiEstimate.disclaimer}</p>
                    </>
                  ) : (
                    <>
                      <p>{aiEstimate.recommendation}</p>
                      {aiEstimate.clarification && <p className="estimate-disclaimer">{aiEstimate.clarification}</p>}
                    </>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>

        <div className="booking-step">
          <span className="booking-step-number">02</span>
          <div className="booking-step-content">
            <h2>Choose or adjust a pack</h2>
            <label htmlFor="booking-pack">Session pack</label>
            <select id="booking-pack" value={packId} onChange={changePack} required disabled={loading}>
              <option value="">{loading ? "Loading packs…" : "Select a pack"}</option>
              {packs.map((pack) => (
                <option key={pack._id} value={pack._id}>
                  {pack.nom} — {formatCurrency(pack.prix)}
                </option>
              ))}
            </select>
            {!loading && packs.length === 0 && !error && (
              <p className="booking-help">No session packs are available yet. Please check back soon.</p>
            )}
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
            <div className="estimate-panel">
              <button
                className="btn estimate-button"
                type="button"
                onClick={requestEstimate}
                disabled={!packId || estimating}
              >
                {estimating ? "Calculating estimate…" : "Calculate my estimate"}
                <span aria-hidden="true">↗</span>
              </button>
              {estimateError && <p className="estimate-error" role="alert">{estimateError}</p>}
              {estimate && (
                <div className="estimate-result" role="status">
                  <p><span>{estimate.packName}</span><strong>{formatCurrency(estimate.basePrice)}</strong></p>
                  {estimate.extras.map((extra) => (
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
          <span className="booking-step-number">03</span>
          <div className="booking-step-content">
            <h2>Pick a date</h2>
            <label htmlFor="booking-date">Preferred session date</label>
            <input
              id="booking-date"
              type="date"
              value={sessionDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={changeSessionDate}
              required
              disabled={loading}
            />
            <p className="booking-help">You can request a date even if no time is listed. We&apos;ll confirm availability with you.</p>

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
            {!loading && sessionDate && slotsForDate.length === 0 && !error && (
              <p className="booking-help">No times are listed for this date. You can still request it and we&apos;ll get back to you.</p>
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
          <button className="btn" type="submit" disabled={loading || submitting || !packId || !sessionDate || !estimate}>
            {submitting ? "Sending request…" : "Request this session"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>
    </main>
  );
}
