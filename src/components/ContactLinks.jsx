import { Mail, Phone } from "lucide-react";
import "./ContactLinks.css";

const contacts = {
  email: {
    href: "mailto:hello@podokonnik.example",
    label: "hello@podokonnik.example",
    Icon: Mail,
  },
  phone: { href: "tel:+74955550123", label: "+7 (495) 555-01-23", Icon: Phone },
};

export function ContactLink({ type }) {
  const { href, label, Icon } = contacts[type];
  return (
    <a className="contact-link" href={href}>
      <Icon aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function SocialLinks() {
  return (
    <div className="social-links">
      <a
        href="https://t.me/"
        className="contact-link"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M21.8 3.2c-.35-.24-.86-.2-1.6.1L2 10.5c-1.34.55-1.28 1.24-.24 1.57l4.8 1.5 11-6.93c.52-.31.82-.14.4.24l-8.8 8-.34 4.84c.52 0 .76-.24 1.06-.53l2.4-2.32 5 3.7c.94.53 1.6.25 1.86-.87l3-14.68c.19-.93.04-1.56-.34-1.82Z" />
        </svg>
        Telegram
      </a>
      <a
        href="https://vk.com/"
        className="contact-link"
        target="_blank"
        rel="noopener noreferrer"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
          <path d="M.8 5.5h3.8c.3 4.6 2.2 7.7 5.2 8.6V5.5h3.6v4.9c2.6-.3 4.8-2.7 5.6-4.9h3.7c-.6 2.8-3.1 5.5-5.2 6.6 2.1.9 5 3.4 5.9 6.5h-4.1c-1-2.4-3.1-4.4-5.9-4.7v4.7h-.5C5.4 18.6 1.2 13.8.8 5.5Z" />
        </svg>
        ВКонтакте
      </a>
    </div>
  );
}
