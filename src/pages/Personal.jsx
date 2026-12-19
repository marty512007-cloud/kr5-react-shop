import { Link, useNavigate } from "react-router-dom";
import { useShop, money, img, price, levels } from "../shop";
export function Compare() {
  const { products, compare, compareItem, add } = useShop();
  const list = products.filter((p) => compare.includes(p.id));
  const rows = {
    Цена: (p) => money(price(p)),
    Рейтинг: (p) => p.rating,
    Свет: (p) => p.lightText,
    Полив: (p) => p.waterText,
    Уход: (p) => levels[p.level],
    "Для дома с питомцами": (p) => (p.isPetSafe ? "Да" : "Нет"),
  };
  return (
    <>
      <h1>Сравнение</h1>
      <p>
        Выберите до четырёх растений по значку со столбиками.{" "}
        <Link to="/catalog">В каталог →</Link>
      </p>
      {!!list.length && (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Растение</th>
                {list.map((p) => (
                  <th key={p.id}>
                    <Link to={"/catalog/" + p.id}>
                      <img width="120" src={img(p)} alt="" />
                      <br />
                      {p.title}
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(rows).map(([name, value]) => (
                <tr key={name}>
                  <th>{name}</th>
                  {list.map((p) => (
                    <td key={p.id}>{value(p)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th>Выбор</th>
                {list.map((p) => (
                  <td key={p.id}>
                    <button disabled={!p.isAvailable} onClick={() => add(p)}>
                      В корзину
                    </button>{" "}
                    <button className="light" onClick={() => compareItem(p.id)}>
                      Убрать
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function nextDate({ last, days }) {
  if (!last) return "Проверьте грунт сегодня";
  const date = new Date(last);
  date.setDate(date.getDate() + days);
  return date.setHours(0, 0, 0, 0) <= Date.now()
    ? "Пора проверить грунт"
    : "Проверить " + date.toLocaleDateString("ru-RU");
}
export function Care() {
  const { garden, setGarden, products } = useShop();
  return (
    <>
      <h1>Мои растения</h1>
      <p>
        Добавьте растение с его страницы и настройте интервал проверки. Перед
        поливом убедитесь, что грунт успел подсохнуть настолько, насколько нужно
        этому виду.
      </p>
      <Link to="/catalog">Выбрать растение →</Link>
      {products
        .filter((p) => garden[p.id])
        .map((p) => {
          const entry = garden[p.id],
            update = (patch) =>
              setGarden({ ...garden, [p.id]: { ...entry, ...patch } });
          return (
            <section className="panel row" key={p.id}>
              <img width="100" src={img(p)} alt="" />
              <div>
                <h3>{p.title}</h3>
                {p.waterText}
                <p>{nextDate(entry)}</p>
                {entry.last && (
                  <small>
                    Последний полив —{" "}
                    {new Date(entry.last).toLocaleDateString("ru-RU")}
                  </small>
                )}
              </div>
              <label>
                Интервал в днях{" "}
                <select
                  value={entry.days}
                  onChange={(e) => update({ days: Number(e.target.value) })}
                >
                  {Array.from({ length: 31 }, (_, i) => (
                    <option key={i}>{i + 1}</option>
                  ))}
                </select>
              </label>
              <button onClick={() => update({ last: Date.now() })}>
                Полил сегодня
              </button>
              <button
                className="light"
                onClick={() => {
                  const copy = { ...garden };
                  delete copy[p.id];
                  setGarden(copy);
                }}
              >
                Убрать
              </button>
            </section>
          );
        })}
      <h2>Как ухаживать</h2>
      {products.map((p) => (
        <details key={p.id}>
          <summary>{p.title}</summary>
          <p>{p.description}</p>Свет — {p.lightText}. Полив — {p.waterText}.{" "}
          <Link to={"/catalog/" + p.id}>Подробнее →</Link>
        </details>
      ))}
    </>
  );
}
export function History() {
  const { orders, setOrders, products, setCart } = useShop(),
    navigate = useNavigate();
  function repeat(items) {
    setCart((old) => {
      const next = old.slice();
      for (const item of items) {
        const i = next.findIndex(
          (x) => x.id === item.id && x.size === item.size,
        );
        if (i < 0) next.push(item);
        else next[i] = { ...item, qty: item.qty + next[i].qty };
      }
      return next;
    });
    navigate("/cart");
  }
  return (
    <>
      <h1>Мои заявки</h1>
      <p>
        Здесь хранятся состав и сумма последних заявок на этом устройстве.{" "}
        <Link to="/catalog">В каталог →</Link>
      </p>
      {orders.map((o) => (
        <section className="panel" key={o.time}>
          <h3>
            {new Date(o.time).toLocaleString("ru-RU")} · {money(o.total)}
          </h3>
          {o.items.map((x) => (
            <p key={x.id + x.size}>
              {products.find((p) => p.id === x.id)?.title || "Снят с продажи"} ·{" "}
              {x.size} × {x.qty}
            </p>
          ))}
          <button
            disabled={
              !o.items.every((x) =>
                products.some((p) => p.id === x.id && p.isAvailable),
              )
            }
            onClick={() => repeat(o.items)}
          >
            Добавить снова
          </button>{" "}
          <button
            className="light"
            onClick={() => setOrders(orders.filter((a) => a.time !== o.time))}
          >
            Удалить
          </button>
        </section>
      ))}
    </>
  );
}
