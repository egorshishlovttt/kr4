import products from "./products.json" with { type: "json" };
export const PRODUCTS = products;
export const find = (id) => products.find((p) => p.id === id);
export const categories = Object.fromEntries(
  products.map((p) => [p.category, p.categoryLabel]),
);
export const promos = { STUDY10: 10, SHOP5: 5 };
export function formatPrice(price) {
  return (
    new Intl.NumberFormat("ru-RU", {
      useGrouping: "always",
      maximumFractionDigits: 2,
    }).format(price) + " ₽"
  );
}
export function calculateDiscount(price, discountPercent) {
  if (
    !Number.isFinite(price) ||
    price < 0 ||
    !Number.isFinite(discountPercent) ||
    discountPercent < 0 ||
    discountPercent > 100
  )
    throw new RangeError("Проверьте цену и скидку");
  return Math.floor((price * discountPercent) / 100);
}
export function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}
export function getProductStatus(product) {
  return product.inStock && product.price > 0 ? "В наличии" : "Нет в наличии";
}
export function createProductSummary(product) {
  return [
    product.name,
    product.categoryLabel,
    formatPrice(product.price),
    getProductStatus(product),
  ].join(" · ");
}
export function printExample() {
  const product = find(4);
  const price = product.oldPrice || product.price;
  const percent = ((price - product.price) * 100) / price;
  console.log("ПР 15. Товар", product);
  console.table({
    "Исходная цена": formatPrice(price),
    Скидка: formatPrice(calculateDiscount(price, percent)),
    "Итоговая цена": formatPrice(calculateFinalPrice(price, percent)),
    Статус: getProductStatus(product),
    Описание: createProductSummary(product),
  });
}
