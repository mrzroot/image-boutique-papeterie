import assert from "node:assert/strict";
import test from "node:test";
import { matchesProduct } from "./productSearch.js";

test("shop and search suggestions match either language and local digits", () => {
  const item = { fa: { title: "دفتر یادداشت", description: "کاغذ کرم‌رنگ" }, en: { title: "Notebook" }, sku: "NB-120" };
  for (const query of ["دفتر يادداشت", "كرم رنگ", "NOTEbook", "nb۱۲٠", ""]) {
    assert.ok(matchesProduct(item, query), query);
  }
  assert.equal(matchesProduct(item, "مداد"), false);
});
