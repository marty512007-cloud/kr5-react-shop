import { ContactLink, SocialLinks } from "../components/ContactLinks";
import { Link } from "react-router-dom";
import { useState } from "react";
import { useShop, price } from "../shop";
import { ProductList } from "../components/Products";
import { Care } from "./Personal";
const base = import.meta.env.BASE_URL;
function anchor(e) {
  e.preventDefault();
  document.getElementById(e.currentTarget.hash.slice(1))?.scrollIntoView();
}
export function HomePage() {
  const { products, recent } = useShop();
  const popular = [...products]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);
  const seen = recent
    .map((id) => products.find((p) => p.id === id))
    .filter(Boolean);
  const [picked, choose] = useState(null),
    [error, warn] = useState("");
  function pick(e) {
    e.preventDefault();
    const { light, experience, pets, budget } = Object.fromEntries(
      new FormData(e.currentTarget),
    );
    warn(light ? "" : "Выберите освещение");
    choose(
      light
        ? products
            .filter(
              (p) =>
                p.isAvailable &&
                p.light.includes(light) &&
                (!pets || p.isPetSafe) &&
                (budget === "any" || price(p) <= Number(budget)) &&
                (experience === "any" ||
                  p.level === experience ||
                  (experience === "medium" && p.level === "easy")),
            )
            .sort((a, b) => b.rating - a.rating)
        : null,
    );
  }
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__inner container">
          <div className="hero__content">
            <p className="hero__lead">
              Комнатные растения с доставкой по Москве
            </p>
            <h1 className="hero__title" id="hero-title">
              Растения, которые приживутся на вашем подоконнике
            </h1>
            <p className="hero__text">
              Подбираем растение под освещение и ритм жизни, привозим в горшке с
              грунтом и 30 дней отвечаем на вопросы по уходу.
            </p>
            <div className="hero__actions">
              <Link
                className="button button--primary button--large"
                to="/catalog"
              >
                Перейти в каталог
              </Link>
              <a
                className="button button--secondary button--large"
                href="#pick"
                onClick={anchor}
              >
                Подобрать по условиям
              </a>
            </div>
            <ul className="hero__facts" aria-label="Коротко о магазине">
              <li className="hero__fact">
                <strong className="hero__fact-value">12</strong> видов в наличии
              </li>
              <li className="hero__fact">
                <strong className="hero__fact-value">2 часа</strong> на доставку
                по городу
              </li>
              <li className="hero__fact">
                <strong className="hero__fact-value">30 дней</strong> гарантии
                приживаемости
              </li>
            </ul>
          </div>
          <picture className="hero__picture">
            <source
              media="(min-width: 768px)"
              srcSet={
                base +
                "images/hero-500.webp 500w" +
                ", " +
                base +
                "images/hero-1000.webp 1000w"
              }
              sizes="(min-width: 1280px) 520px, 42vw"
              width="1000"
              height="1100"
            />
            <img
              className="hero__image"
              src={base + "images/hero-wide-900.webp"}
              srcSet={
                base +
                "images/hero-wide-450.webp 450w" +
                ", " +
                base +
                "images/hero-wide-900.webp 900w"
              }
              sizes="calc(100vw - 32px)"
              width="900"
              height="600"
              alt="Монстера, сансевиерия и эхеверия в горшках на белом подоконнике у арочного окна"
              fetchPriority="high"
            />
          </picture>
        </div>
      </section>

      <section
        className="section benefits"
        id="benefits"
        aria-labelledby="benefits-title"
      >
        <div className="container">
          <h2 className="section__title" id="benefits-title">
            Почему растения от нас приживаются
          </h2>
          <ul className="benefits__list">
            <li className="benefit-card">
              <h3 className="benefit-card__title">Адаптация перед продажей</h3>
              <p className="benefit-card__text">
                Растения из теплиц две недели привыкают к городской квартире в
                нашем шоуруме. К вам приезжает уже акклиматизированный куст.
              </p>
            </li>
            <li className="benefit-card">
              <h3 className="benefit-card__title">
                Доставка в тёплой упаковке
              </h3>
              <p className="benefit-card__text">
                Зимой везём в термокоробе, поэтому мороз не повредит листья даже
                при −20 °C.
              </p>
            </li>
            <li className="benefit-card">
              <h3 className="benefit-card__title">Памятка по уходу</h3>
              <p className="benefit-card__text">
                К каждому растению прикладываем карточку: сколько света нужно,
                как часто поливать и когда пересаживать.
              </p>
            </li>
            <li className="benefit-card">
              <h3 className="benefit-card__title">Гарантия 30 дней</h3>
              <p className="benefit-card__text">
                Если растение заболело в первый месяц, пришлите фото: подскажем,
                что делать, или заменим.
              </p>
            </li>
          </ul>
        </div>
      </section>

      <section
        className="section section--accent"
        id="popular"
        aria-labelledby="popular-title"
      >
        <div className="container">
          <div className="section__header">
            <h2 className="section__title" id="popular-title">
              Популярные растения
            </h2>
            <Link className="section__link" to="/catalog">
              Весь каталог
            </Link>
          </div>
          {<ProductList list={popular} />}
        </div>
      </section>

      <section
        className="section recent"
        id="recent"
        aria-labelledby="recent-title"
        hidden={!seen.length}
      >
        <div className="container">
          <h2 className="section__title" id="recent-title">
            Вы недавно смотрели
          </h2>
          {<ProductList list={seen} />}
        </div>
      </section>

      <section className="section pick" id="pick" aria-labelledby="pick-title">
        <div className="container">
          <h2 className="section__title" id="pick-title">
            Подберите растение под свою квартиру
          </h2>
          <p className="section__text">
            Начните с того, сколько света получает место, где будет стоять
            горшок.
          </p>
          <ul className="pick__list">
            <li className="pick-card pick-card--shade">
              <h3 className="pick-card__title">
                Окна на север или далеко от окна
              </h3>
              <p className="pick-card__text">
                Сансевиерия и замиокулькас растут даже в коридоре.
              </p>
              <Link
                className="pick-card__link"
                to="/catalog?category=Неприхотливые"
              >
                Неприхотливые растения
              </Link>
            </li>
            <li className="pick-card pick-card--sun">
              <h3 className="pick-card__title">Солнечный южный подоконник</h3>
              <p className="pick-card__text">
                Кактусы, алоэ и эхеверии любят прямое солнце.
              </p>
              <Link
                className="pick-card__link"
                to="/catalog?category=Суккуленты и кактусы"
              >
                Суккуленты и кактусы
              </Link>
            </li>
            <li className="pick-card pick-card--pets">
              <h3 className="pick-card__title">Дома есть кошка или собака</h3>
              <p className="pick-card__text">
                Калатея, хлорофитум и хамедорея не ядовиты для животных.
              </p>
              <Link className="pick-card__link" to="/care#pets">
                Безопасные растения
              </Link>
            </li>
          </ul>
          <form
            className="picker"
            id="picker"
            onSubmit={pick}
            onReset={() => {
              choose(null);
              warn("");
            }}
            aria-labelledby="picker-title"
            noValidate
          >
            <h3 className="picker__title" id="picker-title">
              Подбор за 30 секунд
            </h3>
            <fieldset className="picker__group">
              <legend className="picker__legend">
                Сколько света на месте для горшка?{" "}
                <span className="order-form__required" aria-hidden="true">
                  *
                </span>
              </legend>
              <div className="picker__options">
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-light-shade"
                  name="light"
                  value="shade"
                />
                <label className="picker__option" htmlFor="pk-light-shade">
                  Мало: окна на север или далеко от окна
                </label>
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-light-diffused"
                  name="light"
                  value="diffused"
                />
                <label className="picker__option" htmlFor="pk-light-diffused">
                  Средне: светло, но без прямого солнца
                </label>
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-light-sun"
                  name="light"
                  value="sun"
                />
                <label className="picker__option" htmlFor="pk-light-sun">
                  Много: солнечный южный подоконник
                </label>
              </div>
              <p className="order-form__error" id="picker-error" role="alert">
                {error}
              </p>
            </fieldset>
            <fieldset className="picker__group">
              <legend className="picker__legend">
                Опыт ухода за растениями
              </legend>
              <div className="picker__options">
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-exp-easy"
                  name="experience"
                  value="easy"
                  defaultChecked
                />
                <label className="picker__option" htmlFor="pk-exp-easy">
                  Я новичок
                </label>
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-exp-medium"
                  name="experience"
                  value="medium"
                />
                <label className="picker__option" htmlFor="pk-exp-medium">
                  Есть опыт
                </label>
                <input
                  className="picker__input"
                  type="radio"
                  id="pk-exp-any"
                  name="experience"
                  value="any"
                />
                <label className="picker__option" htmlFor="pk-exp-any">
                  Справлюсь с капризными
                </label>
              </div>
            </fieldset>
            <div className="picker__row">
              <div className="order-form__field order-form__field--checkbox">
                <input
                  className="order-form__checkbox"
                  type="checkbox"
                  id="pk-pets"
                  name="pets"
                  value="yes"
                />
                <label
                  className="order-form__label order-form__label--inline"
                  htmlFor="pk-pets"
                >
                  Дома есть кошка или собака
                </label>
              </div>
              <div className="picker__budget">
                <label className="order-form__label" htmlFor="pk-budget">
                  Бюджет
                </label>
                <select
                  className="order-form__input order-form__select"
                  id="pk-budget"
                  name="budget"
                >
                  <option value="any">Не важен</option>
                  <option value="1000">До 1 000 ₽</option>
                  <option value="2000">До 2 000 ₽</option>
                  <option value="3500">До 3 500 ₽</option>
                </select>
              </div>
            </div>
            <div className="picker__actions">
              <button className="button button--primary" type="submit">
                Подобрать растение
              </button>
              <button className="button button--secondary" type="reset">
                Сбросить
              </button>
            </div>
          </form>
          {picked && (
            <div className="picker__result">
              <p role="status">
                {picked.length
                  ? "Подходит растений: " + picked.length
                  : "Нет точных совпадений. Попробуйте изменить условия."}
              </p>
              {!!picked.length && <ProductList list={picked} />}
            </div>
          )}
        </div>
      </section>

      <div className="container page-columns">
        <section className="section steps" id="how" aria-labelledby="how-title">
          <h2 className="section__title" id="how-title">
            Как заказать
          </h2>
          <ol className="steps__list">
            <li className="steps__item">
              <h3 className="steps__title">Выберите растение</h3>
              <p className="steps__text">
                В каталоге указаны освещение, полив и сложность ухода.
              </p>
            </li>
            <li className="steps__item">
              <h3 className="steps__title">Оформите в корзине</h3>
              <p className="steps__text">
                Добавьте растения в корзину, выберите размер горшка и укажите
                адрес прямо в корзине.
              </p>
            </li>
            <li className="steps__item">
              <h3 className="steps__title">Подтвердите по телефону</h3>
              <p className="steps__text">
                Менеджер перезвонит и пришлёт фото именно вашего растения.
              </p>
            </li>
            <li className="steps__item">
              <h3 className="steps__title">Получите растение</h3>
              <p className="steps__text">
                Оплата при получении картой или наличными.
              </p>
            </li>
          </ol>
        </section>

        <aside className="tip" aria-labelledby="tip-title">
          <h2 className="tip__title" id="tip-title">
            Совет на ноябрь
          </h2>
          <p className="tip__text">
            Световой день короткий, растения растут медленнее. Сократите полив
            примерно вдвое и не подкармливайте до марта.
          </p>
          <p className="tip__text">
            Отодвиньте горшки от горячих батарей хотя бы на 30 см или положите
            на подоконник пробковую подставку.
          </p>
          <Link className="tip__link" to="/care#seasons">
            Сезонный уход
          </Link>
        </aside>
      </div>

      <section
        className="section section--accent reviews"
        id="reviews"
        aria-labelledby="reviews-title"
      >
        <div className="container">
          <h2 className="section__title" id="reviews-title">
            Отзывы покупателей
          </h2>
          <div className="reviews__list">
            <figure className="review">
              <blockquote className="review__quote">
                <p>
                  Монстеру привезли в мороз, ни один лист не пострадал. Через
                  месяц выпустила новый резной лист.
                </p>
              </blockquote>
              <figcaption className="review__author">
                Анна, Пресненский район
              </figcaption>
            </figure>
            <figure className="review">
              <blockquote className="review__quote">
                <p>
                  Честно сказал, что окна на север и дома кот. Посоветовали
                  хлорофитум и хамедорею, оба растут отлично.
                </p>
              </blockquote>
              <figcaption className="review__author">
                Дмитрий, район Хамовники
              </figcaption>
            </figure>
            <figure className="review">
              <blockquote className="review__quote">
                <p>
                  У калатеи начали сохнуть кончики. Написала в чат, за пять
                  минут объяснили, что нужен увлажнитель.
                </p>
              </blockquote>
              <figcaption className="review__author">
                Мария, район Сокольники
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
export function Contacts() {
  const [message, setMessage] = useState("");
  function feedback(e) {
    e.preventDefault();
    const f = e.currentTarget,
      values = new FormData(f);
    if (
      values.get("name").trim().length < 2 ||
      values.get("message").trim().length < 10
    ) {
      setMessage("Проверьте имя и введите сообщение от 10 символов.");
      return;
    }
    setMessage(
      "Сообщение подготовлено. Для связи с шоурумом позвоните или напишите нам на почту.",
    );
    f.reset();
  }
  return (
    <>
      <nav className="breadcrumbs container" aria-label="Хлебные крошки">
        <ol className="breadcrumbs__list">
          <li className="breadcrumbs__item">
            <Link className="breadcrumbs__link" to="/">
              Главная
            </Link>
          </li>
          <li className="breadcrumbs__item">
            <span className="breadcrumbs__current" aria-current="page">
              Контакты
            </span>
          </li>
        </ol>
      </nav>
      <section>
        <div className="container">
          <header className="page-header">
            <h1 className="page-header__title">Контакты</h1>
            <p className="page-header__text">
              Приходите в шоурум выбрать растение вживую или задайте вопрос
              через форму.
            </p>
          </header>
          <div className="contacts">
            <section
              className="contacts__info"
              aria-labelledby="showroom-title"
            >
              <h2 className="contacts__title" id="showroom-title">
                Шоурум у метро «Баррикадная»
              </h2>
              <address className="contacts__address"></address>
              <dl className="contacts__list">
                <div className="contacts__row">
                  <dt>Адрес</dt>
                  <dd>Москва, ул. Большая Грузинская, 12</dd>
                </div>
                <div className="contacts__row">
                  <dt>Метро</dt>
                  <dd>
                    «Баррикадная», 5 минут пешком, напротив Московского зоопарка
                  </dd>
                </div>
                <div className="contacts__row">
                  <dt>E-mail</dt>
                  <dd>
                    <ContactLink type="email" />
                  </dd>
                </div>
                <div className="contacts__row">
                  <dt>Телефон</dt>
                  <dd>
                    <ContactLink type="phone" />
                  </dd>
                </div>
                <div className="contacts__row">
                  <dt>Соцсети</dt>
                  <dd>
                    <SocialLinks />
                  </dd>
                </div>
                <div className="contacts__row">
                  <dt>Часы работы</dt>
                  <dd>Ежедневно, 10:00–21:00</dd>
                </div>
              </dl>

              <div className="contacts__note">
                <h3 className="contacts__subtitle">Растение заболело?</h3>
                <p>
                  Пришлите фото листьев и горшка на почту или в форму.
                  Специалист ответит в течение рабочего дня.
                </p>
                <Link className="button button--secondary" to="/care#faq">
                  Частые проблемы
                </Link>
              </div>
            </section>
            <section
              className="contacts__form-wrap"
              aria-labelledby="feedback-title"
            >
              <h2 className="contacts__title" id="feedback-title">
                Обратная связь
              </h2>
              <form
                className="order-form"
                id="feedback-form"
                onSubmit={feedback}
              >
                <div className="order-form__field">
                  <label className="order-form__label" htmlFor="fb-name">
                    Имя{" "}
                    <span className="order-form__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    className="order-form__input"
                    id="fb-name"
                    name="name"
                    type="text"
                    minLength="2"
                    autoComplete="name"
                    required
                    aria-describedby="fb-name-error"
                  />
                  <p className="order-form__error" id="fb-name-error" />
                </div>
                <div className="order-form__field">
                  <label className="order-form__label" htmlFor="fb-email">
                    E-mail{" "}
                    <span className="order-form__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    className="order-form__input"
                    id="fb-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="example@mail.ru"
                    required
                    aria-describedby="fb-email-error"
                  />
                  <p className="order-form__error" id="fb-email-error" />
                </div>
                <div className="order-form__field">
                  <label className="order-form__label" htmlFor="fb-topic">
                    Тема{" "}
                    <span className="order-form__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <select
                    className="order-form__input order-form__select"
                    id="fb-topic"
                    name="topic"
                    required
                    aria-describedby="fb-topic-error"
                  >
                    <option value="">Выберите тему</option>
                    <option value="choose">Помощь с выбором растения</option>
                    <option value="care">Вопрос по уходу</option>
                    <option value="order">Вопрос по заказу</option>
                    <option value="other">Другое</option>
                  </select>
                  <p className="order-form__error" id="fb-topic-error" />
                </div>
                <div className="order-form__field">
                  <label className="order-form__label" htmlFor="fb-message">
                    Сообщение{" "}
                    <span className="order-form__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <textarea
                    className="order-form__input order-form__textarea"
                    id="fb-message"
                    name="message"
                    rows="5"
                    minLength="10"
                    maxLength="1000"
                    required
                    aria-describedby="fb-message-error"
                  />
                  <p className="order-form__error" id="fb-message-error" />
                </div>
                <div className="order-form__field order-form__field--checkbox">
                  <input
                    className="order-form__checkbox"
                    id="fb-agreement"
                    name="agreement"
                    type="checkbox"
                    required
                    aria-describedby="fb-agreement-error"
                  />
                  <label
                    className="order-form__label order-form__label--inline"
                    htmlFor="fb-agreement"
                  >
                    Согласен на обработку персональных данных{" "}
                    <span className="order-form__required" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <p className="order-form__error" id="fb-agreement-error" />
                </div>
                <div className="order-form__actions">
                  <button className="button button--primary" type="submit">
                    Отправить сообщение
                  </button>
                </div>
                <p role="status">{message}</p>
              </form>
            </section>
          </div>

          <section className="map" aria-labelledby="map-title">
            <h2 className="map__title" id="map-title">
              Как нас найти
            </h2>
            <div className="map__frame">
              <iframe
                className="map__iframe"
                src="https://yandex.ru/map-widget/v1/?ll=37.579000%2C55.765300&amp;z=16&amp;pt=37.579000%2C55.765300%2Cpm2grm&amp;lang=ru_RU"
                title="Яндекс Карта: шоурум «Подоконник», Москва, ул. Большая Грузинская, 12"
                loading="lazy"
                allowFullScreen
              />
            </div>
            <p className="map__note">
              Вход со стороны улицы, рядом вывеска «Подоконник».{" "}
              <a
                className="map__link"
                href="https://yandex.ru/maps/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C%20%D1%83%D0%BB.%20%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%B0%D1%8F%20%D0%93%D1%80%D1%83%D0%B7%D0%B8%D0%BD%D1%81%D0%BA%D0%B0%D1%8F%2C%2012"
                target="_blank"
                rel="noopener"
              >
                Построить маршрут в Яндекс Картах
                <span className="visually-hidden">
                  {" "}
                  (откроется в новой вкладке)
                </span>
              </a>
            </p>
          </section>
        </div>
      </section>
    </>
  );
}
export function CarePage() {
  const { products } = useShop();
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
              Уход за растениями
            </span>
          </li>
        </ol>
      </nav>
      <section>
        <div className="container">
          <header className="page-header">
            <h1 className="page-header__title">Уход за растениями</h1>
            <p className="page-header__text">
              Короткая шпаргалка по всем растениям из каталога и ответы на
              вопросы, которые нам задают чаще всего.
            </p>
          </header>
          <nav className="category-nav" aria-label="Разделы страницы">
            <ul className="category-nav__list">
              <li className="category-nav__item">
                <a
                  className="category-nav__link"
                  href="#table"
                  onClick={anchor}
                >
                  Таблица ухода
                </a>
              </li>
              <li className="category-nav__item">
                <a
                  className="category-nav__link"
                  href="#seasons"
                  onClick={anchor}
                >
                  По сезонам
                </a>
              </li>
              <li className="category-nav__item">
                <a className="category-nav__link" href="#pets" onClick={anchor}>
                  Растения и животные
                </a>
              </li>
              <li className="category-nav__item">
                <a className="category-nav__link" href="#faq" onClick={anchor}>
                  Вопросы и ответы
                </a>
              </li>
            </ul>
          </nav>

          <div className="extra">
            <Care />
          </div>
          <section
            className="section section--flush"
            id="table"
            aria-labelledby="table-title"
          >
            <h2 className="section__title" id="table-title">
              Таблица ухода
            </h2>
            <p className="section__text">
              На телефоне каждая строка таблицы показывается отдельной
              карточкой.
            </p>
            <div
              className="table-scroll"
              role="region"
              aria-labelledby="care-caption"
              tabIndex="0"
            >
              <table className="table table--care table--stack">
                <caption className="table__caption" id="care-caption">
                  Условия содержания растений из каталога
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Растение</th>
                    <th scope="col">Освещение</th>
                    <th scope="col">Полив</th>
                    <th scope="col">Влажность</th>
                    <th scope="col">Температура</th>
                    <th scope="col">Сложность</th>
                    <th scope="col">Животные</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/1">Монстера деликатесная</Link>
                    </th>
                    <td data-label="Освещение">Яркий рассеянный</td>
                    <td data-label="Полив">Раз в 7 дней</td>
                    <td data-label="Влажность">50–60 %</td>
                    <td data-label="Температура">18–27 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--medium">Средний</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/2">Фикус лировидный</Link>
                    </th>
                    <td data-label="Освещение">Яркий рассеянный</td>
                    <td data-label="Полив">Раз в 7–10 дней</td>
                    <td data-label="Влажность">50–60 %</td>
                    <td data-label="Температура">18–25 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--hard">Сложный</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/4">Сансевиерия</Link>
                    </th>
                    <td data-label="Освещение">Любой, даже тень</td>
                    <td data-label="Полив">Раз в 2–3 недели</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">15–30 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/5">Замиокулькас</Link>
                    </th>
                    <td data-label="Освещение">Полутень</td>
                    <td data-label="Полив">Раз в 2 недели</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">16–28 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/6">Калатея орбифолия</Link>
                    </th>
                    <td data-label="Освещение">Полутень</td>
                    <td data-label="Полив">Грунт всегда слегка влажный</td>
                    <td data-label="Влажность">60–70 %</td>
                    <td data-label="Температура">20–26 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--hard">Сложный</span>
                    </td>
                    <td data-label="Животные">Безопасно</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/7">Спатифиллум</Link>
                    </th>
                    <td data-label="Освещение">Полутень</td>
                    <td data-label="Полив">2 раза в неделю</td>
                    <td data-label="Влажность">50–60 %</td>
                    <td data-label="Температура">18–25 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/8">Эпипремнум золотистый</Link>
                    </th>
                    <td data-label="Освещение">Рассеянный</td>
                    <td data-label="Полив">Раз в 7 дней</td>
                    <td data-label="Влажность">40–60 %</td>
                    <td data-label="Температура">17–28 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/9">Хлорофитум хохлатый</Link>
                    </th>
                    <td data-label="Освещение">Любой</td>
                    <td data-label="Полив">Раз в 5–7 дней</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">15–25 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Безопасно</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/10">Цереус перуанский</Link>
                    </th>
                    <td data-label="Освещение">Яркий прямой</td>
                    <td data-label="Полив">Раз в 3–4 недели</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">10–30 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/11">Эхеверия изящная</Link>
                    </th>
                    <td data-label="Освещение">Яркий прямой</td>
                    <td data-label="Полив">Раз в 2–3 недели</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">12–28 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Безопасно</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/3">Хамедорея изящная</Link>
                    </th>
                    <td data-label="Освещение">Полутень</td>
                    <td data-label="Полив">Раз в 5–7 дней</td>
                    <td data-label="Влажность">50–60 %</td>
                    <td data-label="Температура">18–25 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--medium">Средний</span>
                    </td>
                    <td data-label="Животные">Безопасно</td>
                  </tr>
                  <tr>
                    <th scope="row" data-label="Растение">
                      <Link to="/catalog/12">Алоэ вера</Link>
                    </th>
                    <td data-label="Освещение">Яркий</td>
                    <td data-label="Полив">Раз в 2–3 недели</td>
                    <td data-label="Влажность">Не важна</td>
                    <td data-label="Температура">15–28 °C</td>
                    <td data-label="Сложность">
                      <span className="level level--easy">Лёгкий</span>
                    </td>
                    <td data-label="Животные">Ядовито</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section
            className="section section--flush"
            id="seasons"
            aria-labelledby="seasons-title"
          >
            <h2 className="section__title" id="seasons-title">
              Уход по сезонам
            </h2>
            <ul className="seasons">
              <li className="season season--winter">
                <h3 className="season__title">Зима</h3>
                <p className="season__text">
                  Поливайте вдвое реже, не подкармливайте, отодвиньте горшки от
                  батарей. Увлажнитель особенно нужен калатее и пальмам.
                </p>
              </li>
              <li className="season season--spring">
                <h3 className="season__title">Весна</h3>
                <p className="season__text">
                  Лучшее время для пересадки. С марта начинайте подкормки раз в
                  две недели.
                </p>
              </li>
              <li className="season season--summer">
                <h3 className="season__title">Лето</h3>
                <p className="season__text">
                  Притеняйте от полуденного солнца всё, кроме кактусов.
                  Суккуленты можно вынести на балкон.
                </p>
              </li>
              <li className="season season--autumn">
                <h3 className="season__title">Осень</h3>
                <p className="season__text">
                  Постепенно сокращайте полив и проверьте листья на вредителей
                  перед отопительным сезоном.
                </p>
              </li>
            </ul>
          </section>

          <section
            className="section section--flush"
            id="pets"
            aria-labelledby="pets-title"
          >
            <h2 className="section__title" id="pets-title">
              Растения и домашние животные
            </h2>
            <p className="section__text">
              Эти растения из каталога не ядовиты для кошек и собак. Остальные
              лучше ставить туда, куда питомец не дотянется.
            </p>
            <ProductList
              variant="catalog"
              list={products.filter((p) => p.isPetSafe)}
            />
          </section>

          <section
            className="section section--flush faq"
            id="faq"
            aria-labelledby="faq-title"
          >
            <h2 className="section__title" id="faq-title">
              Вопросы и ответы
            </h2>
            <div className="faq__list">
              <details className="faq__item">
                <summary className="faq__question">
                  Почему желтеют нижние листья?
                </summary>
                <div className="faq__answer">
                  <p>
                    Чаще всего из-за перелива. Проверьте грунт пальцем на
                    глубину 3 см: если он влажный, пропустите полив и убедитесь,
                    что в горшке есть дренажное отверстие.
                  </p>
                </div>
              </details>
              <details className="faq__item">
                <summary className="faq__question">
                  Как понять, что растению мало света?
                </summary>
                <div className="faq__answer">
                  <p>
                    Стебли вытягиваются к окну, новые листья мельче старых, у
                    пёстрых сортов пропадает рисунок. Переставьте горшок ближе к
                    окну или добавьте фитолампу.
                  </p>
                </div>
              </details>
              <details className="faq__item">
                <summary className="faq__question">
                  Нужно ли пересаживать растение после покупки?
                </summary>
                <div className="faq__answer">
                  <p>
                    Нет. Дайте растению две-три недели привыкнуть к новому
                    месту. Пересаживайте весной, если корни видны из дренажных
                    отверстий.
                  </p>
                </div>
              </details>
              <details className="faq__item">
                <summary className="faq__question">Чем поливать?</summary>
                <div className="faq__answer">
                  <p>
                    Отстоянной водой комнатной температуры. Калатея
                    чувствительна к хлору, поэтому для неё лучше фильтрованная
                    вода.
                  </p>
                </div>
              </details>
              <details className="faq__item">
                <summary className="faq__question">
                  Что делать с растениями во время отпуска?
                </summary>
                <div className="faq__answer">
                  <p>
                    Отодвиньте горшки от окна и хорошо полейте перед отъездом.
                    Замиокулькас, сансевиерия и суккуленты спокойно переживут
                    без полива две-три недели.
                  </p>
                </div>
              </details>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
export function NotFoundPage() {
  return (
    <>
      {" "}
      <section>
        <section className="not-found container" aria-labelledby="nf-title">
          <h1 className="not-found__title" id="nf-title">
            404 · Страница не найдена
          </h1>
          <p className="not-found__text">
            Возможно, ссылка устарела или в адресе опечатка. Растения никуда не
            делись: они в каталоге.
          </p>
          <div className="hero__actions">
            <Link className="button button--primary" to="/catalog">
              Открыть каталог
            </Link>
            <Link className="button button--secondary" to="/">
              На главную
            </Link>
          </div>
        </section>
      </section>
    </>
  );
}
