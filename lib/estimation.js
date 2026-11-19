export function calculatePackEstimate(pack, optionIds = []) {
  if (!Array.isArray(optionIds) || new Set(optionIds).size !== optionIds.length) return null;

  const extras = pack.options
    .filter((option) => optionIds.includes(String(option.id || option._id)))
    .map((option) => ({
      id: String(option.id || option._id),
      name: option.nom,
      price: Number(option.prixSupplementaire),
    }));

  if (extras.length !== optionIds.length) return null;

  const basePrice = Number(pack.prix);
  const total = basePrice + extras.reduce((sum, option) => sum + option.price, 0);

  if (!Number.isFinite(basePrice) || !Number.isFinite(total)) return null;

  return {
    packId: String(pack.id || pack._id),
    packName: pack.nom,
    basePrice,
    extras,
    total,
    currency: "TND",
  };
}
