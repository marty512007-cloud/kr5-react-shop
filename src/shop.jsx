import { createContext, useContext, useState, useEffect } from "react";
export const Shop = createContext(null);
export const useShop = () => useContext(Shop);
export function useSaved(key, initial) {
  const name = "kr5:" + key;
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(name)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      if (value === null) localStorage.removeItem(name);
      else localStorage.setItem(name, JSON.stringify(value));
    } catch {
      /* Хранилище отключено */
    }
  }, [name, value]);
  return [value, set];
}
export function useLoad(load) {
  const [attempt, retry] = useState(0);
  const [state, set] = useState({ loading: true });
  useEffect(() => {
    let active = true;
    set({ loading: true });
    load()
      .then((data) => {
        if (active) set({ data });
      })
      .catch(() => {
        if (active) set({ error: true });
      });
    return () => {
      active = false;
    };
  }, [load, attempt]);
  return { ...state, retry: () => retry((n) => n + 1) };
}
export function Loading({ state }) {
  return state.error ? (
    <section role="alert">
      <h2>Не удалось загрузить растения</h2>
      <button onClick={state.retry}>Повторить загрузку</button>
    </section>
  ) : (
    <div role="status">
      Загружаем растения…
      <div className="skeleton" />
    </div>
  );
}
export const money = (n) => n.toLocaleString("ru-RU") + " ₽";
export const img = (p, size = 400) =>
  import.meta.env.BASE_URL + "images/" + p.image + "-" + size + ".webp";
export const price = (p, size = "S") =>
  Math.round(
    (p.price *
      { S: 1, M: 1.45, L: 2.2 }[size] *
      (1 - p.discountPercent / 100)) /
      10,
  ) * 10;
export const levels = { easy: "Простой", medium: "Умеренный", hard: "Сложный" };
export const toggle = (list, id) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
