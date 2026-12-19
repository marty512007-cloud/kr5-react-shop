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
export function CatalogPage() {
  const { products, tell, fav } = useShop(),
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
  const [open, setOpen] = useState(false);
  const chosen = get("level").split(",").filter(Boolean);
  function changeLevel(value) {
    update(
      "level",
      (chosen.includes(value)
        ? chosen.filter((x) => x !== value)
        : [...chosen, value]
      ).join(","),
    );
  }

  const sort = {
    cheap: (a, b) => price(a) - price(b),
    high: (a, b) => price(b) - price(a),
    az: (a, b) => a.title.localeCompare(b.title, "ru"),
    za: (a, b) => b.title.localeCompare(a.title, "ru"),
    rating: (a, b) => b.rating - a.rating,
  };
  const results = products
    .filter(
      (p) =>
        p.title.toLowerCase().includes(get("q").trim().toLowerCase()) &&
        (!get("category") || p.category === get("category")) &&
        (!chosen.length || chosen.includes(p.level)) &&
        (!get("favorites") || fav.includes(p.id)) &&
        (!get("min") || price(p) >= Number(get("min"))) &&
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
      {" "}
      <nav className="breadcrumbs container" aria-label="Хлебные крошки">
        <ol className="breadcrumbs__list">
          <li className="breadcrumbs__item">
            <Link className="breadcrumbs__link" to="/">
              Главная
            </Link>
          </li>
          <li className="breadcrumbs__item">
            <span className="breadcrumbs__current" aria-current="page">
              Каталог
            </span>
          </li>
        </ol>
      </nav>
      <section>
        <div className="container">
          <header className="page-header">
            <h1 className="page-header__title">Каталог растений</h1>
            <p className="page-header__text">
              12 видов в шоуруме у метро «Баррикадная». Ищите растение по
              названию, выбирайте категорию и сортируйте по цене. Все растения
              продаются в горшке с грунтом.
            </p>
          </header>
          <nav className="category-nav" aria-label="Категории каталога">
            <ul className="category-nav__list">
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === ""
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "");
                  }}
                  to="/catalog"
                >
                  Все растения
                </Link>
              </li>
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === "Крупные растения"
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "Крупные растения");
                  }}
                  to="/catalog?category=large"
                >
                  Крупные растения
                </Link>
              </li>
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === "Неприхотливые"
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "Неприхотливые");
                  }}
                  to="/catalog?category=easy"
                >
                  Неприхотливые
                </Link>
              </li>
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === "Декоративные и цветущие"
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "Декоративные и цветущие");
                  }}
                  to="/catalog?category=decor"
                >
                  Декоративные и цветущие
                </Link>
              </li>
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === "Ампельные"
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "Ампельные");
                  }}
                  to="/catalog?category=ampel"
                >
                  Ампельные
                </Link>
              </li>
              <li className="category-nav__item">
                <Link
                  className={
                    "category-nav__link" +
                    (get("category") === "Суккуленты и кактусы"
                      ? " category-nav__link--active"
                      : "")
                  }
                  onClick={(e) => {
                    e.preventDefault();
                    update("category", "Суккуленты и кактусы");
                  }}
                  to="/catalog?category=succulents"
                >
                  Суккуленты и кактусы
                </Link>
              </li>
            </ul>
          </nav>
          <div className="catalog">
            <aside
              className={
                "filters catalog__filters" + (open ? " filters--open" : "")
              }
              aria-labelledby="filters-title"
            >
              <div className="filters__head">
                <h2 className="filters__title" id="filters-title">
                  Фильтры
                </h2>
                <button
                  className="filters__toggle"
                  type="button"
                  aria-expanded={open}
                  onClick={() => setOpen(!open)}
                  aria-controls="filters-form"
                >
                  {open ? "Скрыть фильтры" : "Показать фильтры"}
                </button>
              </div>
              <form
                className="filters__form"
                id="filters-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  document.getElementById("catalog-count").scrollIntoView();
                }}
                onReset={(e) => {
                  e.preventDefault();
                  set({});
                }}
              >
                <fieldset className="filters__group">
                  <legend className="filters__legend">Освещение</legend>
                  <ul className="filters__options">
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="radio"
                        id="f-light-any"
                        name="light"
                        checked={get("light") === ""}
                        onChange={() => update("light", "")}
                      />
                      <label className="filters__label" htmlFor="f-light-any">
                        Любое
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="radio"
                        id="f-light-shade"
                        name="light"
                        checked={get("light") === "shade"}
                        onChange={() => update("light", "shade")}
                      />
                      <label className="filters__label" htmlFor="f-light-shade">
                        Тень и полутень
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="radio"
                        id="f-light-diffused"
                        name="light"
                        checked={get("light") === "diffused"}
                        onChange={() => update("light", "diffused")}
                      />
                      <label
                        className="filters__label"
                        htmlFor="f-light-diffused"
                      >
                        Рассеянный свет
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="radio"
                        id="f-light-sun"
                        name="light"
                        checked={get("light") === "sun"}
                        onChange={() => update("light", "sun")}
                      />
                      <label className="filters__label" htmlFor="f-light-sun">
                        Прямое солнце
                      </label>
                    </li>
                  </ul>
                </fieldset>
                <fieldset className="filters__group">
                  <legend className="filters__legend">Сложность ухода</legend>
                  <ul className="filters__options">
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-level-easy"
                        name="level"
                        checked={chosen.includes("easy")}
                        onChange={() => changeLevel("easy")}
                      />
                      <label className="filters__label" htmlFor="f-level-easy">
                        Лёгкий
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-level-medium"
                        name="level"
                        checked={chosen.includes("medium")}
                        onChange={() => changeLevel("medium")}
                      />
                      <label
                        className="filters__label"
                        htmlFor="f-level-medium"
                      >
                        Средний
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-level-hard"
                        name="level"
                        checked={chosen.includes("hard")}
                        onChange={() => changeLevel("hard")}
                      />
                      <label className="filters__label" htmlFor="f-level-hard">
                        Сложный
                      </label>
                    </li>
                  </ul>
                </fieldset>
                <fieldset className="filters__group">
                  <legend className="filters__legend">Цена, ₽</legend>
                  <div className="filters__range">
                    <div className="filters__range-field">
                      <label className="filters__label" htmlFor="price-from">
                        от
                      </label>
                      <input
                        className="filters__input"
                        id="price-from"
                        name="price-from"
                        value={get("min")}
                        onChange={(e) => update("min", e.target.value)}
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        placeholder="590"
                      />
                    </div>
                    <div className="filters__range-field">
                      <label className="filters__label" htmlFor="price-to">
                        до
                      </label>
                      <input
                        className="filters__input"
                        id="price-to"
                        name="price-to"
                        value={get("max")}
                        onChange={(e) => update("max", e.target.value)}
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        placeholder="4200"
                      />
                    </div>
                  </div>
                </fieldset>
                <fieldset className="filters__group">
                  <legend className="filters__legend">Дополнительно</legend>
                  <ul className="filters__options">
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-pets-safe"
                        name="pets"
                        checked={!!get("pet")}
                        onChange={(e) =>
                          update("pet", e.target.checked ? "1" : "")
                        }
                        value="safe"
                      />
                      <label className="filters__label" htmlFor="f-pets-safe">
                        Безопасно для животных
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-sale-yes"
                        name="sale"
                        checked={!!get("sale")}
                        onChange={(e) =>
                          update("sale", e.target.checked ? "1" : "")
                        }
                        value="yes"
                      />
                      <label className="filters__label" htmlFor="f-sale-yes">
                        Со скидкой
                      </label>
                    </li>
                    <li className="filters__option">
                      <input
                        className="filters__control"
                        type="checkbox"
                        id="f-favorites"
                        name="favorites"
                        checked={!!get("favorites")}
                        onChange={(e) =>
                          update("favorites", e.target.checked ? "1" : "")
                        }
                        value="yes"
                      />
                      <label className="filters__label" htmlFor="f-favorites">
                        Только избранное (
                        <span className="favorites-count">0</span>)
                      </label>
                    </li>
                  </ul>
                </fieldset>
                <div className="filters__actions">
                  <button className="button button--primary" type="submit">
                    Применить
                  </button>
                  <button className="button button--secondary" type="reset">
                    Сбросить
                  </button>
                </div>
              </form>
            </aside>
            <div className="catalog__content">
              <div className="catalog__toolbar">
                <div className="catalog__search">
                  <label className="catalog__label" htmlFor="search">
                    Поиск по названию
                  </label>
                  <input
                    className="catalog__search-input"
                    id="search"
                    name="q"
                    value={get("q")}
                    onChange={(e) => update("q", e.target.value)}
                    type="search"
                    placeholder="Например, монстера"
                    autoComplete="off"
                    enterKeyHint="search"
                  />
                </div>
                <div className="catalog__sort">
                  <label className="catalog__label" htmlFor="category">
                    Категория
                  </label>
                  <select
                    className="catalog__sort-select"
                    id="category"
                    name="category"
                    value={get("category")}
                    onChange={(e) => update("category", e.target.value)}
                  >
                    <option value="">Все категории</option>
                    <option value="Крупные растения">Крупные растения</option>
                    <option value="Неприхотливые">Неприхотливые</option>
                    <option value="Декоративные и цветущие">
                      Декоративные и цветущие
                    </option>
                    <option value="Ампельные">Ампельные</option>
                    <option value="Суккуленты и кактусы">
                      Суккуленты и кактусы
                    </option>
                  </select>
                </div>
                <div className="catalog__sort">
                  <label className="catalog__label" htmlFor="sort">
                    Сортировка
                  </label>
                  <select
                    className="catalog__sort-select"
                    id="sort"
                    name="sort"
                    value={get("sort")}
                    onChange={(e) => update("sort", e.target.value)}
                  >
                    <option value="">Сначала популярные</option>
                    <option value="cheap">Сначала дешевле</option>
                    <option value="high">Сначала дороже</option>
                    <option value="az">По названию: А → Я</option>
                    <option value="za">По названию: Я → А</option>
                    <option value="rating">По рейтингу</option>
                  </select>
                </div>
              </div>
              <div className="extra">
                <div className="row">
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
                        await navigator.clipboard.writeText(
                          window.location.href,
                        );
                        tell("Ссылка скопирована");
                      } catch {
                        tell("Скопируйте адрес страницы из браузера");
                      }
                    }}
                  >
                    Скопировать ссылку
                  </button>
                  <Link className="button button--secondary" to="/sets">
                    Набор по бюджету
                  </Link>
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
              </div>
              <p className="catalog__count" id="catalog-count" role="status">
                Найдено: {results.length}
              </p>
              {!!results.length && (
                <ProductList
                  variant="catalog"
                  query={get("q")}
                  list={results.slice((page - 1) * 8, page * 8)}
                />
              )}
              <div className="extra">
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
              </div>
              <div
                className="catalog__empty"
                id="catalog-empty"
                hidden={!!results.length}
              >
                <p className="catalog__empty-title">Ничего не найдено</p>
                <p className="catalog__empty-text">
                  Попробуйте изменить запрос или сбросить фильтры.
                </p>
                <button
                  className="button button--secondary"
                  type="button"
                  id="catalog-reset"
                  onClick={() => set({})}
                >
                  Сбросить поиск и фильтры
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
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
      <nav className="breadcrumbs container">
        <Link to="/">Главная</Link> /{" "}
        <Link to={loc.state?.back || "/catalog"}>Каталог</Link> / {p.title}
      </nav>
      <div className="container">
        <Details key={p.id} p={p} />
        {!!similar.length && (
          <aside className="related">
            <h2 className="section__title">Похожие растения</h2>
            <ProductList variant="related" list={similar} />
          </aside>
        )}
      </div>
    </>
  );
}
