export const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export function assetUrl(path) {
  return `${basePath}/${path.replace(/^\/+/, "").replace("assets/gen/", "assets/gens/")}`;
}

export const recognitionApiUrl = process.env.NEXT_PUBLIC_RECOGNITION_API_URL || "http://127.0.0.1:8002/api/taiji";
