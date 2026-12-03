import { isValidId } from "@/lib/id";

export function validateOptionInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Les informations de l’option sont requises." };
  }

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prixSupplementaire = input.prixSupplementaire === "" || input.prixSupplementaire === null
    ? Number.NaN
    : Number(input.prixSupplementaire);
  const serviceIds = input.serviceIds === undefined ? [] : input.serviceIds;
  const packIds = input.packIds === undefined ? [] : input.packIds;

  if (!nom || nom.length > 100) return { error: "Le nom de l’option est obligatoire et ne doit pas dépasser 100 caractères." };
  if (description.length > 1000) return { error: "La description ne doit pas dépasser 1 000 caractères." };
  if (!Number.isFinite(prixSupplementaire) || prixSupplementaire < 0) {
    return { error: "Saisissez un prix d’option valide, positif ou nul, en TND." };
  }
  if (
    !Array.isArray(serviceIds)
    || !serviceIds.every(isValidId)
    || new Set(serviceIds).size !== serviceIds.length
    || !Array.isArray(packIds)
    || !packIds.every(isValidId)
    || new Set(packIds).size !== packIds.length
  ) {
    return { error: "Sélectionnez des services et des formules valides pour cette option." };
  }

  return { value: { nom, description, prixSupplementaire, serviceIds, packIds } };
}
