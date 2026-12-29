import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Política de Privacidad",
};

export default function PrivacyPage() {
  return (
    <article className="page-shell container article-shell">
      <div className="igp-news-kicker">
        IGP Soluciones · Colombia, Bolivia y LATAM
      </div>
      <h1>
        Política de <span className="igp-gold-text">Privacidad</span>
      </h1>
      <p className="page-intro">
        Lineamientos de recolección, uso, resguardo y derechos sobre los datos
        personales de los usuarios de IGP Soluciones en Colombia, Bolivia y
        Latinoamérica.
      </p>

      <div className="article-content">
        <h2>1. Marco normativo aplicable</h2>
        <p>
          El tratamiento de datos personales realizado por INNOVACION EN GESTION
          PATRIMONIAL (IGP Soluciones) se rige por principios de legalidad,
          finalidad, libertad, veracidad, transparencia, acceso restringido y
          seguridad, en observancia de la Ley Estatutaria 1581 de 2012 y Decreto
          1377 de 2013 de Colombia, la normativa constitucional y sectorial de
          protección de datos en Bolivia y los estándares aplicables en
          Latinoamérica.
        </p>

        <h2>2. Datos que recopilamos</h2>
        <ul>
          <li>
            <strong>Datos de cuenta:</strong> nombre visible, correo electrónico
            y credenciales protegidas mediante hash criptográfico (nunca se
            almacena la contraseña en texto plano).
          </li>
          <li>
            <strong>Datos opcionales de contacto:</strong> teléfono o WhatsApp
            y país/ciudad que el usuario decida registrar voluntariamente en su
            perfil, previa aceptación de esta política.
          </li>
          <li>
            <strong>Datos técnicos de seguridad:</strong> registros mínimos de
            sesión y control de intentos fallidos para prevenir accesos no
            autorizados.
          </li>
        </ul>

        <h2>3. Finalidad del tratamiento</h2>
        <ul>
          <li>Gestionar el registro, autenticación y recuperación de cuentas.</li>
          <li>
            Contactar al usuario únicamente cuando lo solicite o autorice
            expresamente a través de los canales oficiales.
          </li>
          <li>
            Cumplir obligaciones legales, prevenir fraude y garantizar la
            seguridad operativa del portal.
          </li>
        </ul>

        <h2>4. Seguridad y confidencialidad</h2>
        <p>
          IGP Soluciones implementa medidas técnicas y administrativas para
          proteger la información personal: contraseñas con algoritmo{" "}
          <code>scrypt</code>, sesiones en cookies seguras <code>HttpOnly</code>
          , control de acceso basado en roles y almacenamiento restringido. No
          vendemos ni cedemos datos personales a terceros con fines comerciales.
        </p>

        <h2>5. Derechos del titular (ARCO / Habeas Data)</h2>
        <p>
          Como titular de tus datos personales en Colombia, Bolivia o cualquier
          país de LATAM, tienes derecho a conocer, actualizar, rectificar,
          solicitar la supresión de tus datos o revocar la autorización otorgada
          en cualquier momento. Puedes actualizar tu perfil directamente desde{" "}
          <a className="text-link" href="/profile/">
            Mi perfil
          </a>{" "}
          o escribirnos por{" "}
          <a className="text-link" href="/contact/">
            nuestros canales oficiales de contacto
          </a>
          .
        </p>

        <p className="disclaimer">
          Esta política se integra con nuestros{" "}
          <a className="text-link" href="/terms/">
            Términos y Condiciones
          </a>{" "}
          y podrá actualizarse para reflejar cambios normativos en Colombia,
          Bolivia y LATAM.
        </p>
      </div>
    </article>
  );
}
