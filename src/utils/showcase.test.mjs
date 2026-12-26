import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { chapters, CATEGORIES, PRODUCTS, BUNDLES, SERVICES_LIST, SOCIAL_GALLERY } from "../data/catalog.js";

import { printChoices } from "../data/printChoices.js";

test("each campaign leads to a stocked collection with bilingual copy and an image", () => {
  assert.ok(chapters.length > 1);
  for (const { category, image, fa, en } of chapters) {
    assert.ok(CATEGORIES.some(item => item.id === category));
    assert.ok(PRODUCTS.some(item => item.category === category && item.visible !== false && item.inStock !== false));
    assert.ok(existsSync(new URL("../../public/images/" + image + ".webp", import.meta.url)));
    for (const copy of [fa, en]) assert.ok(copy.length === 3 && copy.every(Boolean));
  }
});

test("catalog, variants and print samples have local images", () => {
  const images = [...CATEGORIES, ...BUNDLES, ...SOCIAL_GALLERY].map(item => item.image);
  const variants = PRODUCTS.flatMap(product => product.variantImages);
  const samples = [...SERVICES_LIST, ...printChoices].map(({ id }) => `./images/print-${id}.webp`);
  for (const path of [...images, ...variants, ...samples]) {
    assert.ok(existsSync(new URL("../../public/" + path, import.meta.url)), path);
  }
});
