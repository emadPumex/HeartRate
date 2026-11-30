function buildUrl(baseUrl: string | undefined, envName: string, path: string): string {
  const normalizedBase = baseUrl?.replace(/\/+$/, "");

  if (!normalizedBase) {
    throw new Error(`${envName} is not configured`);
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export function getApiUrl(path: string): string {
  return buildUrl(process.env.NEXT_PUBLIC_API_URL, "NEXT_PUBLIC_API_URL", path);
}

export function getBackend2Url(path: string): string {
  return buildUrl(
    process.env.NEXT_PUBLIC_BACKEND2_URL,
    "NEXT_PUBLIC_BACKEND2_URL",
    path,
  );
}
