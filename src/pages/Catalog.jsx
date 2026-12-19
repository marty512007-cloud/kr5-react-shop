import { useState, useCallback, useEffect } from "react";
import {
  Link,
  useLocation,
  useSearchParams,
  useParams,
} from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { ProductList, Details } from "../components/Products";
import { price, useShop, useSaved, useLoad, Loading, levels } from "../shop";
import { getProductById } from "../api/productsApi";
const light = {
  shade: "Полутень",
  diffused: "Рассеянный свет",
  sun: "Яркое солнце",
};
function Select({ label, options, value, onChange }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">{label}</option>
      {Object.entries(options).map(([v, t]) => (
        <option key={v} value={v}>
          {t}
        </option>
      ))}
    </select>
  );
}
export function HomePage() {
  const { products, recent } = useShop();
  const [sun, setSun] = useState(""),
    [pet, setPet] = useState(false);
  const seen = recent
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  return (
    <>
      <section className="hero">
        <div>
          <small className="row">
            <MapPin />
            Доставка по Москве
          </small>
          <h1>
            Комнатные
            <br />
            растения
          </h1>
          <p>
            Подберите зелёного соседа для солнечной гостиной или тихого уголка в
            тени.
          </p>
          <Link className="btn" to="/catalog">
            В каталог <ArrowRight />
          </Link>
        </div>
        <img
          src={import.meta.env.BASE_URL + "images/hero-wide-900.webp"}
          alt="Растения на подоконнике"
        />
      </section>
      <div className="row between">
        <h2>Часто выбирают</h2>
        <Link to="/catalog">Весь каталог →</Link>
      </div>
      <ProductList
        list={[...products]
          .sort((a, b) => b.popularity - a.popularity)
          .slice(0, 4)}
      />
      <section className="panel">
        <h2>Что подойдёт для вашей комнаты?</h2>
        <div className="row">
          <Select
            label="Любой свет"
            options={light}
            value={sun}
            onChange={setSun}
          />
          <label>
            <input
              type="checkbox"
              checked={pet}
              onChange={(e) => setPet(e.target.checked)}
            />{" "}
            Есть питомцы
          </label>
          <Link
            className="btn"
            to={"/catalog?light=" + sun + (pet ? "&pet=1" : "")}
          >
            Подобрать растения
          </Link>
        </div>
      </section>
      {!!seen.length && (
        <>
          <h2>Недавно смотрели</h2>
          <ProductList list={seen} />
        </>
      )}
    </>
  );
}
export function CatalogPage() {
  const { products, tell } = useShop(),
    [params, set] = useSearchParams(),
    [saved, save] = useSaved("filters", []);
  const get = (k) => params.get(k) || "";
  function update(k, v) {
    const next = new URLSearchParams(params);
    next.delete("page");
    if (v) next.set(k, v);
    else next.delete(k);
    set(next, { replace: k !== "page" });
    if (k === "page") window.scrollTo(0, 0);
  }
  const categories = [...new Set(products.map((p) => p.category))];
  const sort = {
    cheap: (a, b) => price(a) - price(b),
    high: (a, b) => price(b) - price(a),
    az: (a, b) => a.title.localeCompare(b.title, "ru"),
    rating: (a, b) => b.rating - a.rating,
  };
  const results = products
    .filter(
      (p) =>
        p.title.toLowerCase().includes(get("q").trim().toLowerCase()) &&
        (!get("category") || p.category === get("category")) &&
        (!get("level") || p.level === get("level")) &&
        (!get("light") || p.light.includes(get("light"))) &&
        (!get("pet") || p.isPetSafe) &&
        (!get("sale") || p.discountPercent) &&
        (!get("max") || price(p) <= Number(get("max"))),
    )
    .sort(
      Object.hasOwn(sort, get("sort"))
        ? sort[get("sort")]
        : (a, b) => b.popularity - a.popularity,
    );
  const pages = Math.ceil(results.length / 8),
    page = Math.max(1, Math.min(pages, parseInt(get("page")) || 1));
  const filters = params.toString();
  return (
    <>
      <h1>Каталог</h1>
      <div className="filters">
        <input
          type="search"
          placeholder="Поиск по названию"
          value={get("q")}
          onChange={(e) => update("q", e.target.value)}
        />
        {[
          [
            "category",
            "Все категории",
            Object.fromEntries(categories.map((t) => [t, t])),
          ],
          ["light", "Любой свет", light],
          ["level", "Любой уход", levels],
          [
            "sort",
            "По популярности",
            {
              cheap: "Сначала дешевле",
              high: "Сначала дороже",
              az: "По названию",
              rating: "По рейтингу",
            },
          ],
        ].map(([k, label, options]) => (
          <Select
            key={k}
            label={label}
            options={options}
            value={get(k)}
            onChange={(v) => update(k, v)}
          />
        ))}
        <input
          aria-label="Цена до"
          type="number"
          min="0"
          placeholder="Цена до, ₽"
          value={get("max")}
          onChange={(e) => update("max", e.target.value)}
        />
      </div>
      <div className="row">
        {[
          ["pet", "Безопасны для питомцев"],
          ["sale", "Со скидкой"],
        ].map(([k, t]) => (
          <label key={k}>
            <input
              type="checkbox"
              checked={!!get(k)}
              onChange={(e) => update(k, e.target.checked ? "1" : "")}
            />{" "}
            {t}
          </label>
        ))}
        <button className="light" onClick={() => set({})}>
          Сбросить
        </button>
        <button
          className="light"
          disabled={!filters || saved.includes(filters)}
          onClick={() => save([...saved, filters])}
        >
          Сохранить подборку
        </button>
        <button
          className="light"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(window.location.href);
              tell("Ссылка скопирована");
            } catch {
              tell("Скопируйте адрес страницы из браузера");
            }
          }}
        >
          Скопировать ссылку
        </button>
      </div>
      {!!saved.length && (
        <details>
          <summary>Мои подборки ({saved.length})</summary>
          {saved.map((s, i) => (
            <div className="row" key={s}>
              <Link to={"/catalog?" + s}>
                Подборка {i + 1} ·{" "}
                {[...new URLSearchParams(s)]
                  .map(
                    ([k, v]) =>
                      ({
                        pet: "Для дома с питомцами",
                        sale: "Со скидкой",
                        page: "Страница " + v,
                        light: light[v],
                        level: levels[v],
                        max: "До " + v + " ₽",
                        sort: {
                          cheap: "Сначала дешевле",
                          high: "Сначала дороже",
                          az: "По названию",
                          rating: "По рейтингу",
                        }[v],
                      })[k] || v,
                  )
                  .join(" / ")}
              </Link>
              <button
                className="light"
                onClick={() => save(saved.filter((x) => x !== s))}
              >
                Удалить
              </button>
            </div>
          ))}
        </details>
      )}
      <p aria-live="polite">
        {results.length
          ? "Найдено растений — " + results.length
          : "Ничего не найдено. Измените условия поиска."}
      </p>
      {!!results.length && (
        <ProductList list={results.slice((page - 1) * 8, page * 8)} />
      )}
      {pages > 1 && (
        <div className="row pager">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              className={page === i + 1 ? "" : "light"}
              onClick={() => update("page", i + 1)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
export function ProductPage() {
  const { productId } = useParams(),
    loc = useLocation();
  const { products, setRecent } = useShop();
  const load = useCallback(() => getProductById(productId), [productId]);
  const state = useLoad(load),
    p = state.data;
  useEffect(() => {
    if (p)
      setRecent((old) =>
        [p.id, ...old.filter((id) => id !== p.id)].slice(0, 4),
      );
  }, [p, setRecent]);
  if (state.error || state.loading) return <Loading state={state} />;
  if (!p)
    return (
      <>
        <h1>Товар не найден</h1>
        <Link to="/catalog">Вернуться в каталог</Link>
      </>
    );
  const score = (x) =>
    4 * Number(x.category === p.category) +
    2 * Number(x.level === p.level) +
    Number(x.light.some((l) => p.light.includes(l)));
  const similar = products
    .filter((x) => x.id !== p.id && x.isAvailable && score(x) > 0)
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        Math.abs(price(a) - price(p)) - Math.abs(price(b) - price(p)),
    )
    .slice(0, 4);
  return (
    <>
      <Link to={loc.state?.back || "/catalog"}>← В каталог</Link>
      <Details key={p.id} p={p} />
      {!!similar.length && (
        <>
          <h2>Похожие растения</h2>
          <ProductList list={similar} />
        </>
      )}
    </>
  );
}
