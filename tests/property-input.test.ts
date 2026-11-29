import assert from "node:assert/strict";
import { test } from "node:test";
import { propertyInput } from "../src/lib/validation/manager-properties";

const required = { title: "QA Home", type: "apartment", address: "QA Address", city: "Bahadurgarh", state: "Haryana", status: "draft" };

test("a property needs no coordinates, description or amenities", () => {
  for (const status of ["draft", "available"]) {
    const value = propertyInput.parse({ ...required, status, lat: "", lng: " " });
    assert.deepEqual([value.lat, value.lng, value.description, value.amenities], [null, null, "", []]);
  }
  const builtIn = propertyInput.parse({ ...required, city: "pUnE" });
  assert.deepEqual([builtIn.lat, builtIn.lng], ["18.520430", "73.856744"]);
});

test("coordinates must be a complete pair and within bounds", () => {
  for (const input of [{ lat: "0" }, { lng: "0" }, { lat: "90.001", lng: "0" }, { lat: "0", lng: "-180.01" }]) {
    assert.equal(propertyInput.safeParse({ ...required, ...input }).success, false);
  }
  assert.ok(propertyInput.safeParse({ ...required, lat: "-90", lng: "180" }).success);
});
