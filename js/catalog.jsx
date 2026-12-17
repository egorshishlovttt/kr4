import React, { useState } from "react";
import {
  Heart,
  ChartNoAxesColumn,
  ShoppingBag,
  Star,
  Eye,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import {
  categories,
  find,
  PRODUCTS,
  formatPrice as money,
  getProductStatus,
} from "./data.js";
import { useShop, url, Photo, params } from "./store.jsx";
export function Tools({ p }) {
  const { fav, compare, toggle } = useShop();
  return (
    <div className="tools">
      <button
        className="icon"
        aria-label={"Избранное · " + p.name}
        aria-pressed={fav.includes(p.id)}
        onClick={() => toggle(p.id, "fav")}
      >
        <Heart fill={fav.includes(p.id) ? "currentColor" : "none"} />
      </button>
      <button
        className="icon"
        aria-label={"Сравнить · " + p.name}
        aria-pressed={compare.includes(p.id)}
        onClick={() => toggle(p.id, "compare")}
      >
        <ChartNoAxesColumn strokeWidth={2.8} />
      </button>
    </div>
  );
}
export function Price({ p }) {
  return (
    <span className="price">
      {money(p.price)} {p.oldPrice && <del>{money(p.oldPrice)}</del>}
    </span>
  );
}
export function Card({ p }) {
  const { add, open, cart } = useShop();
  const qty = cart.find((i) => i.id === p.id)?.qty;
  return (
    <article className="card">
      <div className="visual">
        <a href={url(p)}>
          <Photo p={p} />
        </a>
        {p.badge && (
          <span className={"badge " + p.badge.modifier}>
            {p.oldPrice
              ? "−" + Math.round(100 * (1 - p.price / p.oldPrice)) + "%"
              : p.badge.text}
          </span>
        )}
        <Tools p={p} />
        <button
          className="quick"
          onClick={() => open({ quick: p })}
          aria-label={"Быстрый просмотр · " + p.name}
        >
          <Eye size={16} />
          Быстрый просмотр
        </button>
      </div>
      <div className="row spread small">
        <span>{p.categoryLabel}</span>
        <span className="rating">
          <Star size={16} />
          {p.rating}
        </span>
      </div>
      <h3>
        <a href={url(p)}>{p.name}</a>
      </h3>
      <div className="row spread">
        <Price p={p} />
        <button
          disabled={!p.inStock}
          className={"buy icon " + (qty ? "active" : "")}
          aria-label={"В корзину · " + p.name}
          onClick={() => add(p)}
        >
          <ShoppingBag />
          {qty && <sup>{qty}</sup>}
        </button>
      </div>
    </article>
  );
}
export function Cards({ list }) {
  return (
    <div className="cards">
      {list.map((p) => (
        <Card key={p.id} p={p} />
      ))}
    </div>
  );
}
export const normalize = (s) => s.trim().toLowerCase().replaceAll("ё", "е");
export function matches(p, query) {
  const text = normalize(
    [
      p.name,
      p.description,
      p.categoryLabel,
      ...p.features,
      ...p.specs.flat(),
    ].join(" "),
  );
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word));
}
const defaults = {
  q: "",
  cat: "",
  min: "",
  max: "",
  fresh: false,
  sale: false,
  stock: false,
  sort: "",
};
export function Catalog() {
  const [f, set] = useState({
    ...defaults,
    q: params.get("q") || "",
    cat: Object.hasOwn(categories, params.get("cat")) ? params.get("cat") : "",
    fresh: params.has("new"),
    sale: params.has("sale"),
  });
  const field = (k) => ({
    value: f[k],
    onChange: (e) => set({ ...f, [k]: e.target.value }),
  });
  const list = PRODUCTS.filter(
    (p) =>
      matches(p, f.q) &&
      (!f.cat || f.cat === p.category) &&
      (!f.fresh || p.isNew) &&
      (!f.sale || p.oldPrice) &&
      (!f.stock || p.inStock) &&
      p.price >= Number(f.min) &&
      (!f.max || p.price <= Number(f.max)),
  );
  const sort = {
    newest: (a, b) => b.id - a.id,
    asc: (a, b) => a.price - b.price,
    desc: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    name: (a, b) => a.name.localeCompare(b.name, "ru"),
  };
  if (f.sort) list.sort(sort[f.sort]);
  const reset = () => {
    set(defaults);
    history.replaceState(null, "", "catalog.html");
  };
  return (
    <>
      <h1>Каталог</h1>
      <div className="catalog">
        <aside className="panel filters">
          <h2>
            <SlidersHorizontal size={19} /> Фильтры
          </h2>
          <label>
            Категория
            <select {...field("cat")}>
              <option value="">Все категории</option>
              {Object.entries(categories).map(([v, n]) => (
                <option value={v} key={v}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <div className="row">
            <label>
              От, ₽
              <input type="number" min="0" placeholder="0" {...field("min")} />
            </label>
            <label>
              До, ₽
              <input
                type="number"
                min="0"
                placeholder={Math.max(
                  ...PRODUCTS.map((p) => p.price),
                ).toLocaleString("ru-RU")}
                {...field("max")}
              />
            </label>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={f.fresh}
              onChange={(e) => set({ ...f, fresh: e.target.checked })}
            />
            Новинки
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={f.sale}
              onChange={() => set({ ...f, sale: !f.sale })}
            />
            Со скидкой
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={f.stock}
              onChange={() => set({ ...f, stock: !f.stock })}
            />
            В наличии
          </label>
          <button className="secondary" onClick={reset}>
            Сбросить фильтры
          </button>
        </aside>
        <div>
          <div className="toolbar">
            <input
              type="search"
              aria-label="Поиск по каталогу"
              placeholder="Найти товар"
              {...field("q")}
            />
            <select aria-label="Сортировка" {...field("sort")}>
              <option value="">По умолчанию</option>
              <option value="newest">Сначала новые</option>
              <option value="rating">По рейтингу</option>
              <option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option>
              <option value="name">По названию</option>
            </select>
          </div>
          <p role="status">
            {list.length
              ? "Найдено товаров · " + list.length
              : "Ничего не найдено. Проверьте запрос или сбросьте фильтры."}
          </p>
          <Cards list={list} />
        </div>
      </div>
    </>
  );
}
export function Detail({ p, quick }) {
  const { open, add } = useShop();
  if (!p)
    return (
      <>
        <h1>Товар не найден</h1>
        <a className="btn" href="catalog.html">
          В каталог
        </a>
      </>
    );
  return (
    <>
      <div className="detail">
        <div className="visual">
          <Photo large p={p} />
          <Tools p={p} />
        </div>
        <div className="stack">
          <div className="row">
            <span className="rating">
              <Star size={16} />
              {p.rating}
            </span>
            {getProductStatus(p)}
          </div>
          {quick ? <h3>{p.name}</h3> : <h1>{p.name}</h1>}
          <Price p={p} />
          <p>{p.description}</p>
          {!quick && (
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          <div className="row wrap">
            <button
              className="btn"
              disabled={!p.inStock}
              onClick={() => {
                add(p);
                if (quick) open(null);
              }}
            >
              <ShoppingBag />В корзину
            </button>
            {quick && (
              <a className="secondary" href={url(p)}>
                Подробнее <ArrowRight />
              </a>
            )}
            <button
              className="secondary"
              disabled={!p.inStock}
              onClick={() => open({ buy: p })}
            >
              Заказать
            </button>
          </div>
        </div>
      </div>
      {!quick && (
        <>
          <section>
            <h2>Характеристики</h2>
            <div
              className="table-wrapper"
              tabIndex={0}
              role="region"
              aria-label="Характеристики товара"
            >
              <table>
                <caption>{p.caption}</caption>
                <tbody>
                  {p.specs.map(([k, v]) => (
                    <tr key={k}>
                      <th scope="row">{k}</th>
                      <td>{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <Reviews p={p} />
          <section>
            <h2>Похожие товары</h2>
            <Cards list={p.related.map(find)} />
          </section>
        </>
      )}
    </>
  );
}
export function Reviews({ p }) {
  const { open, reviews } = useShop();
  const list = p
    ? [...reviews.filter((r) => r.id === p.id), ...p.reviews]
    : [...reviews, ...[1, 2, 6].map((id) => ({ ...find(id).reviews[0], id }))];
  return (
    <section id="reviews">
      <div className="row spread wrap heading">
        <h2>Отзывы покупателей</h2>
        <button className="link" onClick={() => open({ review: p || true })}>
          Оставить отзыв
        </button>
      </div>
      <div className="reviews">
        {list.map((r, i) => (
          <article className="panel" key={i}>
            <div className="row spread">
              <strong>{r.author}</strong>
              <span className="rating">
                <Star size={16} />
                {r.rating}
              </span>
            </div>
            <p>{r.text}</p>
            <a className="link" href={url(p || find(r.id))}>
              {(p || find(r.id)).name}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
