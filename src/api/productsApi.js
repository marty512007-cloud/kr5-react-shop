const api = import.meta.env.VITE_API_URL;
async function read(path) {
  const response = await fetch(
    api ? api + path : import.meta.env.BASE_URL + "products.json",
  );
  if (!response.ok) throw Error("Ошибка загрузки каталога");
  return response.json();
}
export async function getProducts() {
  const list = await read("/products");
  if (
    !Array.isArray(list) ||
    list.some(
      (p) => !p?.title || !Number.isFinite(p.price) || !Array.isArray(p.light),
    )
  )
    throw Error("Неверные данные");
  return list;
}
export async function getProductById(id) {
  if (api) return read("/products/" + encodeURIComponent(id));
  return (await getProducts()).find((p) => String(p.id) === id);
}
export async function submitOrder(data) {
  if (!api) return new Promise((resolve) => setTimeout(resolve, 550));
  const res = await fetch(api + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw Error("Не удалось отправить заявку");
}
