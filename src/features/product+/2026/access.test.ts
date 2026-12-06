import assert from "node:assert/strict";
import test from "node:test";
import { productPlusLoginPath } from "./access";

const destinations = [
  "/companion/product+/2026/submission",
  "/companion/product+/2026/myteam",
  "/companion/product+/2026/productarena",
  "/productplus/audience",
];

test("Product+ login paths keep encoded paths, queries, hashes and trailing slashes", () => {
  for (const path of destinations) {
    for (const destination of [
      path,
      `${path}/`,
      `${path}?team=one&filter=product%2B#details`,
      path.replace("+", "%2B"),
      `${path.replace("+", "%2b")}/?team=one#details`,
    ]) {
      const login = new URL(
        productPlusLoginPath(destination),
        "https://app.test",
      );
      assert.equal(login.searchParams.get("redirect"), destination);
    }
  }
});
