import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  var page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (["warning", "error"].includes(m.type())) errors.push(m.text());
  });
  const base = process.env.SITE || "http://127.0.0.1:5173/";
  const go = async (path) => {
    await page.goto(base + path, { waitUntil: "domcontentloaded" });
    await page.locator("main h1,main h2").first().waitFor();
  };
  const click = (label) =>
    page.getByText(label, { exact: true }).first().click();
  const check = async (text) => page.getByText(text).first().waitFor();
  const title = (t) => page.getByTitle(t, { exact: true }).first().click();
  const fill = (k, v) => page.locator("[name=" + k + "]").fill(v);
  await go("");
  await page.screenshot({ path: "dist-test/desktop.png" });
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 860 });
    for (const path of [
      "",
      "catalog",
      "catalog/1",
      "catalog/999",
      "cart",
      "order",
      "unknown-page",
      "care",
      "contacts",
      "history",
      "compare",
      "favorites",
      "sets",
    ]) {
      await go(path);
      if (path === "contacts") {
        await page.locator("iframe.map__iframe").waitFor();
        assert(
          (
            await page.locator("iframe.map__iframe").getAttribute("src")
          ).startsWith("https://yandex.ru/map-widget/"),
        );
        assert.equal(await page.locator(".site-footer__col").count(), 4);
      }
      if (path === "catalog/999") await check("Товар не найден");
      if (path === "unknown-page") await check("404");
      if (path === "catalog/1") await page.locator("main h1").waitFor();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        width + " " + path,
      );
      if (!path && width === 390)
        await page.screenshot({ path: "dist-test/mobile.png" });
    }
    console.log("routes", width);
  }
  await go("catalog");
  await click("2");
  await page.locator("article").nth(4).waitFor({ state: "detached" });
  assert.equal(await page.locator("article").count(), 4);
  await page.getByPlaceholder("Например, монстера").fill("неттакого");
  await check("Ничего не найдено");
  await click("Сбросить");
  await page.locator("article").nth(7).waitFor();
  await page.locator("#category").selectOption("Крупные растения");
  await page.locator("#sort").selectOption("cheap");
  await page.waitForURL("**/*sort=cheap*");
  await click("Сохранить подборку");
  await click("Сбросить");
  await page.locator("article").nth(7).waitFor();
  await click("Мои подборки (1)");
  await clickLink();
  async function clickLink() {
    await page.getByText("Подборка 1").click();
  }
  await page.waitForURL("**/*sort=cheap*");
  assert(page.url().includes("sort=cheap"));
  await title("Сравнить");
  await page.getByTitle("Сравнить", { exact: true }).nth(1).click();
  await title("Сравнение");
  await page.locator("th").filter({ hasText: "Рейтинг" }).waitFor();
  await title("Набор по бюджету");
  await page.getByLabel("Бюджет, ₽").fill("100");
  await check("Минимальная стоимость");
  await page.getByLabel("Бюджет, ₽").fill("5000");
  await click("Весь набор в корзину");
  await page.locator(".line").nth(2).waitFor();
  assert.equal(await page.locator(".line").count(), 3);
  await go("catalog/1");
  await check("Похожие растения");
  await click("+ Добавить в мои растения");
  await click("Полил сегодня");
  await check("Последний полив");
  await go("catalog");
  await title("Быстрый просмотр");
  await page.locator("dialog button").filter({ hasText: "В корзину" }).click();
  await title("Корзина");
  await click("+");
  await page.getByPlaceholder("ПОДОКОННИК10").fill("подоконник10");
  await click("Оформить заявку");
  await click("Подготовить заявку");
  await check("Укажите имя");
  await fill("email", "invalid");
  await fill("phone", "123");
  await click("Подготовить заявку");
  await check("Введите корректный");
  await check("Введите номер");
  await fill("name", "Артур");
  await page.reload();
  await page.locator("form > fieldset").first().waitFor();
  assert.equal(await page.locator("[name=name]").inputValue(), "Артур");
  await fill("email", "test@example.org");
  await fill("phone", "+7 999 123-45-67");
  await fill("address", "Тестовая 1");
  await fill("comment", "Днём");
  await page.getByLabel("Согласен на обработку данных").check();
  await click("Подготовить заявку");
  await check("Заявка подготовлена");
  await go("history");
  await click("Добавить снова");
  await page.locator("main h2").filter({ hasText: "Итого" }).waitFor();
  await go("order");
  assert.equal(await page.locator("[name=name]").inputValue(), "");
  assert.deepEqual(errors, []);
  await page.route(
    "**/products.json",
    (route) => route.fulfill({ status: 200, body: "invalid" }),
    { times: 1 },
  );
  await page.reload();
  await click("Повторить загрузку");
  await page.locator("form > fieldset").first().waitFor();
  console.log("OK");
} catch (e) {
  console.log(
    page.url(),
    (await page.locator("body").innerText()).slice(0, 350),
  );
  throw e;
} finally {
  await browser.close();
}
