import Image from "next/image";
import { getCurrentUser } from "@/lib/session";
import { SiteMenu } from "@/components/SiteMenu";
import { getAvatarMediaId } from "@/lib/media";
import { isPublicReadOnlyMode } from "@/lib/public-mode";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const avatarMediaId = user ? await getAvatarMediaId(user.id) : null;

  return (
    <header className="site-header">
      <div className="container header-content">
        <a aria-label="IGP Noticias, inicio" className="brand" href="/">
          <Image
            alt=""
            className="brand-mark"
            height={56}
            priority
            src="/brand/igp-mark.png"
            width={112}
          />
          <span className="brand-label">Noticias</span>
        </a>
        <SiteMenu
          avatarUrl={avatarMediaId ? `/api/media/${avatarMediaId}/` : null}
          publicReadOnly={isPublicReadOnlyMode()}
          user={user}
        />
      </div>
    </header>
  );
}
