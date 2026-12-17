import React, { useState } from "react";
import { Trash2, Minus, Plus, Star } from "lucide-react";
import { find, PRODUCTS, promos, formatPrice as money } from "./data.js";
import { FIELD_RULES, formatPhone } from "./forms.js";
import { useShop, Photo, url, onGo } from "./store.jsx";

const fields = {
  name: ["Имя", "text", "Иван", "name"],
  email: ["Электронная почта", "email", "mail@example.ru", "email"],
  phone: ["Телефон", "tel", "+7 (900) 000-00-00", "tel"],
  date: ["Дата связи (необязательно)", "date"],
  topic: ["Тема обращения", "select"],
  comment: ["Комментарий (необязательно)", "textarea", "Пожелания к заказу"],
  message: ["Сообщение", "textarea", "Минимум 10 символов"],
  agreement: ["Согласен на обработку данных", "checkbox"],
};
export function Request({ product, contact = false }) {
  const {
    cart,
    total,
    promo,
    setPromo,
    profile,
    setCart,
    orders,
    setOrders,
    open,
  } = useShop();
  const keys = contact
    ? ["name", "email", "phone", "topic", "message", "agreement"]
    : ["name", "email", "phone", "date", "comment", "agreement"];
  const [values, setValues] = useState({
    name: profile?.name || "",
    email: profile?.email || "",
  });
  const [seen, touch] = useState({});
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const errors = Object.fromEntries(
    keys.map((k) => [k, FIELD_RULES[k](values[k] || "")]),
  );
  const invalid = keys.find((k) => errors[k]);
  async function submit(e) {
    e.preventDefault();
    if (invalid) {
      touch(errors);
      e.currentTarget.elements.namedItem(invalid).focus();
      return;
    }
    if (busy) return;
    const { name, email, phone } = values;
    if (contact) {
      setResult(
        "Спасибо, " +
          name +
          "! Сообщение проверено. В учебном режиме письма не отправляются.",
      );
      return;
    }
    const items = product ? [{ id: product.id, qty: 1 }] : cart;
    const sum = product ? product.price : total;
    if (!items.length) return;
    setBusy(true);
    setError("");
    try {
      if (onGo) {
        const response = await fetch("api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items,
            promo: product ? "" : promo,
            name,
            email,
            phone,
          }),
        });
        if (!response.ok) throw Error(await response.text());
        if ((await response.json()).total !== sum)
          throw Error("Стоимость изменилась. Обновите страницу.");
      }
      const order = {
        date: new Date().toLocaleDateString("ru-RU"),
        sum,
        items,
      };
      setOrders([order, ...orders]);
      if (!product) {
        setCart([]);
        setPromo("");
      }
      open({ success: sum });
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Сервер недоступен. Попробуйте ещё раз."
          : err.message,
      );
    } finally {
      setBusy(false);
    }
  }
  if (result)
    return (
      <div role="status">
        <p>{result}</p>
        <blockquote>{values.message}</blockquote>
        <button
          className="secondary"
          onClick={() => {
            setValues({});
            touch({});
            setResult("");
          }}
        >
          Написать ещё
        </button>
      </div>
    );
  return (
    <form className="fields" noValidate onSubmit={submit}>
      {keys.map((k) => {
        const [label, type, placeholder, autoComplete] = fields[k];
        const check = type === "checkbox";
        const err = seen[k] && errors[k];
        const props = {
          name: k,
          autoComplete,
          placeholder,
          required: !["comment", "date"].includes(k),
          "aria-invalid": !!err,
          "aria-describedby": err ? k + "-error" : undefined,
          ...(check ? { checked: !!values[k] } : { value: values[k] || "" }),
          onBlur: () => touch({ ...seen, [k]: true }),
          onChange: (e) => {
            let v = check ? e.target.checked : e.target.value;
            if (k === "phone") v = formatPhone(v);
            setValues({ ...values, [k]: v });
          },
        };
        return (
          <div key={k} className={check || type === "textarea" ? "span" : ""}>
            <label className={check ? "check" : ""}>
              {check ? (
                <>
                  <input type={type} {...props} />
                  {label}
                </>
              ) : (
                <>
                  {label}
                  {type === "textarea" ? (
                    <textarea {...props} />
                  ) : type === "select" ? (
                    <select {...props}>
                      <option value="">Выберите тему</option>
                      <option>Заказ товара</option>
                      <option>Доставка</option>
                      <option>Другое</option>
                    </select>
                  ) : (
                    <input {...props} type={type} />
                  )}
                </>
              )}
            </label>
            {err && (
              <small className="error" id={k + "-error"}>
                {err}
              </small>
            )}
          </div>
        );
      })}
      {error && (
        <p className="span error" role="alert">
          {error}
        </p>
      )}
      <button className="btn span" aria-disabled={!!invalid || busy}>
        {busy
          ? "Проверяем…"
          : contact
            ? "Отправить сообщение"
            : "Оформить заказ · " + money(product ? product.price : total)}
      </button>
      <small className="span">
        Учебная форма. Используйте вымышленные данные.{" "}
        {contact
          ? "Письма не отправляются."
          : "Заказ сохраняется только в этом браузере, без оплаты."}
      </small>
    </form>
  );
}
function Quantity({ item, p }) {
  const { change } = useShop();
  const [draft, set] = useState(null);
  function commit() {
    change(
      p.id,
      Math.max(1, Math.min(99, Math.trunc(Number(draft) || item.qty))),
    );
    set(null);
  }
  return (
    <div className="qty">
      <button
        className="icon"
        disabled={item.qty === 1}
        aria-label={"Уменьшить · " + p.name}
        onClick={() => change(p.id, item.qty - 1)}
      >
        <Minus />
      </button>
      <input
        type="number"
        min="1"
        max="99"
        aria-label={"Количество · " + p.name}
        value={draft ?? item.qty}
        onChange={(e) => set(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.target.blur();
        }}
      />
      <button
        className="icon"
        disabled={item.qty === 99}
        aria-label={"Увеличить · " + p.name}
        onClick={() => change(p.id, item.qty + 1)}
      >
        <Plus />
      </button>
    </div>
  );
}
function Summary() {
  const { cart, subtotal, total, promo, setPromo } = useShop();
  const [code, set] = useState(promo),
    [error, fail] = useState("");
  return (
    <aside className="panel stack">
      <h2>Ваш заказ</h2>
      {cart.map((i) => (
        <div key={i.id} className="row spread">
          <span>
            {find(i.id).name} × {i.qty}
          </span>
          <b>{money(find(i.id).price * i.qty)}</b>
        </div>
      ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const v = code.trim().toUpperCase();
          if (!Object.hasOwn(promos, v)) {
            fail("Промокод не найден");
            return;
          }
          fail("");
          setPromo(v);
          set(v);
        }}
      >
        <label htmlFor="promo">Промокод</label>
        <div className="row">
          <input
            id="promo"
            placeholder="STUDY10"
            value={code}
            disabled={!!promo}
            onChange={(e) => set(e.target.value)}
          />
          {promo ? (
            <button
              key="remove"
              type="button"
              className="secondary"
              onClick={() => {
                setPromo("");
                set("");
              }}
            >
              Убрать
            </button>
          ) : (
            <button key="apply" className="secondary">
              Применить
            </button>
          )}
        </div>
        {error && (
          <small className="error" role="alert">
            {error}
          </small>
        )}
      </form>
      {promo && (
        <div>
          Скидка {promos[promo]}% · −{money(subtotal - total)}
        </div>
      )}
      <div className="row spread price" role="status">
        Итого <span>{money(total)}</span>
      </div>
    </aside>
  );
}
export function Cart({ order }) {
  const { cart, change, setCart, setPromo } = useShop();
  if (!cart.length)
    return (
      <>
        <h1>Корзина пуста</h1>
        <a className="btn" href="catalog.html">
          Перейти в каталог
        </a>
      </>
    );
  return (
    <>
      <h1>{order ? "Оформление заказа" : "Корзина"}</h1>
      <div className="columns">
        {order ? (
          <div className="panel">
            <Request />
          </div>
        ) : (
          <div>
            {cart.map((i) => {
              const p = find(i.id);
              return (
                <div key={i.id} className="line row wrap">
                  <a className="thumb" href={url(p)}>
                    <Photo p={p} />
                  </a>
                  <strong>
                    <a href={url(p)}>{p.name}</a>
                  </strong>
                  <Quantity item={i} p={p} />
                  <b>{money(i.qty * p.price)}</b>
                  <button
                    className="icon"
                    aria-label={"Удалить · " + p.name}
                    onClick={() => change(i.id, 0)}
                  >
                    <Trash2 />
                  </button>
                </div>
              );
            })}
            <button
              className="link"
              onClick={() => {
                setCart([]);
                setPromo("");
              }}
            >
              Очистить корзину
            </button>
          </div>
        )}
        <div className="stack">
          <Summary />
          <a
            className={order ? "link" : "btn"}
            href={order ? "cart.html" : "order.html"}
          >
            {order ? "Изменить корзину" : "К оформлению"}
          </a>
        </div>
      </div>
    </>
  );
}
export function Profile() {
  const { orders, profile, setProfile, fav, open } = useShop();
  return (
    <div className="stack">
      {profile ? (
        <>
          <strong>
            {profile.name} · {profile.email}
          </strong>
          <button className="secondary" onClick={() => setProfile(null)}>
            Выйти
          </button>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.target);
            setProfile({
              name: data.get("name").trim(),
              email: data.get("email").trim(),
            });
          }}
        >
          <p>Сохраните данные для автозаполнения заказа в этом браузере.</p>
          <label>
            Имя
            <input
              name="name"
              required
              minLength={2}
              maxLength={50}
              pattern=".*\S.*"
            />
          </label>
          <label>
            Электронная почта
            <input type="email" name="email" required />
          </label>
          <button className="btn">Сохранить профиль</button>
        </form>
      )}
      <button className="link" onClick={() => open("fav")}>
        Избранное · {fav.length}
      </button>
      <h3>Заказы на этом устройстве</h3>
      {orders.length
        ? orders.map((o, i) => (
            <article key={i} className="panel">
              <strong>
                {o.date} · {money(o.sum)}
              </strong>
              <p>
                {o.items.map((j) => find(j.id).name + " × " + j.qty).join(", ")}
              </p>
            </article>
          ))
        : "Заказов пока нет"}
    </div>
  );
}
export function ReviewForm({ p }) {
  const { reviews, setReviews, profile, open, toast } = useShop();
  const [rating, set] = useState(5);
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.target);
        const author = f.get("name").trim(),
          text = f.get("text").trim();
        if (!author || !text) return;
        setReviews([
          { author, text, rating, id: Number(f.get("product")) },
          ...reviews,
        ]);
        open(null);
        toast("Отзыв сохранён на устройстве");
      }}
    >
      <label>
        Товар
        <select name="product" defaultValue={p.id || 1}>
          {PRODUCTS.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Имя
        <input
          required
          pattern=".*\S.*"
          name="name"
          maxLength={50}
          defaultValue={profile?.name}
        />
      </label>
      <div className="row">
        Оценка{" "}
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            aria-label={"Оценка " + i}
            aria-pressed={rating === i}
            onClick={() => set(i)}
          >
            <Star fill={rating >= i ? "orange" : "none"} />
          </button>
        ))}
      </div>
      <label>
        Отзыв
        <textarea name="text" required maxLength={700} />
      </label>
      <button className="btn">Сохранить отзыв</button>
    </form>
  );
}
