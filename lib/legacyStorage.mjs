export const LEGACY_ELHODA_STORAGE_KEYS = [
  "elhoda-cart-v1",
  "elhodaDemoUserId",
  "elhodaDemoCart",
  "elhodaDemoFavs",
];

export function clearLegacyElhodaLocalStorage(storage) {
  for (const key of LEGACY_ELHODA_STORAGE_KEYS) {
    storage.removeItem(key);
  }
}
