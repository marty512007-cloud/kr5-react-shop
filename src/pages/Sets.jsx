import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useShop, img, money, price } from "../shop";

// Каждый вид попадает в один набор только один раз.
function combinations(pool, count) {
  const sets = [];
  function visit(start, items, sum) {
    if (items.length === count) {
      sets.push({ items, sum });
      return;
    }
    for (let i = start; i <= pool.length - (count - items.length); i++) {
      const p = pool[i];
      visit(i + 1, [...items, p], sum + price(p));
    }
  }
  visit(0, [], 0);
  return sets.sort((a, b) => b.sum - a.sum);
}
export default function Sets() {
  const { products, add, tell } = useShop();
  const [budget, setBudget] = useState("5000"),
    [count, setCount] = useState(3),
    [light, setLight] = useState(""),
    [safe, setSafe] = useState(false);
  const navigate = useNavigate();
  const pool = products.filter(
    (p) =>
      p.isAvailable &&
      (!safe || p.isPetSafe) &&
      (!light || p.light.includes(light)),
  );
  const sets = combinations(pool, count);
  const found = sets.filter((s) => s.sum <= Number(budget)).slice(0, 3);
  function buy(items) {
    items.forEach((p) => add(p));
    tell("Набор добавлен в корзину");
    navigate("/cart");
  }
  return (
    <>
      <Link to="/catalog">← Каталог</Link>
      <h1 className="page-header__title">Набор по бюджету</h1>
      <p>
        Выберите, сколько растений хотите купить. Покажем до трёх наборов,
        которые ближе всего к вашей сумме. В расчёт входят растения в горшках S
        со скидками, без доставки и промокодов.
      </p>
      <div className="panel row">
        <label>
          Бюджет, ₽
          <input
            type="number"
            min="1"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
          />
        </label>
        <label>
          Количество растений
          <select
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          >
            {[2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Освещение
          <select value={light} onChange={(e) => setLight(e.target.value)}>
            <option value="">Любое</option>
            <option value="shade">Полутень</option>
            <option value="diffused">Рассеянный свет</option>
            <option value="sun">Прямое солнце</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={safe}
            onChange={(e) => setSafe(e.target.checked)}
          />{" "}
          Безопасны для питомцев
        </label>
      </div>
      <p role="status">
        {Number(budget) <= 0
          ? "Укажите бюджет больше нуля."
          : !sets.length
            ? "Недостаточно растений. Измените условия или уменьшите количество."
            : !found.length
              ? "Минимальная стоимость набора — " + money(sets.at(-1).sum) + "."
              : "Подходящих наборов — " +
                sets.filter((s) => s.sum <= Number(budget)).length}
      </p>
      {found.map(({ items, sum }, i) => (
        <article className="bundle" key={items.map((p) => p.id).join("-")}>
          <h2>
            Набор {i + 1} · {money(sum)}
          </h2>
          <div className="bundle-items">
            {items.map((p) => (
              <Link key={p.id} to={"/catalog/" + p.id}>
                <img width="80" src={img(p)} alt="" />
                <span>
                  {p.title}
                  <br />
                  {money(price(p))}
                </span>
              </Link>
            ))}
          </div>
          <div className="row">
            <button onClick={() => buy(items)}>Весь набор в корзину</button>
            Остаток бюджета — {money(Number(budget) - sum)}
          </div>
        </article>
      ))}
    </>
  );
}
