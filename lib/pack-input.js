import { isValidObjectId, newObjectId } from "@/lib/object-id";

export function validatePackInput(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { error: "Pack details are required." };
  }

  const nom = typeof input.nom === "string" ? input.nom.trim() : "";
  const description = typeof input.description === "string" ? input.description.trim() : "";
  const prix = input.prix === "" || input.prix === null ? Number.NaN : Number(input.prix);

  if (!nom || nom.length > 100) {
    return { error: "Pack name is required and must be 100 characters or fewer." };
  }
  if (description.length > 1000) {
    return { error: "Description must be 1,000 characters or fewer." };
  }
  if (!Number.isFinite(prix) || prix < 0) {
    return { error: "Enter a valid non-negative TND price." };
  }
  if (input.options !== undefined && !Array.isArray(input.options)) {
    return { error: "Pack options must be a list." };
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
      id: isValidObjectId(option._id) ? option._id : newObjectId(),
      nom: optionName,
      prixSupplementaire: optionPrice,
    };
  });

  if (options.some((option) => option === null)) {
    return { error: "Each extra needs a name and a valid non-negative TND price." };
  }
  if (options.length > 20) {
    return { error: "A pack can have at most 20 extras." };
  }

  return { value: { nom, description, prix, options, actif: true } };
}
