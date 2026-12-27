import Image from "next/image";
import { getCurrentUser } from "@/lib/session";
import { SiteMenu } from "@/components/SiteMenu";
import { getAvatarMediaId } from "@/lib/media";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

const tickerItems = [
  "🔒 Capital Protegido",
  "💎 Oro & Plata",
  "🏛️ Brokers Regulados",
  "🤖 IA Avanzada",
  "📊 HFT Trading",
  "✅ 7% Mensual",
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  const avatarMediaId = user ? await getAvatarMediaId(user.id) : null;

  return (
    <div className="igp-global-top">
      <div aria-label="Indicadores clave IGP" className="igp-ticker">
        <div className="igp-ticker-fade-left" />
        <div className="igp-ticker-fade-right" />
        <div className="igp-marquee-track">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <span className="igp-marquee-pill" key={`${item}-${idx}`}>
              {item}
            </span>
          ))}
        </div>
      </div>

      <header className="igp-unified-header">
        <div className="container igp-unified-header-inner">
          <a aria-label="IGP Soluciones, inicio" className="igp-landing-logo" href="/">
            <Image
              alt="IGP"
              height={72}
              priority
              src="/logo.png"
              width={72}
            />
          </a>

          <div className="igp-unified-right">
            <nav aria-label="Accesos rápidos" className="igp-quick-nav">
              <a className="igp-btn-olive igp-nav-olive" href="/?sim=1">
                Entrar con IGP
              </a>
              <a className="igp-nav-link" href="/news/">
                Noticias
              </a>
              <a className="igp-nav-link" href="/strategies/">
                Estrategias
              </a>
            </nav>
            <SiteMenu
              avatarUrl={avatarMediaId ? `/api/media/${avatarMediaId}/` : null}
              publicReadOnly={isPublicReadOnlyMode()}
              user={user}
            />
          </div>
        </div>
      </header>
    </div>
  );
}
