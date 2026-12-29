import { readFile } from "node:fs/promises";
import { experimental_getFontFileURL } from "astro:assets";
import { base, outDir } from "astro:config/server";

/**
 * Loads the bytes of a font file listed in `fontData`.
 *
 * During a build, Astro serves fonts from a temporary HTTP server, and some
 * hosts (e.g. Hostinger) refuse connections to it, which fails the build. The
 * files are already in the output directory by then, so read them from there and
 * only use HTTP when there is no such file.
 */
export async function loadFontData(
  fontPath: string,
  requestUrl: URL
): Promise<ArrayBuffer> {
  if (import.meta.env.PROD) {
    const { pathname } = new URL(fontPath, requestUrl);
    const basePath = base.endsWith("/") ? base : `${base}/`;
    const relativePath = pathname.startsWith(basePath)
      ? pathname.slice(basePath.length)
      : pathname.slice(1);

    try {
      return new Uint8Array(await readFile(new URL(relativePath, outDir)))
        .buffer;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  const url = experimental_getFontFileURL(fontPath, requestUrl);
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Cannot load font ${url}: HTTP ${response.status}`);
  }
  return response.arrayBuffer();
}
