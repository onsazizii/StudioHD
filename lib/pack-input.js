import { isValidId, newId } from "@/lib/id";

export function validatePackInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Les informations de la formule sont requises." };
  }

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prix = input.prix === "" || input.prix === null ? Number.NaN : Number(input.prix);

  if (!nom || nom.length > 100) {
    return { error: "Le nom de la formule est obligatoire et ne doit pas dépasser 100 caractères." };
  }
  if (description.length > 1000) {
    return { error: "La description ne doit pas dépasser 1 000 caractères." };
  }
  if (!Number.isFinite(prix) || prix < 0) {
    return { error: "Saisissez un prix valide, positif ou nul, en TND." };
  }
  if (input.options !== undefined && !Array.isArray(input.options)) {
    return { error: "Les options de la formule doivent être indiquées sous forme de liste." };
  }

  const options = (input.options || []).map((option) => {
    if (!option || typeof option !== "object" || Array.isArray(option)) return null;
    const optionName = typeof option.nom === "string" ? option.nom.trim() : "";
    const optionPrice = option.prixSupplementaire === "" || option.prixSupplementaire === null
      ? Number.NaN
      : Number(option.prixSupplementaire);
    if (!optionName || optionName.length > 100 || !Number.isFinite(optionPrice) || optionPrice < 0) {
      return null;
    }
    return {
      id: isValidId(option._id) ? option._id : newId(),
      nom: optionName,
      prixSupplementaire: optionPrice,
    };
  });

  if (options.some((option) => option === null)) {
    return { error: "Chaque option doit avoir un nom et un prix valide, positif ou nul, en TND." };
  }
  if (options.length > 20) {
    return { error: "Une formule peut contenir au maximum 20 options." };
  }

  return { value: { nom, description, prix, options, actif: true } };
}
