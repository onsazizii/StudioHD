import { randomUUID } from "node:crypto";

const legacyIdPattern = /^[a-f\d]{24}$/i;
const uuidPattern = /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i;

export function isValidId(value) {
  return typeof value === "string" && (legacyIdPattern.test(value) || uuidPattern.test(value));
}

export function newId() {
  return randomUUID();
}
