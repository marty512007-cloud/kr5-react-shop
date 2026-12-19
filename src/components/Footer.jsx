import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner container">
        <section
          className="site-footer__col site-footer__col--about"
          aria-labelledby="footer-about"
        >
          <h2 className="site-footer__title" id="footer-about">
            Подоконник
          </h2>
          <p className="site-footer__text">
            Комнатные растения с доставкой по Москве. Привозим в горшке,
            объясняем уход и помогаем, если растению стало плохо.
          </p>
        </section>
        <nav className="site-footer__col" aria-labelledby="footer-nav">
          <h2 className="site-footer__title" id="footer-nav">
            Разделы
          </h2>
          <ul className="site-footer__list">
            <li>
              <Link className="site-footer__link" to="/">
                Главная
              </Link>
            </li>
            <li>
              <Link className="site-footer__link" to="/catalog">
                Каталог
              </Link>
            </li>
            <li>
              <Link className="site-footer__link" to="/care">
                Уход
              </Link>
            </li>
            <li>
              <Link className="site-footer__link" to="/contacts">
                Контакты
              </Link>
            </li>
          </ul>
        </nav>
        <section className="site-footer__col" aria-labelledby="footer-contacts">
          <h2 className="site-footer__title" id="footer-contacts">
            Связаться
          </h2>
          <address className="site-footer__address">
            Москва, ул. Большая Грузинская, 12
            <br />
            <a className="site-footer__link" href="tel:+74955550123">
              +7 (495) 555-01-23
            </a>
            <br />
            <a
              className="site-footer__link"
              href="mailto:hello@podokonnik.example"
            >
              hello@podokonnik.example
            </a>
          </address>
        </section>
        <section className="site-footer__col" aria-labelledby="footer-hours">
          <h2 className="site-footer__title" id="footer-hours">
            Шоурум
          </h2>
          <p className="site-footer__text">
            Ежедневно с 10:00 до 21:00. Доставка с 9:00 до 22:00.
          </p>
        </section>
      </div>
      <div className="site-footer__bottom container">
        <p>© 2026 Подоконник. Комнатные растения с доставкой по Москве.</p>
        <p>Цены на сайте указаны в рублях и включают горшок с грунтом.</p>
      </div>
    </footer>
  );
}
