import {
  Heart,
  ChartNoAxesColumn,
  Eye,
  Sun,
  Droplet,
  PawPrint,
  ChartColumn,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useShop, img, money, price, toggle, levels } from "../shop";
function Marks({ p }) {
  const { fav, setFav, compare, compareItem } = useShop();
  return (
    <>
      <button
        className="favorite-toggle"
        title="Избранное"
        aria-pressed={fav.includes(p.id)}
        onClick={() => setFav(toggle(fav, p.id))}
      >
        <Heart className="icon" fill="currentColor" />
      </button>
      <button
        className="favorite-toggle compare-toggle"
        title="Сравнить"
        aria-pressed={compare.includes(p.id)}
        onClick={() => compareItem(p.id)}
      >
        <ChartNoAxesColumn className="icon" />
      </button>
    </>
  );
}
function Conditions({ p, full = false }) {
  return (
    <ul
      className={
        "care-list " +
        (full ? "care-list--large product__care" : "product-card__care")
      }
    >
      {[
        [Sun, p.lightText],
        [Droplet, p.waterText],
        [ChartColumn, full && levels[p.level]],
        [PawPrint, p.isPetSafe && "Безопасно для животных"],
      ].map(([Icon, text], i) =>
        text ? (
          <li key={i} className="care-list__item">
            <Icon className="icon" />
            <span>{text}</span>
          </li>
        ) : null,
      )}
    </ul>
  );
}
function Badge({ p, block }) {
  const kind = p.discountPercent ? "discount" : p.badge;
  return kind ? (
    <span className={block + "__badge " + block + "__badge--" + kind}>
      {p.discountPercent
        ? "−" + p.discountPercent + "%"
        : kind === "hit"
          ? "Хит"
          : "Новинка"}
    </span>
  ) : null;
}
export function ProductCard({ p, query }) {
  const { add, setQuick, cart } = useShop(),
    loc = useLocation();
  const link = "/catalog/" + p.id;
  const state = {
    back: loc.pathname === "/catalog" ? loc.pathname + loc.search : "/catalog",
  };
  const i = p.title.toLowerCase().indexOf(query.toLowerCase());
  return (
    <article
      className={
        "product-card product-card--" +
        (p.discountPercent ? "discount" : p.badge || "regular")
      }
    >
      <Badge p={p} block="product-card" />
      <div className="product-card__media">
        <Link to={link} state={state}>
          <img className="product-card__image" src={img(p)} alt={p.alt} />
        </Link>
        <Marks p={p} />
        <button
          className="quick-view-open"
          title="Быстрый просмотр"
          onClick={() => setQuick(p)}
        >
          <Eye className="icon" />
          <span className="quick-view-open__text">Быстрый просмотр</span>
        </button>
      </div>
      <div className="product-card__body">
        <p className="product-card__category">{p.category}</p>
        <h3 className="product-card__title">
          <Link className="product-card__link" to={link} state={state}>
            {query && i >= 0 ? (
              <>
                {p.title.slice(0, i)}
                <mark className="search-mark">
                  {p.title.slice(i, i + query.length)}
                </mark>
                {p.title.slice(i + query.length)}
              </>
            ) : (
              p.title
            )}
          </Link>
        </h3>
        <p className="product-card__rating">
          <span className="product-card__stars">★</span> {p.rating.toFixed(1)}
        </p>
        <Conditions p={p} />
        <div className="product-card__footer">
          <p className="product-card__price">
            {money(price(p))}{" "}
            {!!p.discountPercent && (
              <s className="product-card__old-price">{money(p.price)}</s>
            )}
          </p>
          <button
            className="button button--primary product-card__button"
            disabled={!p.isAvailable}
            title="В корзину"
            onClick={() => add(p)}
          >
            {!p.isAvailable
              ? "Нет в наличии"
              : cart.some((x) => x.id === p.id)
                ? "Ещё в корзину"
                : "В корзину"}
          </button>
        </div>
      </div>
    </article>
  );
}
export function ProductList({ list, variant = "home", query = "" }) {
  return list.length ? (
    <div className={"products-grid products-grid--" + variant}>
      {list.map((p) => (
        <ProductCard key={p.id} query={query.trim()} p={p} />
      ))}
    </div>
  ) : (
    <p>
      Здесь пока нет растений. <Link to="/catalog">В каталог →</Link>
    </p>
  );
}
const sections = {
  specs: "Характеристики",
  sizes: "Размеры и цены",
  care: "Уход",
  delivery: "Доставка и оплата",
};
function Info({ p }) {
  return (
    <>
      <nav className="product-nav product__nav">
        <ul className="product-nav__list">
          {Object.entries(sections).map(([id, t]) => (
            <li key={id}>
              <a
                className="product-nav__link"
                href={"#" + id}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(id).scrollIntoView();
                }}
              >
                {id === "delivery" ? "Доставка" : t}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <section id="specs" className="product__section">
        <h2 className="product__section-title">Характеристики</h2>
        <table className="table table--specs">
          <tbody>
            {p.specs?.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section id="sizes" className="product__section">
        <h2 className="product__section-title">Размеры и цены</h2>
        <div className="table-wrapper">
          <table className="table table--sizes">
            <caption className="table__caption">
              Сравнение размеров: {p.title}
            </caption>
            <thead>
              <tr>
                {[
                  "Размер",
                  "Диаметр горшка",
                  "Высота растения",
                  "Цена",
                  "Наличие",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {p.sizes?.map(([s, d, h, _, stock]) => (
                <tr key={s}>
                  <th scope="row">{s}</th>
                  <td>{d}</td>
                  <td>{h}</td>
                  <td>{money(price(p, s))}</td>
                  <td>{stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="product__note">
          Высота указана вместе с горшком. Перед доставкой пришлём фото именно
          вашего растения.
        </p>
      </section>
      <section id="care" className="product__section">
        <h2 className="product__section-title">Уход</h2>
        <ul className="product__care-tips">
          {p.tips?.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <p className="product__note">
          Больше советов в разделе <Link to="/care">«Уход за растениями»</Link>.
        </p>
      </section>
      <section id="delivery" className="product__section">
        <h2 className="product__section-title">Доставка и оплата</h2>
        <p>
          Доставим в течение двух часов в пределах МКАД или в выбранный интервал
          на следующий день. Самовывоз из шоурума бесплатный. Оплата картой или
          наличными при получении.
        </p>
      </section>
    </>
  );
}
export function Details({ p, modal }) {
  const [size, setSize] = useState("S"),
    ref = useRef();
  const { add, setQuick, garden, setGarden } = useShop();
  useEffect(() => {
    if (modal) ref.current.showModal();
  }, [modal]);
  const sizeSelect = (
    <select
      aria-label="Горшок"
      className="cart__size"
      value={size}
      onChange={(e) => setSize(e.target.value)}
    >
      <option value="S">S · 12 см</option>
      <option value="M">M · 17 см</option>
      <option value="L">L · 21 см</option>
    </select>
  );
  const buy = (
    <button
      disabled={!p.isAvailable}
      className={
        "button " +
        (modal ? "button--primary" : "button--secondary button--large")
      }
      onClick={() => add(p, size)}
    >
      В корзину
    </button>
  );
  if (modal)
    return (
      <dialog className="quick-view" ref={ref} onClose={() => setQuick(null)}>
        <button
          className="quick-view__close"
          title="Закрыть"
          onClick={() => setQuick(null)}
        >
          ×
        </button>
        <div className="quick-view__content">
          <div className="quick-view__media">
            <img className="product-card__image" src={img(p)} alt={p.alt} />
          </div>
          <div className="quick-view__info">
            <p className="quick-view__category">{p.category}</p>
            <h2 className="quick-view__title">{p.title}</h2>
            <p className="quick-view__latin">{p.latin}</p>
            <p>{p.description}</p>
            <Conditions p={p} />
            {sizeSelect}
            <p className="product__price">{money(price(p, size))}</p>
            <div className="quick-view__actions">
              {buy}
              <Marks p={p} />
              <Link to={"/catalog/" + p.id} onClick={() => setQuick(null)}>
                Подробнее →
              </Link>
            </div>
          </div>
        </div>
      </dialog>
    );
  return (
    <article className="product">
      <div
        className={
          "gallery product__gallery" + (p.id === 1 ? "" : " gallery--single")
        }
      >
        <figure className="gallery__main">
          <img className="gallery__image" src={img(p, 800)} alt={p.alt} />
        </figure>
        {p.id === 1 &&
          ["leaf", "green"].map((v) => (
            <figure className="gallery__thumb" key={v}>
              <img
                className="gallery__image"
                src={img({ image: "monstera-" + v }, 800)}
                alt="Монстера"
              />
            </figure>
          ))}
      </div>
      <div className="product__info">
        <Badge p={p} block="product" />
        <p className="product__category">{p.category}</p>
        <h1 className="product__title">{p.title}</h1>
        <p className="product__latin">{p.latin}</p>
        <p className="product__text">{p.description}</p>
        <Conditions p={p} full />
        <div className="product__buy">
          <p className="product__price">{money(price(p, size))}</p>
          <p className="product__stock">
            {p.isAvailable ? "✓ В наличии" : "Нет в наличии"} · ★ {p.rating}
          </p>
          <div className="product__actions">
            <Link
              className="button button--primary button--large product__button"
              to={"/order?item=" + p.id + "&size=" + size}
            >
              Купить в 1 клик
            </Link>
            {buy}
            {sizeSelect}
          </div>
          <Link
            to="/care"
            onClick={() => {
              if (!garden[p.id])
                setGarden({
                  ...garden,
                  [p.id]: {
                    days:
                      [7, 7, 5, 14, 14, 2, 3, 7, 5, 21, 14, 14][p.id - 1] || 7,
                    last: null,
                  },
                });
            }}
          >
            {garden[p.id]
              ? "Открыть график ухода"
              : "+ Добавить в мои растения"}
          </Link>
        </div>
      </div>
      <Info p={p} />
    </article>
  );
}
