import Footer from "./components/Footer";
import { useEffect, useState } from "react";
import { Routes, Route, NavLink, Link, useLocation } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Moon,
  Sun,
  ChartNoAxesColumn,
  ArrowRight,
} from "lucide-react";
import { Shop, useSaved, useLoad, Loading, toggle, useShop } from "./shop";
import { getProducts } from "./api/productsApi";
import { ProductList, Details } from "./components/Products";
import { CatalogPage, ProductPage } from "./pages/Catalog";
import { Compare, History } from "./pages/Personal";
import { CartPage, OrderPage } from "./pages/Checkout";
import { HomePage, CarePage, Contacts, NotFoundPage } from "./pages/Store";
import { useRef } from "react";
function Header() {
  const { cart, fav, compare, dark, setDark } = useShop();
  const [menu, toggleMenu] = useState(false),
    [drawer, show] = useState(false),
    [top, setTop] = useState(false);
  const ref = useRef(null),
    location = useLocation();
  useEffect(() => {
    show(false);
    toggleMenu(false);
  }, [location]);
  useEffect(() => {
    if (drawer) ref.current.showModal();
  }, [drawer]);
  useEffect(() => {
    const scroll = () => setTop(window.scrollY > 500);
    const close = (e) => {
      if (e.key === "Escape") toggleMenu(false);
    };
    window.addEventListener("scroll", scroll);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <>
      <a
        href="#main"
        className="skip-link"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("main").focus();
        }}
      >
        Перейти к основному содержимому
      </a>
      <header className="site-header" id="top">
        <div className="site-header__inner container">
          <Link className="logo site-header__logo" to="/">
            <svg
              className="logo__mark"
              viewBox="0 0 40 40"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M6 36V17a14 14 0 0 1 28 0v19Z"
                fill="#E3EEDF"
                stroke="currentColor"
                strokeWidth="3"
              />
              <path
                d="M20 34V22"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M20 25c-5 0-8-3-8-7 5 0 8 3 8 7Zm0-3c0-4 3-7 8-7 0 4-3 7-8 7Z"
                fill="#2F6B3F"
              />
              <path
                d="M3 36h34"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <span className="logo__text">Подоконник</span>
            <span className="visually-hidden"> — на главную</span>
          </Link>
          <button
            className="cart-link site-header__cart"
            type="button"
            title="Корзина"
            onClick={() => show(true)}
            aria-haspopup="dialog"
          >
            <svg
              className="icon cart-link__icon"
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
            >
              <path
                d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <path
                d="M9 10V7a3 3 0 0 1 6 0v3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span className="cart-link__label">Корзина</span>
            <span className="cart-link__count">
              {cart.reduce((n, x) => n + x.qty, 0)}
            </span>
          </button>
          <button
            className="menu-toggle site-header__toggle"
            type="button"
            aria-expanded={menu}
            onClick={() => toggleMenu(!menu)}
            aria-controls="site-nav"
          >
            <span className="menu-toggle__icon" aria-hidden="true" />
            <span className="menu-toggle__label">Меню</span>
          </button>
          <nav
            onClick={() => toggleMenu(false)}
            className={
              "site-nav site-header__nav" + (menu ? " site-nav--open" : "")
            }
            id="site-nav"
            aria-label="Основная навигация"
          >
            <ul className="site-nav__list">
              {Object.entries({
                "/": "Главная",
                "/catalog": "Каталог",
                "/care": "Уход",
                "/contacts": "Контакты",
              }).map(([to, t]) => (
                <li className="site-nav__item" key={to}>
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      "site-nav__link" +
                      (isActive ? " site-nav__link--active" : "")
                    }
                  >
                    {t}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="tools">
              <button title="Сменить тему" onClick={() => setDark(!dark)}>
                {dark ? <Sun /> : <Moon />}
              </button>
              <Link title="Сравнение" to="/compare">
                <ChartNoAxesColumn />
                {compare.length || ""}
              </Link>
              <Link title="Избранное" to="/favorites">
                <Heart />
                {fav.length || ""}
              </Link>
            </div>
          </nav>
          <a className="site-header__phone" href="tel:+74955550123">
            +7 (495) 555-01-23
          </a>
        </div>
      </header>
      {drawer && (
        <dialog
          className="cart-drawer"
          aria-label="Корзина"
          ref={ref}
          onClose={() => show(false)}
          onClick={(e) => {
            if (
              e.target === ref.current &&
              e.clientX < ref.current.getBoundingClientRect().left
            )
              show(false);
          }}
        >
          <div className="cart-drawer__head">
            <h2 className="cart-drawer__title">Корзина</h2>
            <button
              className="button button--secondary"
              onClick={() => show(false)}
            >
              Закрыть
            </button>
          </div>
          <div className="cart-drawer__body extra">
            <CartPage drawer />
          </div>
        </dialog>
      )}
      {top && (
        <button
          className="to-top to-top--visible"
          aria-label="Наверх"
          onClick={() => window.scrollTo(0, 0)}
        >
          ↑
        </button>
      )}
    </>
  );
}
export default function App() {
  const state = useLoad(getProducts),
    products = state.data || [];
  const [cart, setCart] = useSaved("cart", []),
    [fav, setFav] = useSaved("favorites", []),
    [compare, setCompare] = useSaved("compare", []),
    [recent, setRecent] = useSaved("recent", []),
    [dark, setDark] = useSaved("dark", false),
    [garden, setGarden] = useSaved("garden", {}),
    [orders, setOrders] = useSaved("orders", []);
  const [quick, setQuick] = useState(null),
    [notice, setNotice] = useState(null);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  useEffect(() => {
    if (hash && state.data)
      document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, state.data]);
  const extra = ["/cart", "/history", "/order", "/compare"].includes(pathname);
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: "instant" });
    setQuick(null);
  }, [pathname]);
  useEffect(() => {
    if (notice) {
      const t = setTimeout(() => setNotice(null), 2400);
      return () => clearTimeout(t);
    }
  }, [notice]);
  const tell = (text) => setNotice({ text });
  function add(p, size = "S") {
    if (!p.isAvailable) return;
    setCart((old) => {
      const match = (x) => x.id === p.id && x.size === size;
      return old.some(match)
        ? old.map((x) => (match(x) ? { ...x, qty: x.qty + 1 } : x))
        : [...old, { id: p.id, size, qty: 1 }];
    });
    setQuick(null);
    tell(p.title + " · В корзине");
  }
  function compareItem(id) {
    if (compare.length >= 4 && !compare.includes(id))
      return tell("В сравнении уже четыре растения");
    setCompare(toggle(compare, id));
  }
  return (
    <Shop.Provider
      value={{
        products,
        cart,
        setCart,
        add,
        fav,
        setFav,
        compare,
        compareItem,
        quick,
        setQuick,
        recent,
        setRecent,
        dark,
        setDark,
        garden,
        setGarden,
        orders,
        setOrders,
        tell,
      }}
    >
      <div className={dark ? "site dark" : "site"}>
        <Header />
        <main
          id="main"
          tabIndex={-1}
          className={
            extra
              ? "main container extra section"
              : pathname === "/favorites"
                ? "main section container"
                : "main"
          }
        >
          {!state.data ? (
            <Loading state={state} />
          ) : (
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/catalog" element={<CatalogPage />} />
              <Route path="/catalog/:productId" element={<ProductPage />} />
              <Route
                path="/favorites"
                element={
                  <>
                    <h1>Избранное</h1>
                    <ProductList
                      list={products.filter((p) => fav.includes(p.id))}
                    />
                  </>
                }
              />
              <Route path="/compare" element={<Compare />} />
              <Route path="/care" element={<CarePage />} />
              <Route path="/history" element={<History />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/order" element={<OrderPage />} />
              <Route path="/contacts" element={<Contacts />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          )}
        </main>
        <Footer />
        {quick && <Details key={quick.id} p={quick} modal />}
        {notice && (
          <div role="status" className="toast">
            {notice.text}
          </div>
        )}
      </div>
    </Shop.Provider>
  );
}
