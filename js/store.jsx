import React, {
  useState,
  useContext,
  createContext,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { X } from "lucide-react";
import { find, calculateFinalPrice, promos } from "./data.js";

const Store = createContext(null);
export const useShop = () => useContext(Store);
export const url = (p) => "product.html?id=" + p.id;
export const page = location.pathname.split("/").pop() || "index.html";
export const params = new URLSearchParams(location.search);
export const onGo = document.documentElement.hasAttribute("data-go");

function useSaved(key, initial, validate = (v) => true) {
  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      if (value !== null && validate(value)) return value;
    } catch {}
    return initial;
  }
  const [state, set] = useState(read);
  useEffect(() => {
    function sync(e) {
      if (e.key === key || !e.key) set(read());
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [key]);
  function save(value) {
    set(value);
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
  return [state, save];
}
const ids = (v) => Array.isArray(v) && v.every((id) => find(id));
export function Provider({ children }) {
  const [cart, setCart] = useSaved(
    "shop-cart-v1",
    [],
    (a) =>
      Array.isArray(a) &&
      a.every(
        (i) =>
          find(i.id)?.inStock &&
          Number.isInteger(i.qty) &&
          i.qty >= 1 &&
          i.qty <= 99,
      ),
  );
  const [fav, setFav] = useSaved("shop-fav", [], ids);
  const [compare, setCompare] = useSaved("shop-compare", [], ids);
  const [dark, setDark] = useSaved(
    "shop-dark",
    false,
    (v) => typeof v === "boolean",
  );
  const [profile, setProfile] = useSaved(
    "shop-profile",
    null,
    (v) => typeof v.name === "string" && typeof v.email === "string",
  );
  const [orders, setOrders] = useSaved("shop-orders", [], Array.isArray);
  const [reviews, setReviews] = useSaved("shop-reviews", [], Array.isArray);
  const [promo, setPromo] = useSaved(
    "shop-code",
    "",
    (v) => typeof v === "string" && Object.hasOwn(promos, v),
  );
  const [modal, open] = useState(null);
  const [notice, setNotice] = useState("");
  const timer = useRef();
  const previousTheme = useRef(dark);
  useLayoutEffect(() => {
    const root = document.documentElement;
    // При открытии страницы сразу показываем сохранённую тему.
    const animate = previousTheme.current !== dark &&
      window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
    previousTheme.current = dark;
    root.classList.toggle("switching-theme", animate);
    root.classList.toggle("dark", dark);
    if (!animate) return;
    const timeout = setTimeout(() => root.classList.remove("switching-theme"), 900);
    return () => clearTimeout(timeout);
  }, [dark]);
  function toast(msg) {
    setNotice(msg);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNotice(""), 2400);
  }
  function change(id, qty) {
    if (!find(id)?.inStock || !Number.isInteger(qty)) return;
    const rest = cart.filter((i) => i.id !== id);
    if (qty <= 0) setCart(rest);
    else if (rest.length === cart.length)
      setCart([...cart, { id, qty: Math.min(qty, 99) }]);
    else
      setCart(
        cart.map((i) => (i.id === id ? { id, qty: Math.min(qty, 99) } : i)),
      );
  }
  function add(p) {
    const count = cart.find((i) => i.id === p.id)?.qty || 0;
    if (count === 99) return toast("Можно добавить до 99 штук");
    change(p.id, count + 1);
    toast(p.name + " · В корзине " + (count + 1) + " шт.");
  }
  function toggle(id, type) {
    const [list, set] = type === "fav" ? [fav, setFav] : [compare, setCompare];
    if (list.includes(id)) set(list.filter((x) => x !== id));
    else if (type === "compare" && list.length >= 4)
      toast("Можно сравнить до четырёх товаров");
    else set([...list, id]);
  }
  const subtotal = cart.reduce((s, i) => s + find(i.id).price * i.qty, 0);
  const total = calculateFinalPrice(subtotal, promos[promo] || 0);
  return (
    <Store.Provider
      value={{
        cart,
        setCart,
        change,
        add,
        fav,
        compare,
        toggle,
        dark,
        setDark,
        profile,
        setProfile,
        orders,
        setOrders,
        reviews,
        setReviews,
        modal,
        open,
        toast,
        promo,
        setPromo,
        subtotal,
        total,
      }}
    >
      {children}
      <div className="toast" role="status">
        {notice}
      </div>
    </Store.Provider>
  );
}
export function Modal({ title, children, wide }) {
  const { open } = useShop(),
    ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "wide" : ""}
      aria-labelledby="dialogTitle"
      onCancel={() => open(null)}
      onClick={(e) => {
        if (e.target === ref.current) open(null);
      }}
    >
      <div className="inside">
        <div className="row spread">
          <h2 id="dialogTitle">{title}</h2>
          <button
            className="icon"
            aria-label="Закрыть"
            onClick={() => open(null)}
          >
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
export function Photo({ p, large = false }) {
  return (
    <img
      className="photo"
      src={p.image + "-400.webp"}
      srcSet={p.image + "-212.webp 212w, " + p.image + "-400.webp 400w"}
      sizes={
        large
          ? "(min-width:768px) 400px, 80vw"
          : "(min-width:1100px) 210px, (min-width:640px) 26vw, 65vw"
      }
      width="400"
      height="400"
      alt={p.alt}
      loading={large ? "eager" : "lazy"}
    />
  );
}
