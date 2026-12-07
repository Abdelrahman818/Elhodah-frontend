import assert from "node:assert/strict";
import test from "node:test";
import {
  clearLegacyElhodaLocalStorage,
  LEGACY_ELHODA_STORAGE_KEYS,
} from "../lib/legacyStorage.mjs";

test("clears legacy Elhoda data without touching unrelated local storage", () => {
  const values = new Map([
    ...LEGACY_ELHODA_STORAGE_KEYS.map((key) => [key, "old-data"]),
    ["firebase:authUser:test", "auth-session"],
    ["another-app-setting", "keep"],
  ]);
  const storage = {
    removeItem(key) {
      values.delete(key);
    },
  };

  clearLegacyElhodaLocalStorage(storage);

  for (const key of LEGACY_ELHODA_STORAGE_KEYS) {
    assert.equal(values.has(key), false);
  }
  assert.equal(values.get("firebase:authUser:test"), "auth-session");
  assert.equal(values.get("another-app-setting"), "keep");
});
