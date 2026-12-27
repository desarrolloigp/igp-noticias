"use client";

import Image from "next/image";
import { useState } from "react";

const WHATSAPP_URL =
  "https://wa.me/59161794084?text=Me%20gustar%C3%ADa%20recibir%20m%C3%A1s%20informaci%C3%B3n%20sobre%20sus%20soluciones%20de%20inversi%C3%B3n.%20%C2%BFPodr%C3%ADan%20contactarme%3F";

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

export function IgpHomeSimulator() {
  const [capital, setCapital] = useState(1000);
  const [months, setMonths] = useState<3 | 6>(3);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const bankMonthly = capital * 0.0083;
  const igpMonthly = capital * 0.07;
  const igpTotal = igpMonthly * months;

  return (
    <>
      <section className="igp-section" id="simulador">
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

          <div className="igp-sim-controls-bar">
            <label className="igp-sim-field">
              <span>
                Simula tu capital:{" "}
                <strong className="igp-gold-text">
                  ${capital.toLocaleString("en-US")} USD
                </strong>
              </span>
              <input
                max={50000}
                min={500}
                onChange={(event) => setCapital(Number(event.target.value))}
                step={500}
                type="range"
                value={capital}
              />
            </label>
            <div className="igp-term-toggle" role="group" aria-label="Plazo del contrato">
              <button
                aria-pressed={months === 3}
                className={months === 3 ? "igp-pill is-active" : "igp-pill"}
                onClick={() => setMonths(3)}
                type="button"
              >
                3 meses
              </button>
              <button
                aria-pressed={months === 6}
                className={months === 6 ? "igp-pill is-active" : "igp-pill"}
                onClick={() => setMonths(6)}
                type="button"
              >
                6 meses
              </button>
            </div>
          </div>

          <div className="igp-compare-grid">
            <div className="igp-compare-box">
              <div className="igp-compare-title">🏦 En el Banco</div>
              <div className="igp-muted">Recibes mensualmente:</div>
              <div className="igp-amount">${bankMonthly.toFixed(2)}</div>
              <span className="igp-chip-muted">0.83% mensual</span>
            </div>

            <div className="igp-compare-box is-igp">
              <div className="igp-compare-brand">
                <Image alt="IGP logo" height={36} src="/logo.png" width={36} />
                <div className="igp-compare-title">Con nosotros</div>
              </div>
              <div className="igp-muted">Recibes mensualmente:</div>
              <div className="igp-amount is-aqua">${igpMonthly.toFixed(2)}</div>
              <span className="igp-chip-aqua">
                7% mensual · Total {months} meses: ${igpTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="igp-section" id="preguntas-frecuentes">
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
            <a
              className="igp-btn-gold"
              href={WHATSAPP_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              👉 QUIERO ACTIVAR MI 7% MENSUAL
            </a>
            <a
              className="igp-btn-olive"
              href={WHATSAPP_URL}
              rel="noopener noreferrer"
              target="_blank"
            >
              💬 Chatear en WhatsApp ahora
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
