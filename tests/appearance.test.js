import assert from "node:assert/strict";
import test from "node:test";
import { displayKey, normalizeDisplay, readDisplay } from "../src/utils/appearance.js";

test("retiring glass preferences preserves saved theme and text size", () => {
  for (const glass of ["off", "subtle", "clear"]) {
    const preferences = { theme: "dark", scale: 130 };
    assert.deepEqual(normalizeDisplay({ ...preferences, glass }), preferences);
  }
});

test("an old display record migrates once and survives read-only storage", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const record = { theme: "light", scale: 115 };
  let value = JSON.stringify({ ...record, glass: "off" });
  let writes = 0;
  const storage = {
    getItem(key) { assert.equal(key, displayKey); return value; },
    setItem(key, next) { assert.equal(key, displayKey); value = next; writes++; }
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  try {
    assert.deepEqual(readDisplay(), record);
    assert.deepEqual(JSON.parse(value), record);
    assert.deepEqual(readDisplay(), record);
    assert.equal(writes, 1);
    value = JSON.stringify({ ...record, glass: "subtle" });
    storage.setItem = () => { throw new Error("Storage is read-only"); };
    assert.deepEqual(readDisplay(), record);
  } finally {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  }
});
