/** Les images sont servies par le back : un chemin relatif devient une URL complète. */
export function imageSrc(path: string): string {
  return path.startsWith("/") ? `${import.meta.env.VITE_API_URL}${path}` : path;
}
