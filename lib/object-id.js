import { randomBytes } from "node:crypto";

export function isValidObjectId(value) {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value);
}

export function newObjectId() {
  return randomBytes(12).toString("hex");
}
