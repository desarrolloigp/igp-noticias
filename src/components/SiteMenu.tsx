"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { usePathname } from "next/navigation";
import type { PublicUser } from "@/domain/auth";
import { SignOutButton } from "@/components/SignOutButton";

const navigation = [
  { href: "/news/", label: "Noticias" },
  { href: "/strategies/", label: "Estrategias" },
  { href: "/privacy/", label: "Privacidad" },
];

export function SiteMenu({
  user,
  avatarUrl,
  publicReadOnly,
}: {
  user: PublicUser | null;
  avatarUrl: string | null;
  publicReadOnly: boolean;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  return (
    <div
      className="site-menu"
      onKeyDown={handleKeyDown}
      ref={containerRef}
    >
      <button
        aria-controls="site-navigation-panel"
        aria-expanded={open}
        aria-label={open ? "Cerrar menú" : "Abrir menú"}
        className="site-menu-trigger"
        onClick={() => setOpen((current) => !current)}
        ref={triggerRef}
        type="button"
      >
        <span aria-hidden="true" className={open ? "hamburger-icon is-open" : "hamburger-icon"}>
          <span />
          <span />
          <span />
        </span>
      </button>
      <nav
        aria-label="Navegación principal"
        className="site-menu-panel"
        hidden={!open}
        id="site-navigation-panel"
      >
        {navigation.map((item) => (
          <a href={item.href} key={item.href} onClick={() => setOpen(false)}>
            {item.label}
          </a>
        ))}
        {publicReadOnly ? null : user ? (
          <>
            <a
              aria-label={`Mi perfil: ${user.name}`}
              className="header-account"
              href="/profile/"
              onClick={() => setOpen(false)}
            >
              <span aria-hidden="true" className="header-avatar">
                {avatarUrl ? (
                  <img alt="" src={avatarUrl} />
                ) : (
                  user.name.charAt(0).toLocaleUpperCase("es")
                )}
              </span>
              <span className="header-account-copy">
                <span>Mi perfil</span>
                <small>{user.name}</small>
              </span>
            </a>
            {user.role !== "reader" && (
              <a href="/admin/" onClick={() => setOpen(false)}>Panel editorial</a>
            )}
            {user.role === "admin" && (
              <a href="/admin/users/" onClick={() => setOpen(false)}>Usuarios</a>
            )}
            <SignOutButton />
          </>
        ) : (
          <>
            <a href="/login/" onClick={() => setOpen(false)}>Iniciar sesión</a>
            <a className="nav-cta" href="/register/" onClick={() => setOpen(false)}>
              Crear cuenta
            </a>
          </>
        )}
      </nav>
    </div>
  );
}
