export function TelegramChannelBanner() {
  const channelUrl = process.env.NEXT_PUBLIC_TELEGRAM_CHANNEL_URL?.trim();

  return (
    <aside aria-label="Canal de Telegram en tiempo real" className="role-notice">
      <strong>Noticias en tiempo real por Telegram.</strong> Recibe las
      actualizaciones editoriales de IGP Noticias directamente en el canal
      oficial.{" "}
      {channelUrl ? (
        <a
          className="text-link"
          href={channelUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Unirme al canal de Telegram →
        </a>
      ) : (
        <span>Enlace oficial del canal disponible al activar el flujo.</span>
      )}
    </aside>
  );
}
