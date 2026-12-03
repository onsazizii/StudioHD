import { prisma } from "@/lib/db";
import { isValidId } from "@/lib/id";

export async function calculateBookingPrice({ packId = "", serviceId = "", optionIds = [] }) {
  if ((packId && !isValidId(packId)) || (serviceId && !isValidId(serviceId))) {
    return { error: "Sélectionnez un service et une formule valides." };
  }
  if (
    !Array.isArray(optionIds)
    || !optionIds.every(isValidId)
    || new Set(optionIds).size !== optionIds.length
  ) {
    return { error: "Sélectionnez des options valides." };
  }

  const [pack, service] = await Promise.all([
    packId ? prisma.pack.findFirst({ where: { id: packId, actif: true } }) : null,
    serviceId ? prisma.service.findFirst({ where: { id: serviceId, actif: true } }) : null,
  ]);
  if (packId && !pack) return { error: "Formule introuvable." };
  if (serviceId && !service) return { error: "Service introuvable." };

  const packOptions = Array.isArray(pack?.options) ? pack.options : [];
  const extras = [];
  const catalogOptionIds = [];
  for (const id of optionIds) {
    const packOption = packOptions.find((option) => String(option?.id || option?._id) === id);
    if (!packOption) {
      catalogOptionIds.push(id);
      continue;
    }

    const price = Number(packOption.prixSupplementaire);
    const name = typeof packOption.nom === "string" ? packOption.nom : "";
    if (!name || !Number.isFinite(price) || price < 0) return { error: "Une option sélectionnée de la formule comporte des informations invalides." };
    extras.push({ id, name, price, source: "pack" });
  }

  if (catalogOptionIds.length) {
    const catalogOptions = await prisma.option.findMany({
      where: { id: { in: catalogOptionIds }, actif: true },
      include: {
        services: { select: { id: true } },
        packs: { select: { id: true } },
      },
    });
    if (catalogOptions.length !== catalogOptionIds.length) return { error: "Une ou plusieurs options sélectionnées ne sont plus disponibles." };

    for (const option of catalogOptions) {
      const isGlobal = !option.services.length && !option.packs.length;
      const appliesToService = service && option.services.some((item) => item.id === service.id);
      const appliesToPack = pack && option.packs.some((item) => item.id === pack.id);
      if (!isGlobal && !appliesToService && !appliesToPack) {
        return { error: `${option.nom} is not available for this service or pack.` };
      }

      const price = Number(option.prixSupplementaire);
      if (!Number.isFinite(price) || price < 0) return { error: `Le prix de l’option « ${option.nom} » est invalide.` };
      extras.push({ id: option.id, name: option.nom, price, source: "catalog" });
    }
  }

  const baseItems = [];
  if (service) {
    const price = Number(service.prixBase);
    if (!Number.isFinite(price) || price < 0) return { error: "Le prix de base de ce service est invalide." };
    baseItems.push({ id: service.id, name: service.nom, price, type: "service" });
  }
  if (pack) {
    const price = Number(pack.prix);
    if (!Number.isFinite(price) || price < 0) return { error: "Le prix de cette formule est invalide." };
    baseItems.push({ id: pack.id, name: pack.nom, price, type: "pack" });
  }

  const total = [...baseItems, ...extras].reduce((sum, item) => sum + item.price, 0);
  if (!Number.isFinite(total)) return { error: "Le total de la réservation n’a pas pu être calculé." };

  return { pack, service, baseItems, extras, total };
}
