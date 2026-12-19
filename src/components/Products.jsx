import { Heart, ChartNoAxesColumn, Eye, ShoppingBag, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useShop, img, money, price, toggle, levels } from "../shop";
function Marks({ p }) {
  const { fav, setFav, compare, compareItem } = useShop();
  return (
    <div className="row marks">
      <button
        title="Избранное"
        aria-pressed={fav.includes(p.id)}
        onClick={() => setFav(toggle(fav, p.id))}
      >
        <Heart />
      </button>
      <button
        title="Сравнить"
        aria-pressed={compare.includes(p.id)}
        onClick={() => compareItem(p.id)}
      >
        <ChartNoAxesColumn />
      </button>
    </div>
  );
}
export function ProductCard({ p }) {
  const { add, setQuick } = useShop(),
    loc = useLocation();
  const link = "/catalog/" + p.id;
  const state = {
    back: loc.pathname === "/catalog" ? loc.pathname + loc.search : "/catalog",
  };
  return (
    <article>
      <div className="photo">
        <Link to={link} state={state}>
          <img src={img(p)} alt={p.alt} />
        </Link>
        <b className="tag">
          {p.discountPercent
            ? "−" + p.discountPercent + "%"
            : p.badge === "hit"
              ? "Хит"
              : p.badge === "new"
                ? "Новинка"
                : ""}
        </b>
        <Marks p={p} />
        <button
          className="eye"
          title="Быстрый просмотр"
          onClick={() => setQuick(p)}
        >
          <Eye />
        </button>
      </div>
      <small>
        {p.category} · ★ {p.rating}
      </small>
      <h3>
        <Link to={link} state={state}>
          {p.title}
        </Link>
      </h3>
      <small>
        {p.lightText} · {p.isAvailable ? "В наличии" : "Нет в наличии"}
      </small>
      <div className="row buy">
        <strong>{money(price(p))}</strong>
        {!!p.discountPercent && <del>{money(p.price)}</del>}
        <button
          disabled={!p.isAvailable}
          title="В корзину"
          onClick={() => add(p)}
        >
          <ShoppingBag />
        </button>
      </div>
    </article>
  );
}
export function ProductList({ list }) {
  return list.length ? (
    <div className="grid">
      {list.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  ) : (
    <p>
      Здесь пока нет растений. <Link to="/catalog">В каталог →</Link>
    </p>
  );
}
export function Details({ p, modal }) {
  const [size, setSize] = useState("S"),
    ref = useRef();
  const { add, setQuick, garden, setGarden } = useShop();
  useEffect(() => {
    if (modal) ref.current.showModal();
  }, [modal]);
  const content = (
    <div className="split">
      <img className="big" src={img(p, 800)} alt={p.alt} />
      <div>
        <small>
          {p.category} · ★ {p.rating} ·{" "}
          {p.isAvailable ? "В наличии" : "Нет в наличии"}
        </small>
        <h2>{p.title}</h2>
        <i>{p.latin}</i>
        <p>{p.description}</p>
        <p>
          Свет — {p.lightText}
          <br />
          Полив — {p.waterText}
          <br />
          Уход — {levels[p.level]}
        </p>
        <div className="row">
          <select
            aria-label="Горшок"
            value={size}
            onChange={(e) => setSize(e.target.value)}
          >
            <option value="S">S · 12 см</option>
            <option value="M">M · 17 см</option>
            <option value="L">L · 21 см</option>
          </select>
          <Marks p={p} />
        </div>
        <h2>{money(price(p, size))}</h2>
        <div className="row">
          <button disabled={!p.isAvailable} onClick={() => add(p, size)}>
            В корзину
          </button>
          {modal ? (
            <Link to={"/catalog/" + p.id} onClick={() => setQuick(null)}>
              Подробнее →
            </Link>
          ) : (
            <Link to={"/order?item=" + p.id}>Оставить заявку →</Link>
          )}
        </div>
        <p>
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
        </p>
      </div>
    </div>
  );
  return modal ? (
    <dialog ref={ref} onClose={() => setQuick(null)}>
      <button title="Закрыть" onClick={() => setQuick(null)}>
        <X />
      </button>
      {content}
    </dialog>
  ) : (
    content
  );
}
