import { Link, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { useSaved, useShop, img, money, price } from "../shop";
import { submitOrder } from "../api/productsApi";
function useBill() {
  const { cart, products } = useShop();
  const [code, setCode] = useSaved("promo", ""),
    [zone, setZone] = useSaved("zone", "center");
  const lines = cart.map((x) => ({
    ...x,
    p: products.find((p) => p.id === x.id),
  }));
  const sum = lines.reduce(
    (s, x) => s + (x.p ? price(x.p, x.size) * x.qty : 0),
    0,
  );
  const normalized = code.trim().toUpperCase().replaceAll("Ё", "Е");
  const discount =
    normalized === "ПОДОКОННИК10"
      ? Math.round(sum / 10)
      : normalized === "ЗЕЛЕНЬ500" && sum >= 3000
        ? 500
        : 0;
  const delivery =
    !sum || zone === "pickup"
      ? 0
      : zone === "outside"
        ? 990
        : sum - discount >= 5000
          ? 0
          : zone === "center"
            ? 390
            : 590;
  return {
    lines,
    code,
    setCode,
    zone,
    setZone,
    sum,
    discount,
    delivery,
    total: sum - discount + delivery,
    valid: lines.every((x) => x.p?.isAvailable),
  };
}
function Bill({ bill: b }) {
  return (
    <div>
      <p>
        Растения · {money(b.sum)}
        <br />
        Скидка · {money(b.discount)}
        <br />
        Доставка · {money(b.delivery)}
        {!!b.services && (
          <>
            <br />
            Услуги · {money(b.services)}
          </>
        )}
      </p>
      <h2>Итого {money(b.total)}</h2>
    </div>
  );
}
export function CartPage({ drawer = false }) {
  const [done, finish] = useState(false);
  const { cart, setCart } = useShop(),
    b = useBill();
  function resize(i, size) {
    const row = cart[i];
    const other = cart.findIndex((x) => x.id === row.id && x.size === size);
    setCart(
      other < 0
        ? cart.map((x, j) => (i === j ? { ...x, size } : x))
        : cart
            .map((x, j) => (j === other ? { ...x, qty: x.qty + row.qty } : x))
            .filter((_, j) => i !== j),
    );
  }
  function change(i, qty) {
    setCart(
      cart
        .map((x, j) => (i === j ? { ...x, qty } : x))
        .filter((x) => x.qty > 0),
    );
  }
  return (
    <>
      {!drawer && <h1>Корзина</h1>}
      <Link to="/history">Мои заявки →</Link>
      {done && !cart.length ? (
        <p role="status">
          Заявка подготовлена. Для подтверждения позвоните по номеру +7 (495)
          555-01-23.
        </p>
      ) : !cart.length ? (
        <p>
          Корзина пуста. <Link to="/catalog">Выбрать растения →</Link>
        </p>
      ) : (
        <div className="split">
          <div>
            {b.lines.map(({ p, id, size, qty }, i) => (
              <div className="line row" key={id + size}>
                {p && <img width="84" src={img(p)} alt="" />}
                <div>
                  <h3>{p?.title || "Товар недоступен"}</h3>
                  <select
                    aria-label={"Размер горшка: " + p?.title}
                    value={size}
                    onChange={(e) => resize(i, e.target.value)}
                  >
                    <option value="S">S, горшок 12 см</option>
                    <option value="M">M, горшок 17 см</option>
                    <option value="L">L, горшок 21 см</option>
                  </select>
                  {p && money(price(p, size) * qty)}
                </div>
                <div className="row">
                  <button className="light" onClick={() => change(i, qty - 1)}>
                    −
                  </button>
                  {qty}
                  <button className="light" onClick={() => change(i, qty + 1)}>
                    +
                  </button>
                  <button className="light" onClick={() => change(i, 0)}>
                    Удалить
                  </button>
                </div>
              </div>
            ))}
          </div>
          <section className="panel">
            <label>
              Получение
              <select
                value={b.zone}
                onChange={(e) => b.setZone(e.target.value)}
              >
                <option value="center">Центр Москвы</option>
                <option value="mkad">В пределах МКАД</option>
                <option value="pickup">Самовывоз из шоурума · бесплатно</option>
                <option value="outside">За МКАД до 20 км</option>
              </select>
            </label>
            <label>
              Промокод
              <input
                value={b.code}
                onChange={(e) => b.setCode(e.target.value)}
                placeholder="ПОДОКОННИК10"
              />
            </label>
            {b.code && !b.discount && (
              <small>Проверьте код. ЗЕЛЕНЬ500 действует от 3 000 ₽.</small>
            )}
            <Bill bill={b} />
            {b.valid ? (
              <Link className="btn" to="/order?item=cart">
                Оформить заявку
              </Link>
            ) : (
              <p>Удалите недоступные товары</p>
            )}
          </section>
        </div>
      )}
      {drawer && cart.length > 0 && b.valid && (
        <OrderForm b={b} onDone={() => finish(true)} inline />
      )}
    </>
  );
}
const empty = {
  name: "",
  email: "",
  phone: "",
  item: "",
  comment: "",
  address: "",
  date: "",
  time: "12:00–15:00",
  kit: false,
  repot: false,
};
function validate(f, agree, pickup) {
  const errors = {};
  if (!/^[\p{L}][\p{L} ’'-]{1,59}$/u.test(f.name.trim()))
    errors.name = "Укажите имя, минимум две буквы";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim()))
    errors.email = "Введите корректный e-mail";
  if (!/^(\+7|8)\d{10}$/.test(f.phone.replace(/[ ()-]/g, "")))
    errors.phone = "Введите номер в формате +7 999 123-45-67";
  if (!f.item) errors.item = "Выберите товар или тему";
  if (f.item === "cart" && !pickup && f.address.trim().length < 5)
    errors.address = "Укажите улицу и дом";
  if (f.comment.trim().length < 3)
    errors.comment = "Добавьте комментарий от трёх символов";
  if (!agree) errors.agree = "Подтвердите согласие";
  if (f.item === "cart" && f.date && f.date < today())
    errors.date = "Выберите сегодняшнюю или более позднюю дату";
  return errors;
}
function today() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function OrderPage() {
  const b = useBill();
  return <OrderForm b={b} />;
}
function OrderForm({ b, inline = false, onDone }) {
  const { products, cart, setCart, setOrders } = useShop(),
    [params] = useSearchParams();
  const [draft, save] = useSaved("draft", null);
  const available = products.filter((p) => p.isAvailable);
  const options = [
    ...(cart.length && b.valid ? [["cart", "Вся корзина"]] : []),
    ["question", "Вопрос об уходе"],
    ...available.map((p) => [String(p.id), p.title]),
  ];
  const [f, set] = useState(() => {
    const item = inline ? "cart" : params.get("item") || draft?.item;
    return {
      ...empty,
      ...draft,
      item: options.some(([k]) => k === item) ? item : "",
    };
  });
  const [agree, consent] = useState(false),
    [errors, show] = useState({}),
    [status, mark] = useState("");
  const isCart = f.item === "cart";
  const pickup = b.zone === "pickup";
  const services = (f.kit ? 490 : 0) + (f.repot ? 350 : 0);
  function service(k) {
    return {
      type: "checkbox",
      checked: f[k],
      onChange: (e) => {
        const next = { ...f, [k]: e.target.checked };
        set(next);
        save(next);
      },
    };
  }
  function field(k) {
    return {
      value: f[k],
      name: k,
      "aria-invalid": !!errors[k],
      onChange: (e) => {
        const next = { ...f, [k]: e.target.value };
        set(next);
        save(next);
        show({ ...errors, [k]: null });
      },
    };
  }
  const error = (k) => errors[k] && <small role="alert">{errors[k]}</small>;
  async function submit(e) {
    e.preventDefault();
    const issues = validate(f, agree, pickup);
    show(issues);
    if (Object.keys(issues).length) return;
    mark("busy");
    const items = isCart
      ? cart
      : f.item === "question"
        ? []
        : [
            {
              id: Number(f.item),
              qty: 1,
              size: ["M", "L"].includes(params.get("size"))
                ? params.get("size")
                : "S",
            },
          ];
    const total = isCart
      ? b.total + services
      : items.length
        ? price(
            products.find((p) => p.id === items[0].id),
            items[0].size,
          )
        : 0;
    try {
      await submitOrder({
        ...f,
        agree,
        items,
        total,
        address: isCart && !pickup ? f.address : "",
        zone: isCart ? b.zone : null,
        promo: isCart ? b.code : null,
      });
      if (items.length)
        setOrders((old) =>
          [{ items, total, time: Date.now() }, ...old].slice(0, 20),
        );
      if (isCart) {
        if (inline) {
          localStorage.removeItem("kr5:draft");
          onDone();
        }
        setCart([]);
        b.setCode("");
      }
      save(null);
      set(inline ? { ...empty, item: "cart" } : empty);
      consent(false);
      mark("done");
    } catch {
      mark("failed");
    }
  }
  if (status === "done")
    return (
      <section role="status">
        <h1>Заявка подготовлена</h1>
        <p>
          {import.meta.env.VITE_API_URL
            ? "Заявка отправлена."
            : "Для подтверждения позвоните по номеру +7 (495) 555-01-23."}
        </p>
        <Link to="/history">Мои заявки →</Link> ·{" "}
        <Link to="/catalog">В каталог →</Link>
      </section>
    );
  return (
    <>
      {inline ? <h2>Оформление заказа</h2> : <h1>Оставить заявку</h1>}
      <form
        className="order-form cart-drawer__form"
        onSubmit={submit}
        noValidate
      >
        <fieldset disabled={status === "busy"}>
          {[
            ["name", "Имя", "text"],
            ["email", "E-mail", "email"],
            ["phone", "Телефон", "tel"],
          ].map(([k, t, type]) => (
            <label key={k}>
              {t}
              <input type={type} {...field(k)} />
              {error(k)}
            </label>
          ))}
          {!inline && (
            <label>
              Растение или тема
              <select {...field("item")}>
                <option value="">Выберите тему</option>
                {options.map(([k, t]) => (
                  <option key={k} value={k}>
                    {t}
                  </option>
                ))}
              </select>
              {error("item")}
            </label>
          )}
          {isCart && (
            <>
              <fieldset className="order-form__group">
                <legend>Получение</legend>
                {pickup ? (
                  <p>Самовывоз · Большая Грузинская, 12</p>
                ) : (
                  <label>
                    Адрес доставки
                    <input {...field("address")} />
                    {error("address")}
                  </label>
                )}
                <label>
                  Дата
                  <input type="date" min={today()} {...field("date")} />
                  {error("date")}
                </label>
                <label>
                  Интервал
                  <select {...field("time")}>
                    {[
                      "09:00–12:00",
                      "12:00–15:00",
                      "15:00–18:00",
                      "18:00–22:00",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </fieldset>
              <fieldset className="order-form__group">
                <legend>Услуги</legend>
                <label>
                  <input {...service("kit")} /> Набор для ухода (+490 ₽)
                </label>
                <label>
                  <input {...service("repot")} /> Пересадка в кашпо побольше
                  (+350 ₽)
                </label>
              </fieldset>
              <Bill bill={{ ...b, services, total: b.total + services }} />
            </>
          )}
          <label>
            Комментарий
            <textarea rows="3" maxLength="1000" {...field("comment")} />
            {error("comment")}
          </label>
          <label>
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => {
                consent(e.target.checked);
                show({ ...errors, agree: null });
              }}
            />{" "}
            Согласен на обработку данных{error("agree")}
          </label>
          <p>
            <small>
              Черновик сохраняется на этом устройстве до очистки или завершения
              заявки.
            </small>
          </p>
          {status === "failed" && (
            <p role="alert">Не удалось отправить. Попробуйте ещё раз.</p>
          )}
          <div className="row">
            <button>
              {status === "busy" ? "Подготовка…" : "Подготовить заявку"}
            </button>
            <button
              className="light"
              type="button"
              onClick={() => {
                set(inline ? { ...empty, item: "cart" } : empty);
                save(null);
                consent(false);
                show({});
                mark("");
              }}
            >
              Очистить
            </button>
          </div>
        </fieldset>
      </form>
    </>
  );
}
