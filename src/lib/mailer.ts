import { connect as tlsConnect, type TLSSocket } from "node:tls";

export interface OutgoingMail {
  to: string;
  subject: string;
  text: string;
}

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  from: string;
}

export function resolveSmtpConfig(): SmtpConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim() || user;
  if (!host || !user || !password || !from) return null;
  const parsedPort = Number(process.env.SMTP_PORT?.trim() || "465");
  const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 465;
  return { host, port, user, password, from };
}

export function isEmailVerificationRequired(): boolean {
  const explicit = process.env.IGP_REQUIRE_EMAIL_VERIFICATION?.trim().toLowerCase();
  if (explicit === "true") return true;
  if (explicit === "false") return false;
  return resolveSmtpConfig() !== null;
}

function readSmtpResponse(socket: TLSSocket): Promise<string> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    const onData = (chunk: Buffer) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split("\r\n").filter(Boolean);
      const lastLine = lines.at(-1) ?? "";
      if (/^\d{3} /.test(lastLine)) {
        cleanup();
        resolve(buffer);
      }
    };
    const onError = (err: Error) => {
      cleanup();
      reject(err);
    };
    const onTimeout = () => {
      cleanup();
      reject(new Error("Tiempo de espera agotado al conectar con SMTP."));
    };
    const cleanup = () => {
      socket.off("data", onData);
      socket.off("error", onError);
      socket.off("timeout", onTimeout);
    };
    socket.on("data", onData);
    socket.on("error", onError);
    socket.on("timeout", onTimeout);
  });
}

async function sendSmtpCommand(
  socket: TLSSocket,
  command: string,
  expectedPrefix: string,
): Promise<void> {
  socket.write(`${command}\r\n`);
  const response = await readSmtpResponse(socket);
  if (!response.startsWith(expectedPrefix)) {
    throw new Error("El servidor SMTP rechazó la solicitud de envío.");
  }
}

export async function sendMailViaSmtp(
  mail: OutgoingMail,
  config: SmtpConfig,
): Promise<void> {
  const socket = tlsConnect({
    host: config.host,
    port: config.port,
    servername: config.host,
    timeout: 15_000,
  });

  try {
    const greeting = await readSmtpResponse(socket);
    if (!greeting.startsWith("220")) {
      throw new Error("El servidor SMTP no respondió correctamente.");
    }
    await sendSmtpCommand(socket, `EHLO ${config.host}`, "250");
    await sendSmtpCommand(socket, "AUTH LOGIN", "334");
    await sendSmtpCommand(
      socket,
      Buffer.from(config.user, "utf8").toString("base64"),
      "334",
    );
    await sendSmtpCommand(
      socket,
      Buffer.from(config.password, "utf8").toString("base64"),
      "235",
    );
    await sendSmtpCommand(socket, `MAIL FROM:<${config.from}>`, "250");
    await sendSmtpCommand(socket, `RCPT TO:<${mail.to}>`, "250");
    await sendSmtpCommand(socket, "DATA", "354");

    const sanitizedSubject = mail.subject.replace(/[\r\n]+/g, " ");
    const body = [
      `From: IGP Noticias <${config.from}>`,
      `To: <${mail.to}>`,
      `Subject: ${sanitizedSubject}`,
      "MIME-Version: 1.0",
      "Content-Type: text/plain; charset=UTF-8",
      "",
      mail.text.replace(/\r?\n\./g, "\r\n.."),
      ".",
    ].join("\r\n");

    await sendSmtpCommand(socket, body, "250");
    await sendSmtpCommand(socket, "QUIT", "221");
  } finally {
    socket.end();
  }
}

function resolveSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://igpsoluciones.com"
  );
}

export async function sendVerificationEmail(
  email: string,
  name: string,
  rawToken: string,
): Promise<boolean> {
  const config = resolveSmtpConfig();
  if (!config) return false;
  const verifyUrl = `${resolveSiteUrl()}/verify-email/?token=${encodeURIComponent(rawToken)}`;
  await sendMailViaSmtp(
    {
      to: email,
      subject: "Confirma tu correo en IGP Noticias",
      text: [
        `Hola ${name},`,
        "",
        "Confirma tu correo electrónico para activar tu cuenta en IGP Noticias:",
        verifyUrl,
        "",
        "Este enlace vence en 24 horas. Si no creaste esta cuenta, ignora este mensaje.",
      ].join("\n"),
    },
    config,
  );
  return true;
}

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  rawToken: string,
): Promise<boolean> {
  const config = resolveSmtpConfig();
  if (!config) return false;
  const resetUrl = `${resolveSiteUrl()}/reset-password/?token=${encodeURIComponent(rawToken)}`;
  await sendMailViaSmtp(
    {
      to: email,
      subject: "Restablece tu contraseña en IGP Noticias",
      text: [
        `Hola ${name},`,
        "",
        "Recibimos una solicitud para restablecer tu contraseña en IGP Noticias:",
        resetUrl,
        "",
        "Este enlace vence en 1 hora. Si no solicitaste este cambio, ignora este mensaje.",
      ].join("\n"),
    },
    config,
  );
  return true;
}
