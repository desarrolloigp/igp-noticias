export type ImageUploadResult =
  | { ok: true; bytes: Uint8Array; mimeType: string }
  | { ok: false; status: number; message: string };

export async function readImageUpload(
  request: Request,
  maxBytes: number,
  maxLabel: string,
): Promise<ImageUploadResult> {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const parsedLength = Number(contentLength);
    if (!Number.isSafeInteger(parsedLength) || parsedLength < 0) {
      return { ok: false, status: 400, message: "Tamaño de solicitud no válido." };
    }
    if (parsedLength > maxBytes + 64 * 1024) {
      return { ok: false, status: 413, message: `La imagen supera el límite de ${maxLabel}.` };
    }
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    if (error instanceof TypeError) {
      return { ok: false, status: 400, message: "El formulario de imagen no es válido." };
    }
    throw error;
  }

  const keys = [...formData.keys()];
  const files = formData.getAll("file");
  const file = files[0];
  if (
    keys.length !== 1 ||
    keys[0] !== "file" ||
    files.length !== 1 ||
    !(file instanceof File)
  ) {
    return { ok: false, status: 400, message: "Selecciona un único archivo de imagen." };
  }
  if (file.size === 0 || file.size > maxBytes) {
    return { ok: false, status: 413, message: `La imagen debe pesar como máximo ${maxLabel}.` };
  }
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    return { ok: false, status: 415, message: "Solo se aceptan imágenes PNG, JPEG o WebP." };
  }

  return {
    ok: true,
    bytes: new Uint8Array(await file.arrayBuffer()),
    mimeType: file.type,
  };
}
