import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  ChartNoAxesColumn,
  ShoppingBag,
  UserRound,
  Moon,
  Sun,
  Search,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Send,
  Truck,
  ShieldCheck,
  Headset,
  AudioLines,
  ArrowUpRight,
  MapPin,
} from "lucide-react";
import {
  PRODUCTS,
  find,
  printExample,
  formatPrice as money,
  getProductStatus,
} from "./data.js";
import {
  Provider,
  useShop,
  page,
  params,
  url,
  Modal,
  Photo,
} from "./store.jsx";
import {
  Catalog,
  Detail,
  Cards,
  Reviews,
  matches,
  normalize,
} from "./catalog.jsx";
import { Profile, ReviewForm, Cart, Request } from "./checkout.jsx";

function Logo() {
  return (
    <a className="brand" href="index.html">
      <span className="logo">
        <img src="images/mark.svg" alt="" width="36" height="36" />
        Сетап
      </span>
      <span className="slogan">Техника в твоём ритме</span>
    </a>
  );
}
const mainLinks = [
  ["Главная", "index.html"],
  ["Каталог", "catalog.html"],
  ["О нас", "about.html"],
  ["Контакты", "contacts.html"],
];
const links = [
  ...mainLinks,
  ["Новинки", "index.html#new"],
  ["Популярные товары", "index.html#popular"],
  ["Доставка и гарантия", "index.html#service"],
  ["Вопросы", "index.html#faq"],
];
const address = "Москва, проспект Вернадского, 78";
const phone = "+7 (495) 048-50-87";
const email = "hello@setap.example";
const hours = "Пн–пт с 10:00 до 19:00";
function ContactDetails() {
  return (
    <dl className="contact-details">
      <dt>Адрес</dt>
      <dd>{address}</dd>
      <dt>Телефон</dt>
      <dd><a href={"tel:" + phone.replace(/[^+0-9]/g, "")}>{phone}</a></dd>
      <dt>Время работы</dt>
      <dd>{hours}</dd>
      <dt>Почта</dt>
      <dd><a href={"mailto:" + email}>{email}</a></dd>
    </dl>
  );
}
function Footer() {
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p>
              «Сетап» — учебный магазин техники и аксессуаров.
              Сравните наушники, клавиатуры и мыши, соберите комплект
              для учёбы или работы и оформите пробный заказ.
            </p>
          </div>
          <nav aria-labelledby="footer-sections">
            <h2 id="footer-sections">Разделы</h2>
            {mainLinks.map(([name, href]) => (
              <a key={href} href={href}>{name}</a>
            ))}
          </nav>
          <section>
            <h2>Контакты</h2>
            <ContactDetails />
            <div className="socials">
              <a href="https://telegram.org/" target="_blank" rel="noopener noreferrer">Telegram</a>
              <a href="https://vk.com/" target="_blank" rel="noopener noreferrer">ВКонтакте</a>
            </div>
          </section>
        </div>
        <small>© 2026 Сетап. Все права защищены.</small>
      </div>
    </footer>
  );
}
function SiteSearch() {
  const [q, set] = useState(""),
    [active, show] = useState(false);
  const results = [
    ...links.filter(([name]) => normalize(name).includes(normalize(q))),
    ...PRODUCTS.filter((p) => matches(p, q)).map((p) => [p.name, url(p)]),
  ].slice(0, 6);
  return (
    <form
      className="search"
      role="search"
      action="catalog.html"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) show(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") show(false);
      }}
    >
      <button aria-label="Искать">
        <Search />
      </button>
      <input
        type="search"
        name="q"
        value={q}
        aria-label="Поиск по сайту"
        placeholder="Найти товар"
        autoComplete="off"
        onFocus={() => show(true)}
        onChange={(e) => {
          set(e.target.value);
          show(true);
        }}
      />
      {active && q.trim() && (
        <div className="suggest">
          {results.map(([name, href]) => (
            <a key={href} href={href}>
              {name}
            </a>
          ))}
          <button>
            Искать в каталоге <ArrowRight size={16} />
          </button>
        </div>
      )}
    </form>
  );
}
function Header() {
  const { dark, setDark, fav, cart, compare, open } = useShop();
  const header = useRef(null);
  useLayoutEffect(() => {
    // Высота шапки зависит от ширины экрана и размера текста.
    const root = document.documentElement;
    const updateHeight = () =>
      root.style.setProperty("--header-height", header.current.offsetHeight + "px");
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header.current);
    return () => observer.disconnect();
  }, []);
  return (
    <header ref={header}>
      <div className="container top">
        <Logo />
        <nav className="main-nav" aria-label="Основная навигация">
          {mainLinks.map(([name, href]) => (
            <a key={href} href={href} aria-current={page === href ? "page" : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <SiteSearch />
        <div className="actions">
          {[
            [dark ? "Светлая тема" : "Тёмная тема", dark ? Sun : Moon, "theme"],
            ["Сравнение", ChartNoAxesColumn, "compare", compare.length],
            ["Избранное", Heart, "fav", fav.length],
            ["Профиль", UserRound, "profile"],
          ].map(([name, Icon, type, n]) => (
            <button
              key={type}
              className="icon"
              aria-label={name}
              title={name}
              onClick={() => (type === "theme" ? setDark(!dark) : open(type))}
            >
              <Icon />
              {!!n && <sup>{n}</sup>}
            </button>
          ))}
          <a
            href="cart.html"
            className="icon"
            title="Корзина"
            aria-label={"Корзина · " + cart.reduce((s, i) => s + i.qty, 0)}
          >
            <ShoppingBag />
            {cart.length > 0 && (
              <sup>{cart.reduce((s, i) => s + i.qty, 0)}</sup>
            )}
          </a>
        </div>
      </div>
    </header>
  );
}
const slides = [
  [
    1,
    "Звук без границ",
    "Беспроводные наушники",
    "Активное шумоподавление и до 30 часов музыки без подзарядки.",
  ],
  [
    4,
    "Для работы",
    "Механическая клавиатура",
    "Тихие переключатели, мягкая подсветка и подключение к трём устройствам.",
  ],
  [
    3,
    "В движении",
    "Смарт-часы",
    "Тренировки, сон и уведомления на ярком AMOLED-экране.",
  ],
];
function Hero() {
  const [index, set] = useState(0);
  const [id, tag, title, desc] = slides[index],
    p = find(id);
  return (
    <section className={"hero slide" + index} aria-label="Подборка товаров">
      <div className="intro" aria-live="polite">
        <div className="tag">
          <AudioLines size={18} />
          {tag}
        </div>
        <h1>{title}</h1>
        <p>{desc}</p>
        <div className="row wrap">
          <a className="btn" href={url(p)}>
            Подробнее <ArrowRight size={19} />
          </a>
          <strong>{money(p.price)}</strong>
        </div>
      </div>
      <a className="art" href={url(p)}>
        {!index ? (
          <picture>
            <source
              media="(min-width: 768px)"
              srcSet="images/hero-840.webp 840w, images/hero-1440.webp 1440w"
              sizes="(min-width: 1320px) 635px, 48vw"
            />
            <img
              src="images/hero-480.webp"
              srcSet="images/hero-480.webp 480w, images/hero-840.webp 840w"
              sizes="90vw"
              width="1440"
              height="960"
              alt="Чёрные беспроводные наушники с серебристыми креплениями на сиреневом фоне"
            />
          </picture>
        ) : (
          <Photo p={p} large />
        )}
        <svg
          aria-hidden="true"
          className="spark"
          viewBox="0 0 100 100"
          fill="white"
        >
          <path d="M36 0Q39 32 72 36Q39 40 36 72Q32 40 0 36Q32 32 36 0M77 52Q79 71 98 73Q79 75 77 95Q75 75 56 73Q75 71 77 52" />
        </svg>
      </a>
      <div className="dots">
        {slides.map((s, i) => (
          <button
            key={i}
            aria-label={s[2]}
            aria-pressed={i === index}
            onClick={() => set(i)}
          />
        ))}
      </div>
      <div className="arrows">
        <button
          className="icon"
          aria-label="Предыдущий слайд"
          onClick={() => set((index + 2) % 3)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon"
          aria-label="Следующий слайд"
          onClick={() => set((index + 1) % 3)}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
const faq = [
  [
    "Как оформить заказ?",
    "Добавьте товары в корзину, нажмите «К оформлению» и заполните форму. Учебный заказ останется в истории на этом устройстве.",
  ],
  [
    "Как получить скидку?",
    "В корзине введите STUDY10 для скидки 10% или SHOP5 для скидки 5%. Промокоды действуют по одному.",
  ],
  [
    "Как получить товар?",
    "В учебном магазине доступны сценарии самовывоза и курьерской доставки. Укажите пожелания в комментарии к заказу. Реальной отправки нет.",
  ],
  [
    "Как сравнить товары?",
    "Нажмите на значок со столбиками у двух или более товаров. Откройте сравнение в шапке магазина.",
  ],
  [
    "Как связаться с магазином?",
    "Откройте раздел «Контакты» или задайте вопрос помощнику в правом нижнем углу.",
  ],
];
function Services() {
  return (
    <section id="service" className="reviews">
      {[
        [Truck, "Доставка", "Курьером или самовывозом"],
        [ShieldCheck, "Гарантия", "Срок указан в характеристиках"],
        [Headset, "Поддержка", "По будням с 10 до 19 часов"],
      ].map(([Icon, h, t]) => (
        <div className="panel service" key={h}>
          <Icon />
          <div>
            <h3>{h}</h3>
            {t}
          </div>
        </div>
      ))}
    </section>
  );
}
function Home() {
  return (
    <>
      <Hero />
      <section id="new">
        <div className="heading row spread">
          <h2>Новинки</h2>
          <a href="catalog.html?new=1" className="link">
            Все новинки <ArrowRight size={19} />
          </a>
        </div>
        <Cards list={[10, 21, 27, 16].map(find)} />
      </section>
      <section id="popular">
        <div className="heading row spread">
          <h2>Популярные товары</h2>
          <a href="catalog.html" className="link">
            Весь каталог <ArrowRight size={19} />
          </a>
        </div>
        <Cards list={[4, 3, 2, 6].map(find)} />
      </section>
      <Services />
      <Reviews />
      <section id="faq">
        <h2>Частые вопросы</h2>
        {faq.map(([q, a]) => (
          <details key={q} name="faq">
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
const collections = [
  [19, "Для рабочего стола", "Подставка поднимет экран ноутбука на уровень глаз. К USB-хабу можно подключить мышь, клавиатуру и внешний накопитель."],
  [11, "Для звука и общения", "Для созвонов в шумной комнате пригодятся наушники с шумоподавлением, а для записи подкастов — отдельный USB-микрофон."],
  [13, "Для поездок", "Если в дороге нужно зарядить телефон, выручит компактный пауэрбанк. Для нескольких устройств подберите блок питания и кабели."],
];
function About() {
  return (
    <>
      <section className="hero about">
        <div className="intro">
          <h1>О нас</h1>
          <p>
            «Сетап» — учебный магазин техники и аксессуаров. Здесь можно
            собрать рабочее место для учёбы, видеозвонков или игр.
          </p>
          <p>
            Мы собрали в одном каталоге всё от настольных ламп до
            игровых контроллеров. У каждой модели есть фото, характеристики
            и отзывы, чтобы вы могли подобрать технику под свои задачи и бюджет.
          </p>
          <a className="btn" href="catalog.html">
            Перейти в каталог <ArrowRight size={19} />
          </a>
        </div>
        <div className="art">
          <Photo p={find(4)} large />
        </div>
      </section>
      <section>
        <h2>Что можно найти в «Сетапе»</h2>
        <div className="reviews">
          {collections.map(([id, title, text]) => {
            const product = find(id);
            return (
              <article className="collection" key={id}>
                <div className="visual"><Photo p={product} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
                <a className="link" href={"catalog.html?cat=" + product.category}>
                  {product.categoryLabel} <ArrowRight size={18} />
                </a>
              </article>
            );
          })}
        </div>
      </section>
      <section className="about-guide">
        <div>
          <h2>Как выбрать технику</h2>
          <p>Начните с того, где и как вы будете пользоваться устройством.
            Например, для поездок важны вес наушников и время работы, а для
            видеозвонков — качество микрофона.</p>
          <a href="index.html#faq" className="link">
            Частые вопросы <ArrowRight size={18} />
          </a>
        </div>
        <ol>
          <li>
            <h3>Задайте бюджет</h3>
            <p>Выберите категорию и диапазон цен в каталоге. Фильтр по наличию
              оставит только модели, которые можно добавить в корзину.</p>
          </li>
          <li>
            <h3>Сравните модели</h3>
            <p>Нажмите на значок со столбиками у двух, трёх или четырёх товаров.
              В сравнении рядом будут показаны цены, рейтинг и особенности каждой модели.</p>
          </li>
          <li>
            <h3>Сохраните свой выбор</h3>
            <p>Отметьте понравившиеся товары сердцем. Избранное и корзина
              сохраняются в этом браузере, и к ним можно вернуться позже.</p>
          </li>
        </ol>
      </section>
      <section className="about-order">
        <h2>Как работает учебный заказ</h2>
        <p>В корзине можно изменить количество товаров и применить промокод
          STUDY10 на скидку 10%. Для оформления используйте вымышленные данные.
          Заказ появится в истории профиля в этом браузере. Деньги не списываются,
          товары не отправляются.</p>
      </section>
      <Services />
    </>
  );
}
const mapPoint = "37.480281,55.669997";
const mapQuery = new URLSearchParams({
  ll: mapPoint, pt: mapPoint + ",pm2rdm", z: "16", lang: "ru_RU",
});
const mapLink = "https://yandex.ru/maps/?" + mapQuery;
const widgetLink = "https://yandex.kz/map-widget/v1/?" + mapQuery;

function SocialLinks() {
  return (
    <div className="network-links">
      <a href="https://telegram.org/" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="#199edc">
          <circle cx="12" cy="12" r="12" />
          <path fill="white" d="M5 11.5 17.8 6.5q1.1-.4.9.9l-2 10c-.1.8-.7 1-1.4.5l-5-3.6c-.4-.3-.4-.6 0-1l5-4.5q.4-.6-.3-.2l-6.3 4q-.6.4-1.4.2L5 12.2q-.9-.3 0-.7Z" />
        </svg>
        Telegram <ArrowUpRight size={16} />
      </a>
      <a href="https://vk.com/" target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="#0077ff">
          <rect width="24" height="24" rx="7" />
          <path fill="white" d="M3 7.3h3.1c.4 3.2 1.8 5.2 3.7 5.9V7.3h3V11c1.9-.2 3.6-2 4.1-3.7H20a8 8 0 0 1-3.8 5 8.2 8.2 0 0 1 4.4 5.1h-3.4c-.7-1.9-2.4-3.2-4.4-3.5v3.5C6.6 17.4 3.6 13.6 3 7.3Z" />
        </svg>
        ВКонтакте <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

function AddressMap() {
  const [mode, setMode] = useState(navigator.onLine ? "loading" : "scheme");
  useEffect(() => {
    if (mode !== "loading") return;
    const timeout = setTimeout(() => setMode("scheme"), 12000);
    return () => clearTimeout(timeout);
  }, [mode]);
  return (
    <section className="address-map panel" aria-labelledby="map-heading">
      <div className="row wrap spread">
        <h2 id="map-heading">Как добраться</h2>
        <a className="link" href={mapLink} target="_blank" rel="noopener noreferrer">
          Открыть в Яндекс Картах <ArrowUpRight size={18} />
        </a>
      </div>
      <div className="map-view">
        {mode !== "live" && (
          <div className="local-map">
            <div className="map-marker">
              <b>проспект Вернадского, 78</b>
              <MapPin size={40} fill="#6836e9" color="white" />
            </div>
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
              © OpenStreetMap contributors
            </a>
          </div>
        )}
        {mode !== "scheme" && (
          <iframe
            title={"Яндекс Карты — " + address}
            src={widgetLink}
            allowFullScreen
            style={{ visibility: mode === "live" ? "visible" : "hidden" }}
            onLoad={() => setMode("live")}
            onError={() => setMode("scheme")}
          />
        )}
      </div>
      <div className="row wrap spread map-controls">
        <span role="status">
          {mode === "loading" ? "Загружаем Яндекс Карты…" :
            mode === "scheme" ? "Схема района" : address}
        </span>
        <button type="button" className="link"
          onClick={() => setMode(mode === "scheme" ? "loading" : "scheme")}>
          {mode === "scheme" ? "Загрузить Яндекс Карты" : "Показать схему"}
        </button>
      </div>
    </section>
  );
}

function Contacts() {
  return (
    <>
      <h1>Контакты</h1>
      <div className="contact-grid">
        <section className="panel stack">
          <h2>Как с нами связаться</h2>
          <ContactDetails />
          <h3>Социальные сети</h3>
          <SocialLinks />
        </section>
        <AddressMap />
        <section className="panel span">
          <h2>Напишите нам</h2>
          <Request contact />
        </section>
      </div>
    </>
  );
}
function Compare() {
  const { compare, toggle } = useShop();
  if (!compare.length)
    return <p>Для сравнения нажмите на столбики в карточке товара.</p>;
  const list = compare.map(find);
  return (
    <div
      className="table-wrapper"
      tabIndex={0}
      role="region"
      aria-label="Сравнительная таблица"
    >
      <table>
        <thead>
          <tr>
            <th scope="col">Товар</th>
            {list.map((p) => (
              <th scope="col" key={p.id}>
                <a href={url(p)}>
                  <Photo p={p} />
                  {p.name}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            ["Цена", (p) => money(p.price)],
            ["Категория", (p) => p.categoryLabel],
            ["Рейтинг", (p) => p.rating],
            ["Наличие", getProductStatus],
            ["Особенности", (p) => p.features.join(", ")],
            [
              "Выбор",
              (p) => (
                <button
                  className="link"
                  onClick={() => toggle(p.id, "compare")}
                >
                  Убрать
                </button>
              ),
            ],
          ].map(([k, get]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              {list.map((p) => (
                <td key={p.id}>{get(p)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Chat() {
  const [log, set] = useState([]);
  const end = useRef();
  useEffect(() => {
    end.current.scrollIntoView({ block: "nearest" });
  }, [log]);
  function send(value) {
    const text = value.trim();
    if (!text) return;
    const q = normalize(text);
    const answer = /достав|получ|курьер/.test(q)
      ? faq[2][1]
      : /скид|промо/.test(q)
        ? faq[1][1]
        : /заказ|купить/.test(q)
          ? faq[0][1]
          : /сравн/.test(q)
            ? faq[3][1]
            : /связ|контакт|телефон|почт|email/.test(q)
              ? `Телефон ${phone}. Почта ${email}. ${hours}.`
              : PRODUCTS.filter((p) => matches(p, q)).map((p) => (
                  <a className="link" key={p.id} href={url(p)}>
                    {p.name} · {money(p.price)}{" "}
                  </a>
                ));
    set([
      ...log,
      [
        text,
        answer.length
          ? answer
          : "Уточните название товара или выберите тему ниже.",
      ],
    ]);
  }
  return (
    <div className="stack">
      <p>Я виртуальный помощник. Подскажу цену товара или условия заказа.</p>
      <div className="log" role="log">
        {log.map(([q, a], i) => (
          <div key={i}>
            <b>{q}</b>
            <p>{a}</p>
          </div>
        ))}
        <div ref={end} />
      </div>
      <div className="row wrap">
        {["Доставка", "Скидки", "Контакты"].map((q) => (
          <button key={q} className="secondary" onClick={() => send(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          send(e.target.msg.value);
          e.target.reset();
        }}
      >
        <input
          name="msg"
          aria-label="Ваш вопрос"
          placeholder="Ваш вопрос"
          maxLength={250}
        />
        <button className="btn" aria-label="Отправить">
          <Send />
        </button>
      </form>
    </div>
  );
}
function Dialogs() {
  const { modal: m, open, fav } = useShop();
  if (!m) return null;
  let [title, content, wide] =
    m === "profile"
      ? ["Профиль", <Profile />]
      : m === "fav"
        ? [
            "Избранное",
            fav.length ? (
              <Cards list={fav.map(find)} />
            ) : (
              <p>Нажмите на сердце в карточке, чтобы сохранить товар.</p>
            ),
            true,
          ]
        : m === "compare"
          ? ["Сравнение", <Compare />, true]
          : m === "chat"
            ? ["Помощник", <Chat />]
            : m.quick
              ? ["Быстрый просмотр", <Detail quick p={m.quick} />, true]
              : m.buy
                ? [m.buy.name, <Request product={m.buy} />]
                : m.review
                  ? ["Ваш отзыв", <ReviewForm p={m.review} />]
                  : [
                      "Заказ оформлен",
                      <div className="stack">
                        <p>
                          Учебный заказ на сумму {money(m.success)} сохранён в
                          этом браузере.
                        </p>
                        <button className="btn" onClick={() => open("profile")}>
                          История заказов
                        </button>
                      </div>,
                    ];
  return (
    <Modal key={title} title={title} wide={wide}>
      {content}
    </Modal>
  );
}
function App() {
  const { open } = useShop();
  const [up, setUp] = useState(false);
  const product = find(Number(params.get("id") ?? 1));
  useEffect(() => {
    if (page === "product.html")
      document.title = (product?.name || "Товар не найден") + " — Сетап";
    function anchor() {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
    function scroll() {
      setUp(scrollY > 400);
    }
    anchor();
    window.addEventListener("scroll", scroll);
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  const pages = {
    "catalog.html": <Catalog />,
    "product.html": <Detail p={product} />,
    "about.html": <About />,
    "contacts.html": <Contacts />,
    "cart.html": <Cart />,
    "order.html": <Cart order />,
  };
  return (
    <>
      <Header />
      <main className="container">
        {pages[page] ? (
          <>
            <nav aria-label="Путь по сайту" className="crumb">
              <a href="index.html">Главная</a>
              {page === "product.html" && (
                <>
                  {" "}
                  / <a href="catalog.html">Каталог</a>
                </>
              )}
            </nav>
            {pages[page]}
          </>
        ) : (
          <Home />
        )}
      </main>
      <Footer />
      <div className="floats">
        {up && (
          <button
            aria-label="Наверх"
            className="icon"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <ArrowUp />
          </button>
        )}
        <button
          aria-label="Открыть чат"
          className="icon chat"
          onClick={() => open("chat")}
        >
          <MessageCircle />
        </button>
      </div>
      <Dialogs />
    </>
  );
}
printExample();
createRoot(document.getElementById("root")).render(
  <Provider>
    <App />
  </Provider>,
);
