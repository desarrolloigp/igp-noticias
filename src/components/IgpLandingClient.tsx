"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TelegramChannelBanner } from "@/components/TelegramChannelBanner";

const WHATSAPP_BASE = "https://wa.me/59161794084";
const WHATSAPP_DEFAULT =
  `${WHATSAPP_BASE}?text=Me%20gustar%C3%ADa%20recibir%20m%C3%A1s%20informaci%C3%B3n%20sobre%20sus%20soluciones%20de%20inversi%C3%B3n.%20%C2%BFPodr%C3%ADan%20contactarme%3F`;

interface QuoteView {
  symbol: string;
  price: number;
  changePercent: number;
}

const defaultQuotes: QuoteView[] = [
  { symbol: "SPY", price: 738.58, changePercent: -0.22 },
  { symbol: "QQQ", price: 678.67, changePercent: -0.32 },
  { symbol: "GLD", price: 329.02, changePercent: -1.03 },
  { symbol: "NVDA", price: 141.85, changePercent: 0.01 },
];

const infraLogos = [
  { src: "/ibk.png", alt: "Interactive Brokers" },
  { src: "/pper.png", alt: "Pepperstone" },
  { src: "/xm.png", alt: "XM" },
];

const intelLogos = [
  { src: "/Bloomb.png", alt: "Bloomberg" },
  { src: "/seek.png", alt: "Seeking Alpha" },
  { src: "/ny.png", alt: "The New York Times" },
  { src: "/img.jpeg", alt: "Earnings Whispers" },
];

const faqItems = [
  {
    question: "¿Mi dinero está seguro? ¿Qué garantías tengo?",
    subtitle: "Pregunta frecuente sobre seguridad y retiros",
    body: (
      <>
        <p style={{ marginBottom: "0.75rem" }}>
          Operamos bajo un esquema de <strong>Segregación de Capital</strong>:
        </p>
        <ul style={{ paddingLeft: "1.25rem", margin: 0 }}>
          <li>
            <strong>Custodia Externa:</strong> Tu capital base permanece en
            brokers internacionales regulados.
          </li>
          <li>
            <strong>Blindaje Algorítmico:</strong> Cortafuegos que congelan
            actividad en movimientos extremos.
          </li>
        </ul>
      </>
    ),
  },
  {
    question: "¿Cuándo puedo retirar mis ganancias?",
    subtitle: "Pregunta frecuente sobre seguridad y retiros",
    body: (
      <>
        <p style={{ marginBottom: "0.5rem" }}>
          Puedes retirar tus rendimientos (7%) mensualmente; el capital base
          permanece hasta el fin del contrato (3 o 6 meses).
        </p>
        <p className="igp-muted" style={{ fontSize: "0.875rem", margin: 0 }}>
          Retiros directos a cuenta bancaria o wallet.
        </p>
      </>
    ),
  },
];

export function IgpLandingClient() {
  const [simOpen, setSimOpen] = useState(false);
  const [capitalInput, setCapitalInput] = useState("1000");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [quotes, setQuotes] = useState<QuoteView[]>(defaultQuotes);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    if (params.get("sim") === "1") setSimOpen(true);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSimOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    let active = true;
    const loadQuotes = async () => {
      try {
        const res = await fetch("/api/market-quotes/", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { quotes?: QuoteView[] };
        if (active && Array.isArray(data.quotes) && data.quotes.length > 0) {
          setQuotes(data.quotes);
        }
      } catch {
        // Conserva última cotización sin interrumpir la experiencia.
      }
    };
    void loadQuotes();
    const intervalId = window.setInterval(() => {
      void loadQuotes();
    }, 60_000);

    return () => {
      active = false;
      window.removeEventListener("keydown", onKeyDown);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    if (!simOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [simOpen]);

  const numericCapital = Math.max(0, Number(capitalInput) || 0);
  const monthlyReturn = numericCapital * 0.07;
  const quarterlyReturn = numericCapital * 0.21;
  const total3Months = numericCapital * 1.21;

  function openWhatsAppFromModal() {
    const text = encodeURIComponent(
      `Hola, simulé una inversión de $${numericCapital.toLocaleString("en-US")} USD en IGP Soluciones y me gustaría comenzar a invertir.`,
    );
    window.open(`${WHATSAPP_BASE}?text=${text}`, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="igp-home">
      <div aria-hidden="true" className="igp-ambient-glow" />

      <section className="igp-hero">
        <div className="container igp-hero-grid">
          <div className="igp-hero-copy">
            <h1>
              Haz crecer tu capital
              <br />
              <span className="igp-gradient-gold">un 20% cada trimestre</span>
            </h1>
            <p className="igp-lead">
              Sin letras chicas. Elige tu plazo (3 o 6 meses), recibe tu 7% de
              interés cada mes y retira tu capital al final del contrato.
            </p>
            <div className="igp-cta-row">
              <button
                className="igp-btn-gold"
                onClick={() => setSimOpen(true)}
                type="button"
              >
                Simula tu Rentabilidad <span aria-hidden="true">→</span>
              </button>
              <a
                className="igp-btn-olive"
                href={WHATSAPP_DEFAULT}
                rel="noopener noreferrer"
                target="_blank"
              >
                Hablar con un Asesor <span aria-hidden="true">📞</span>
              </a>
            </div>

            <div className="igp-hero-metrics">
              <div className="igp-metric-card">
                <div className="igp-metric-icon is-aqua" aria-hidden="true">
                  ✦
                </div>
                <div>
                  <div className="igp-metric-label">Rendimiento objetivo</div>
                  <div className="igp-metric-value">7% Mensual</div>
                </div>
              </div>
              <div className="igp-metric-card">
                <div className="igp-metric-icon is-purple" aria-hidden="true">
                  <span className="igp-purple-dot" />
                </div>
                <div>
                  <div className="igp-metric-label">Capital Protegido</div>
                  <div className="igp-metric-value">Cuentas segregadas</div>
                </div>
              </div>
            </div>
          </div>

          <div className="igp-hero-widget-wrap">
            <div className="igp-market-widget">
              <div aria-hidden="true" className="igp-widget-orb" />
              <div className="igp-market-grid">
                {quotes.map((quote) => {
                  const isPositive = quote.changePercent >= 0;
                  return (
                    <div className="igp-quote-card" key={quote.symbol}>
                      <div className="igp-quote-symbol">{quote.symbol}</div>
                      <div className="igp-quote-price">
                        ${quote.price.toFixed(2)}
                      </div>
                      <div
                        className={`igp-quote-change ${isPositive ? "" : "is-negative"}`}
                      >
                        {isPositive ? "▲" : "▼"} {quote.changePercent.toFixed(2)}%
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="igp-section">
        <div className="container">
          <div className="igp-center-header">
            <h2 className="igp-display-title">
              Tu Capital,{" "}
              <span className="igp-gradient-gold">Protegido</span>. Tu
              Rendimiento,{" "}
              <span className="igp-gradient-gold">Acelerado</span>.
            </h2>
            <p className="igp-muted igp-center-sub">
              Hemos separado la seguridad de tu depósito de la agresividad de
              nuestras operaciones.
            </p>
          </div>

          <div className="igp-bunker-grid">
            <article className="igp-bunker-card">
              <div className="igp-bunker-head">
                <h3>El Búnker</h3>
                <span className="igp-pill-aqua">100% Seguro</span>
              </div>
              <p className="igp-zinc-300">
                El 100% de tu depósito inicial se asigna a posiciones de
                resguardo en <strong>Activos Reales</strong> (Oro, Plata) y{" "}
                <strong>Acciones Blue Chip</strong>.
              </p>
            </article>
            <article className="igp-bunker-card is-purple">
              <div className="igp-bunker-head">
                <h3>El Motor</h3>
                <span className="igp-pill-purple">7% Mensual</span>
              </div>
              <p className="igp-zinc-300">
                Utilizamos apalancamiento y arbitraje HFT con Inteligencia
                Artificial para generar el rendimiento mensual, mientras
                protegemos el capital base.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="igp-section">
        <div className="container">
          <h3 className="igp-section-title">La Realidad de los Números</h3>
          <div className="igp-table-shell">
            <div className="igp-table-wrap">
              <table className="igp-table">
                <thead>
                  <tr>
                    <th>Característica</th>
                    <th className="igp-center">Banco Tradicional (Plazo Fijo)</th>
                    <th className="igp-center">Tu Fondo IGP</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Tasa Anual</td>
                    <td className="igp-center igp-zinc-300">10% (Promedio)</td>
                    <td className="igp-center igp-aqua-strong">&gt; 84% (Proyectado)</td>
                  </tr>
                  <tr>
                    <td>Tasa Mensual</td>
                    <td className="igp-center igp-zinc-300">0.83% (Menos del 1%)</td>
                    <td className="igp-center igp-aqua-strong">7.00% (Neto)</td>
                  </tr>
                  <tr>
                    <td>Disponibilidad</td>
                    <td className="igp-center igp-zinc-300">Dinero bloqueado</td>
                    <td className="igp-center igp-aqua-strong">Retiro mensual</td>
                  </tr>
                  <tr>
                    <td>Enfoque</td>
                    <td className="igp-center igp-zinc-300">Ahorro Pasivo</td>
                    <td className="igp-center igp-aqua-strong">Crecimiento Agresivo</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="igp-compare-grid" style={{ marginTop: "2rem" }}>
            <div className="igp-compare-box">
              <div className="igp-compare-title">🏦 En el Banco</div>
              <div className="igp-muted">Recibes mensualmente:</div>
              <div className="igp-amount">$8.30</div>
              <span className="igp-chip-muted">0.83% mensual</span>
            </div>

            <div className="igp-compare-box is-igp">
              <div className="igp-compare-brand">
                <Image alt="igp logo" height={40} src="/logo.png" width={40} />
                <div className="igp-compare-title">Con nosotros</div>
              </div>
              <div className="igp-muted">Recibes mensualmente:</div>
              <div className="igp-amount is-aqua">$70.00</div>
              <span className="igp-chip-aqua">7% mensual</span>
            </div>
          </div>
        </div>
      </section>

      <section className="igp-section">
        <div className="container igp-faq-container">
          <h3 className="igp-section-title">Preguntas Frecuentes</h3>
          <div className="igp-faq-list">
            {faqItems.map((item, index) => {
              const isOpen = openFaq === index;
              return (
                <div className="igp-faq-item" key={item.question}>
                  <button
                    aria-expanded={isOpen}
                    className="igp-faq-trigger"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    type="button"
                  >
                    <div>
                      <div className="igp-faq-q">{item.question}</div>
                      <div className="igp-faq-sub">{item.subtitle}</div>
                    </div>
                    <span className="igp-faq-chevron" aria-hidden="true">
                      {isOpen ? "▴" : "▾"}
                    </span>
                  </button>
                  {isOpen && <div className="igp-faq-answer">{item.body}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="igp-section igp-cta-section">
        <div className="container">
          <h2 className="igp-cta-heading">
            Tu capital merece{" "}
            <span className="igp-gradient-aqua-purple">crecer</span>, no
            estancarse.
          </h2>
          <p className="igp-cta-copy">
            Ya conoces los números, entiendes el mecanismo y has visto la
            seguridad. La única diferencia entre tu situación actual y un
            rendimiento del 20% trimestral es una decisión.
          </p>
          <div className="igp-cta-center-row">
            <button
              className="igp-btn-gold igp-btn-lg"
              onClick={() => setSimOpen(true)}
              type="button"
            >
              👉 QUIERO ACTIVAR MI 7% MENSUAL
            </button>
            <a
              className="igp-btn-olive igp-btn-lg"
              href={WHATSAPP_DEFAULT}
              rel="noopener noreferrer"
              target="_blank"
            >
              💬 Chatear en WhatsApp ahora
            </a>
          </div>
        </div>
      </section>

      <section className="igp-section">
        <div className="container">
          <div className="igp-center-header">
            <h3 className="igp-section-title">
              Infraestructura y{" "}
              <span className="igp-gradient-gold">fuentes de datos</span>
            </h3>
            <p className="igp-muted igp-center-sub">
              Una base institucional construida sobre infraestructura, liquidez
              y análisis de mercado.
            </p>
          </div>

          <div className="igp-partners-block">
            <div className="igp-partner-box">
              <h4 className="igp-partner-label">Infraestructura y Liquidez</h4>
              <div className="igp-logo-row">
                {infraLogos.map((logo) => (
                  <Image
                    alt={logo.alt}
                    className="igp-partner-img"
                    height={36}
                    key={logo.src}
                    src={logo.src}
                    width={140}
                  />
                ))}
              </div>
            </div>
            <div className="igp-partner-box">
              <h4 className="igp-partner-label">
                Inteligencia y Datos de Mercado
              </h4>
              <div className="igp-logo-row">
                {intelLogos.map((logo) => (
                  <Image
                    alt={logo.alt}
                    className="igp-partner-img"
                    height={36}
                    key={logo.src}
                    src={logo.src}
                    width={140}
                  />
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: "3rem" }}>
            <TelegramChannelBanner />
          </div>
        </div>
      </section>

      {mounted &&
        simOpen &&
        createPortal(
          <div
            aria-modal="true"
            className="igp-modal-backdrop"
            onClick={() => setSimOpen(false)}
            role="dialog"
          >
            <div
              className="igp-modal-card"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                aria-label="Cerrar simulador"
                className="igp-modal-close"
                onClick={() => setSimOpen(false)}
                type="button"
              >
                ×
              </button>
              <h2 className="igp-modal-title">
                Simula tu <span className="igp-gradient-gold">Rentabilidad</span>
              </h2>
              <p className="igp-modal-sub">
                Descubre cuánto crecerá tu capital con nuestra tasa del 7% mensual
                neto.
              </p>

              <label className="igp-modal-label">
                <span>Capital a invertir (USD)</span>
                <div className="igp-modal-input-wrap">
                  <span className="igp-modal-dollar">$</span>
                  <input
                    min={0}
                    onChange={(event) => setCapitalInput(event.target.value)}
                    type="number"
                    value={capitalInput}
                  />
                </div>
              </label>

              <div className="igp-modal-summary">
                <div className="igp-modal-row">
                  <span className="igp-muted">Rentabilidad Mensual (7%)</span>
                  <strong className="igp-aqua-strong">
                    +${monthlyReturn.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
                <div className="igp-modal-row">
                  <span className="igp-muted">Rentabilidad Trimestral (21%)</span>
                  <strong className="igp-gold-text">
                    +${quarterlyReturn.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
                <div className="igp-modal-divider" />
                <div className="igp-modal-row is-total">
                  <div>
                    <div className="igp-modal-total-label">Total en 3 meses</div>
                    <div className="igp-modal-total-sub">Capital + Ganancias</div>
                  </div>
                  <strong className="igp-modal-total-value">
                    ${total3Months.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </strong>
                </div>
              </div>

              <button
                className="igp-btn-gold igp-modal-submit"
                onClick={openWhatsAppFromModal}
                type="button"
              >
                Comenzar a Invertir <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
