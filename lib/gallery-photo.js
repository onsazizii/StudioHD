export function isAllowedGalleryPhotoUrl(url) {
  if (/^\/api\/gallery-photos\/(?:[a-f\d]{24}|[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12})\/[a-f\d-]{36}\.(?:jpe?g|png|webp|gif)$/i.test(url)) return true;
  try {
    return ["http:", "https:"].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}
