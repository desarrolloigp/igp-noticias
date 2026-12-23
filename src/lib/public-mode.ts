export function resolvePublicReadOnlyMode(
  configuredMode: string | undefined,
  nodeEnvironment: string | undefined,
  nextPhase: string | undefined,
  productionWritesAuthorized?: string,
): boolean {
  const mode = configuredMode?.trim().toLowerCase();
  if (
    nodeEnvironment === "production" &&
    nextPhase !== "phase-production-build"
  ) {
    if (!mode || mode === "true") return true;
    if (mode === "false" && productionWritesAuthorized?.trim().toLowerCase() === "true") {
      return false;
    }
    if (mode === "false") {
      throw new Error(
        "IGP_PUBLIC_READ_ONLY=false requiere IGP_PRODUCTION_WRITES_AUTHORIZED=true.",
      );
    }
    throw new Error("IGP_PUBLIC_READ_ONLY solo acepta true o false.");
  }
  if (mode === "true") return true;
  if (!mode || mode === "false") return false;
  throw new Error("IGP_PUBLIC_READ_ONLY solo acepta true o false.");
}

export function isPublicReadOnlyMode(): boolean {
  return resolvePublicReadOnlyMode(
    process.env.IGP_PUBLIC_READ_ONLY,
    process.env.NODE_ENV,
    process.env.NEXT_PHASE,
    process.env.IGP_PRODUCTION_WRITES_AUTHORIZED,
  );
}
