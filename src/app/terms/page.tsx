import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Términos y condiciones",
};

export default function TermsPage() {
  return (
    <article className="page-shell container article-shell">
      <div className="igp-news-kicker">
        IGP Soluciones · Colombia, Bolivia y LATAM
      </div>
      <h1>
        Términos y condiciones de{" "}
        <span className="igp-gold-text">INNOVACION EN GESTION PATRIMONIAL</span>
      </h1>
      <div className="article-content">
        <h2>1. Introducción y alcance territorial (Colombia, Bolivia y LATAM)</h2>
        <p>
          Bienvenido a INNOVACION EN GESTION PATRIMONIAL (IGP Soluciones),
          plataforma digital y centro editorial orientado a usuarios en
          Colombia, Bolivia y Latinoamérica. Al registrarte, navegar o utilizar
          nuestros servicios digitales, aceptas los presentes Términos y
          Condiciones junto con nuestra{" "}
          <a className="text-link" href="/privacy/">
            Política de Privacidad
          </a>
          .
        </p>

        <h2>2. Regulación y cumplimiento regional</h2>
        <p>
          En Bolivia, INNOVACION EN GESTION PATRIMONIAL opera conforme a la
          normativa aplicable del Banco Central de Bolivia (Resolución 082/2024)
          y las disposiciones de prevención de lavado de activos y
          financiamiento del terrorismo (ASFI y UIF). En Colombia y demás países
          de Latinoamérica, el acceso al portal editorial y a las herramientas
          digitales se sujeta a las normas locales vigentes de protección al
          consumidor, comercio electrónico y protección de datos personales
          (incluyendo la Ley 1581 de 2012 en Colombia).
        </p>

        <h2>3. Uso de Criptomonedas</h2>
        <p>
          Los activos digitales no son considerados moneda de curso legal en
          Bolivia, pero recientemente aprobados para su negociación y uso
          comercial. Los usuarios asumen la responsabilidad total por el uso,
          riesgos y fluctuaciones de valor de estos activos. INNOVACION EN
          GESTION PATRIMONIAL no garantiza el valor ni la estabilidad de los
          activos digitales transaccionados.
        </p>

        <h2>4. Registro y Verificación</h2>
        <p>
          Los usuarios deben proporcionar información verídica para su registro,
          incluida la verificación de identidad, en cumplimiento con las normas
          de &ldquo;Conozca a su Cliente&rdquo; (KYC). La plataforma puede
          suspender cuentas que no cumplan con los requisitos legales.
        </p>

        <h2>5. Privacidad y Seguridad</h2>
        <p>
          La información de los usuarios será tratada conforme a nuestra
          política de privacidad y únicamente compartida con autoridades cuando
          sea requerido por ley.
        </p>

        <h2>6. Limitaciones de Responsabilidad</h2>
        <p>
          INNOVACION EN GESTION PATRIMONIAL no será responsable por pérdidas
          derivadas de fluctuaciones del mercado, errores en transacciones
          causadas por los usuarios o por el mal uso de la plataforma.
        </p>

        <h2>7. Tarifas y Comisiones</h2>
        <p>
          Las transacciones están sujetas a tarifas ya establecidas que el
          usuario acepta al momento de usar la aplicación.
        </p>

        <h2>8. Resolución de Disputas y Jurisdicción</h2>
        <p>
          Las controversias derivadas del uso de la plataforma se resolverán
          conforme a la legislación aplicable en Bolivia, Colombia o el país de
          residencia del usuario en Latinoamérica según corresponda al servicio
          contratado, privilegiando primero los mecanismos directos de atención
          al usuario a través de{" "}
          <a className="text-link" href="/contact/">
            nuestros canales oficiales de contacto
          </a>
          .
        </p>

        <h2>9. Pautas Establecidas</h2>
        <ul>
          <li>
            Toda compra puede ser retirada después de 12 horas confirmada su
            compra, para ello INNOVACION EN GESTION PATRIMONIAL enviará siempre
            la fecha y hora de cada compra realizada por el usuario.
          </li>
          <li>
            Todo envío puede realizarse después de 6 horas confirmada su compra,
            mismo el cual será revisado y concordado con el usuario a través del
            soporte de WhatsApp de INNOVACION EN GESTION PATRIMONIAL.
          </li>
          <li>
            El tiempo de acreditación a otra Wallet o Exchange es entre 45-90
            min posteriores al envío de la dirección confirmada por soporte de
            WhatsApp.
          </li>
          <li>
            El tiempo de acreditación de fondos de una venta es entre 30-60 min
            posteriores al envío de datos bancarios del mismo titular registrado
            a través del soporte de WhatsApp.
          </li>
          <li>
            Toda transacción debe realizarse al nombre del mismo usuario
            registrado. No se aceptarán pagos de terceros.
          </li>
        </ul>

        <h2>10. Modificaciones a los Términos</h2>
        <p>
          INNOVACION EN GESTION PATRIMONIAL se reserva el derecho de modificar
          estos términos en cualquier momento. Los cambios serán notificados
          oportunamente.
        </p>

        <p className="disclaimer">
          Descargo de responsabilidad: Todas las marcas comerciales, logotipos y
          marcas de terceros mencionadas en esta plataforma (incluyendo, pero no
          limitándose a, Interactive Brokers, Pepperstone, XM, Bloomberg,
          Seeking Alpha, The New York Times y Earnings Whispers) son propiedad
          exclusiva de sus respectivos dueños. Su inclusión tiene fines
          estrictamente informativos y descriptivos sobre la infraestructura y
          herramientas analíticas utilizadas, y no implica ninguna asociación,
          patrocinio o respaldo directo hacia Innovación en Gestión Patrimonial
          (IGP).
        </p>
      </div>
    </article>
  );
}
