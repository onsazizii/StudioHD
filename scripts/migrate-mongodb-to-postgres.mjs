import { PrismaClient } from "@prisma/client";
import { MongoClient } from "mongodb";
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const sourceUri = process.env.MONGODB_URI;
const targetUri = process.env.DATABASE_URL;

if (!sourceUri || !targetUri) {
  throw new Error("Set both MONGODB_URI (source) and DATABASE_URL (PostgreSQL target) in .env.local.");
}

const mongo = new MongoClient(sourceUri);
const prisma = new PrismaClient();

function documentId(document) {
  const value = document?._id ?? document?.id;
  if (value === undefined || value === null) {
    throw new Error("A MongoDB document is missing its _id.");
  }
  return String(value);
}

function referenceId(value) {
  if (value === undefined || value === null) return null;
  return String(value?._id ?? value);
}

function mappedDate(value) {
  return value == null ? undefined : new Date(value);
}

function mapDocument(document, fields) {
  return Object.fromEntries(
    Object.entries(fields).filter(([, value]) => value !== undefined),
  );
}

function mapUser(document) {
  return mapDocument(document, {
    id: documentId(document),
    nom: document.nom,
    prenom: document.prenom,
    email: document.email,
    motDePasse: document.motDePasse,
    telephone: document.telephone,
    role: document.role,
    dateCreation: mappedDate(document.dateCreation),
  });
}

function mapService(document) {
  return mapDocument(document, {
    id: documentId(document),
    nom: document.nom,
    description: document.description,
    prixBase: document.prixBase,
    duree: document.duree,
    actif: document.actif,
  });
}

function mapPack(document) {
  return mapDocument(document, {
    id: documentId(document),
    nom: document.nom,
    description: document.description,
    prix: document.prix,
    actif: document.actif,
    options: (document.options || []).map((option) => ({
      id: documentId(option),
      nom: option.nom,
      prixSupplementaire: option.prixSupplementaire,
    })),
  });
}

function mapDisponibilite(document) {
  return mapDocument(document, {
    id: documentId(document),
    date: mappedDate(document.date),
    heureDebut: document.heureDebut,
    heureFin: document.heureFin,
    disponible: document.disponible,
  });
}

function mapReservation(document) {
  return mapDocument(document, {
    id: documentId(document),
    clientId: referenceId(document.clientId ?? document.client),
    requestType: typeof document.requestType === "string" ? document.requestType : undefined,
    packId: referenceId(document.packId ?? document.pack),
    serviceId: referenceId(document.serviceId ?? document.service),
    disponibiliteId: referenceId(document.disponibiliteId ?? document.disponibilite),
    dateSeance: mappedDate(document.dateSeance),
    typeReservation: document.typeReservation,
    statutReservation: document.statutReservation,
    montantTotal: document.montantTotal,
    description: document.description,
    dateReservation: mappedDate(document.dateReservation),
    updatedAt: mappedDate(document.updatedAt),
  });
}

function mapRegleTarifaire(document) {
  return mapDocument(document, {
    id: documentId(document),
    serviceId: referenceId(document.serviceId ?? document.service),
    nom: document.nom,
    type: document.type,
    valeur: document.valeur,
    actif: document.actif,
  });
}

function mapGalerie(document) {
  return mapDocument(document, {
    id: documentId(document),
    reservationId: referenceId(document.reservationId ?? document.reservation),
    titre: document.titre,
    privee: document.privee,
    photosJson: (document.photos || []).map((photo) => ({
      id: documentId(photo),
      nom: photo.nom,
      url: photo.url,
      dateAjout: mappedDate(photo.dateAjout)?.toISOString() ?? new Date().toISOString(),
    })),
    dateCreation: mappedDate(document.dateCreation),
  });
}

async function loadCollection(database, name) {
  return database.collection(name).find({}).toArray();
}

async function migrate() {
  await mongo.connect();
  const database = mongo.db();
  const [
    users,
    services,
    packs,
    disponibilites,
    reservations,
    regles,
    galeries,
  ] = await Promise.all([
    loadCollection(database, "users"),
    loadCollection(database, "services"),
    loadCollection(database, "packs"),
    loadCollection(database, "disponibilites"),
    loadCollection(database, "reservations"),
    loadCollection(database, "regletarifaires"),
    loadCollection(database, "galeries"),
  ]);

  const mappedPacks = packs.map(mapPack);
  const mappedGaleries = galeries.map(mapGalerie);
  const packOptionCount = mappedPacks.reduce((count, pack) => count + pack.options.length, 0);
  const galleryPhotoCount = mappedGaleries.reduce((count, gallery) => count + gallery.photosJson.length, 0);
  const cleanPacks = mappedPacks.map(({ options, ...pack }) => ({
    ...pack,
    options: options.map(({ id, nom, prixSupplementaire }) => ({ id, nom, prixSupplementaire })),
  }));
  const cleanGaleries = mappedGaleries.map(({ photosJson, ...gallery }) => ({
    ...gallery,
    photosJson: photosJson.map(({ id, nom, url, dateAjout }) => ({ id, nom, url, dateAjout })),
  }));

  const counts = await prisma.$transaction(async (tx) => {
    const targetCounts = await Promise.all([
      tx.user.count(),
      tx.service.count(),
      tx.pack.count(),
      tx.disponibilite.count(),
      tx.reservation.count(),
      tx.regleTarifaire.count(),
      tx.galerie.count(),
    ]);
    if (targetCounts.some((count) => count > 0)) {
      throw new Error("PostgreSQL target is not empty. No data was migrated.");
    }

    const insert = async (delegate, records) => {
      if (records.length) await delegate.createMany({ data: records });
    };

    await insert(tx.user, users.map(mapUser));
    await insert(tx.service, services.map(mapService));
    await insert(tx.pack, cleanPacks);
    await insert(tx.disponibilite, disponibilites.map(mapDisponibilite));
    await insert(tx.regleTarifaire, regles.map(mapRegleTarifaire));
    await insert(tx.reservation, reservations.map(mapReservation));
    await insert(tx.galerie, cleanGaleries);
    return {
      users: users.length,
      services: services.length,
      packs: packs.length,
      disponibilites: disponibilites.length,
      reservations: reservations.length,
      reglesTarifaires: regles.length,
      galeries: galeries.length,
    };
  }, { maxWait: 10000, timeout: 120000 });

  console.log("MongoDB transfer completed:", counts);
  console.log(`Preserved ${packOptionCount} pack options and ${galleryPhotoCount} legacy gallery photo records.`);
}

try {
  await migrate();
} catch (error) {
  console.error("MongoDB transfer failed:", error.message);
  process.exitCode = 1;
} finally {
  await Promise.all([mongo.close(), prisma.$disconnect()]);
}
