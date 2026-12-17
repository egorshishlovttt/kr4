import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateDiscount,
  calculateFinalPrice,
  getProductStatus,
  find,
  PRODUCTS,
  categories,
  createProductSummary,
  formatPrice,
} from "../js/data.js";
import { FIELD_RULES, formatPhone } from "../js/forms.js";
test("Скидки и округление", () => {
  assert.equal(calculateDiscount(500, 20), 100);
  assert.equal(calculateFinalPrice(2990, 5), 2841);
  assert.equal(calculateFinalPrice(2990, 0), 2990);
  assert.throws(() => calculateDiscount(200, 120));
});
test("Статус и описание", () => {
  assert.equal(getProductStatus(find(9)), "Нет в наличии");
  assert.ok(createProductSummary(find(1)).includes(formatPrice(2990)));
});
test("Телефон и почта", () => {
  assert.equal(FIELD_RULES.phone(formatPhone("89991234567")), "");
  assert.ok(FIELD_RULES.email("no@"));
});

test("Все товары доступны по уникальным ID, рекомендации ведут на другие товары", () => {
  assert.equal(new Set(PRODUCTS.map((p) => p.id)).size, PRODUCTS.length);
  assert.equal(new Set(PRODUCTS.map((p) => p.name)).size, PRODUCTS.length);
  assert.equal(Object.keys(categories).length, 6);
  for (const p of PRODUCTS) {
    assert.ok(p.price > 0 && (!p.oldPrice || p.oldPrice > p.price));
    assert.ok(p.alt && p.description && p.features.length && p.reviews.length);
    assert.equal(p.specs.length, 5);
    assert.equal(new Set(p.related).size, 3);
    assert.ok(p.related.every((id) => id !== p.id && find(id)));
  }
});
