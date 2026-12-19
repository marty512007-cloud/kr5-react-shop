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
import { CatalogPage, ProductPage, HomePage } from "./pages/Catalog";
import { Care, Compare, History } from "./pages/Personal";
import { CartPage, OrderPage } from "./pages/Checkout";
function Header() {
  const { cart, fav, compare, dark, setDark } = useShop();
  return (
    <header>
      <div className="wrap row">
        <Link className="logo" to="/">
          <img
            src={import.meta.env.BASE_URL + "images/favicon.svg"}
            width="36"
            alt=""
          />
          Подоконник
        </Link>
        <nav className="row">
          {Object.entries({
            "/": "Главная",
            "/catalog": "Каталог",
            "/care": "Уход",
            "/contacts": "Контакты",
          }).map(([to, t]) => (
            <NavLink key={to} to={to}>
              {t}
            </NavLink>
          ))}
        </nav>
        <div className="row tools">
          <button
            className="icon"
            title="Сменить тему"
            onClick={() => setDark(!dark)}
          >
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
          <Link className="btn" title="Корзина" to="/cart">
            <ShoppingBag />
            <span>Корзина</span> {cart.reduce((n, x) => n + x.qty, 0)}
          </Link>
        </div>
      </div>
    </header>
  );
}
function NotFoundPage() {
  return (
    <>
      <h1>404 · Страница не найдена</h1>
      <Link to="/">На главную →</Link>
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
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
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
        <main className="wrap">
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
              <Route path="/care" element={<Care />} />
              <Route path="/history" element={<History />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/order" element={<OrderPage />} />
              <Route
                path="/contacts"
                element={
                  <>
                    <h1>Контакты</h1>
                    <h2>
                      <a href="tel:+74955550123">+7 (495) 555-01-23</a>
                    </h2>
                    <p>
                      Доставка по Москве и до 20 км за МКАД. В пределах МКАД
                      доставим бесплатно при заказе от 5 000 ₽.
                    </p>
                    <Link className="btn" to="/order">
                      Задать вопрос <ArrowRight />
                    </Link>
                  </>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          )}
        </main>
        <footer>
          <div className="wrap row">
            <strong>© Подоконник</strong>
            <Link to="/history">Мои заявки</Link>
            <Link to="/order">Оставить заявку</Link>
            <Link to="/care">Мои растения</Link>
            <a href="tel:+74955550123">+7 (495) 555-01-23</a>
          </div>
        </footer>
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
