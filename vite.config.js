import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { extname, basename, resolve } from "node:path";
import { defineConfig } from "vite";
import { buildArchiveItems } from "./src/data/media-meta.js";

const GALLERY_CATEGORIES = [
  "makrab-1",
  "makrab-2",
  "makrab-3",
  "bukber-1",
  "bukber-2",
  "kelas",
  "motoran"
];
const IMAGE_EXTS = new Set([".webp", ".jpg", ".jpeg", ".png", ".avif"]);
const VIDEO_EXTS = new Set([".mp4", ".webm", ".mov"]);
const VIRTUAL_ID = "virtual:gallery-media";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const MAX_OG_BYTES = 280 * 1024;

function normalizeSlashes(p) {
  return p.replaceAll("\\", "/");
}

function escapeAttr(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function galleryFolderPlugin() {
  const rootDir = import.meta.dirname;
  const publicDir = resolve(rootDir, "public");
  const galleryDir = resolve(rootDir, "public/assets/gallery");
  const postersDir = resolve(rootDir, "public/assets/posters");
  const thumbsDir = resolve(rootDir, "public/assets/thumbs");
  const shareIndexPath = resolve(rootDir, "api/_share-index.json");
  const normalizedGallery = normalizeSlashes(galleryDir).toLowerCase();
  const normalizedPosters = normalizeSlashes(postersDir).toLowerCase();
  const normalizedThumbs = normalizeSlashes(thumbsDir).toLowerCase();

  let latestShareMap = {};

  const pickOgImage = (item) => {
    const candidates =
      item.type === "video"
        ? [item.poster, item.thumb, "./assets/og-cover.jpg"]
        : [item.image, item.thumb, "./assets/og-cover.jpg"];
    for (const rel of candidates) {
      if (!rel) continue;
      const clean = rel.replace(/^\.\//, "");
      const abs = resolve(publicDir, clean);
      if (!existsSync(abs)) continue;
      try {
        if (statSync(abs).size <= MAX_OG_BYTES) return clean;
      } catch {
        /* Try next candidate */
      }
    }
    return "assets/og-cover.jpg";
  };

  const writeShareIndex = (files) => {
    const archive = buildArchiveItems(files);
    const map = {};
    for (const item of archive) {
      const desc =
        item.caption ||
        [item.type === "video" ? "Klip video" : "Foto", item.place, item.date]
          .filter(Boolean)
          .join(" · ") ||
        "Kenangan kelas SI-47-04.";
      map[item.id] = {
        t: item.title,
        d: desc,
        img: pickOgImage(item),
        w: item.width,
        h: item.height,
        tp: item.type
      };
    }
    latestShareMap = map;
    const nextJson = JSON.stringify(map);
    const prevJson = existsSync(shareIndexPath)
      ? readFileSync(shareIndexPath, "utf8")
      : "";
    if (nextJson !== prevJson) {
      mkdirSync(resolve(rootDir, "api"), { recursive: true });
      writeFileSync(shareIndexPath, nextJson, "utf8");
    }
  };

  const scanMedia = () => {
    const items = [];
    for (const category of GALLERY_CATEGORIES) {
      const catDir = resolve(galleryDir, category);
      if (!existsSync(catDir)) continue;
      const entries = readdirSync(catDir, { withFileTypes: true })
        .filter((d) => d.isFile())
        .map((d) => d.name)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

      for (const filename of entries) {
        const ext = extname(filename).toLowerCase();
        const isImage = IMAGE_EXTS.has(ext);
        const isVideo = VIDEO_EXTS.has(ext);
        if (!isImage && !isVideo) continue;
        const stem = basename(filename, extname(filename));
        const posterFile = resolve(postersDir, `${stem}-poster.webp`);
        const thumbFile = resolve(thumbsDir, `${stem}-thumb.webp`);
        items.push({
          filename,
          stem,
          category,
          type: isVideo ? "video" : "photo",
          url: `./assets/gallery/${category}/${filename}`,
          poster: isVideo && existsSync(posterFile) ? `./assets/posters/${stem}-poster.webp` : "",
          thumb: existsSync(thumbFile) ? `./assets/thumbs/${stem}-thumb.webp` : ""
        });
      }
    }
    writeShareIndex(items);
    return items;
  };

  return {
    name: "si4704-gallery-folder-scanner",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return null;
    },
    load(id) {
      if (id !== RESOLVED_ID) return null;
      return `export const GALLERY_FILES = ${JSON.stringify(scanMedia(), null, 2)};`;
    },
    configureServer(server) {
      scanMedia();
      server.watcher.add([galleryDir, postersDir, thumbsDir]);
      const handleFsChange = (filePath) => {
        const norm = normalizeSlashes(filePath).toLowerCase();
        if (
          !norm.startsWith(normalizedGallery) &&
          !norm.startsWith(normalizedPosters) &&
          !norm.startsWith(normalizedThumbs)
        ) {
          return;
        }
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", handleFsChange);
      server.watcher.on("unlink", handleFsChange);
      server.watcher.on("change", handleFsChange);

      /* Local dev mirror of Vercel /s/:id rewrite -> /api/share */
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url || "";
        const m = /^\/s\/([a-z0-9-]+)(?:\?.*)?$/i.exec(rawUrl);
        if (!m) return next();
        const id = m[1];
        const item = latestShareMap[id];
        const host = req.headers.host || "localhost:5173";
        const origin = `http://${host}`;
        const title = item ? `${item.t} · SI-47-04` : "SI-47-04 Memories";
        const desc = item?.d || "Ruang kenangan visual kelas SI-47-04, S1 Sistem Informasi Angkatan 47.";
        const img = `${origin}/${(item?.img || "assets/og-cover.jpg").replace(/^\/+/, "")}`;
        const mime = img.endsWith(".jpg") ? "image/jpeg" : "image/webp";
        const target = item ? `/gallery.html?item=${encodeURIComponent(id)}` : "/gallery.html";
        const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><title>${escapeAttr(title)}</title><meta property="og:type" content="website"><meta property="og:site_name" content="SI-47-04 Memories"><meta property="og:title" content="${escapeAttr(title)}"><meta property="og:description" content="${escapeAttr(desc)}"><meta property="og:image" content="${escapeAttr(img)}"><meta property="og:image:type" content="${mime}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeAttr(title)}"><meta name="twitter:description" content="${escapeAttr(desc)}"><meta name="twitter:image" content="${escapeAttr(img)}"><meta http-equiv="refresh" content="0;url=${escapeAttr(target)}"></head><body><script>window.location.replace(${JSON.stringify(target)});</script></body></html>`;
        res.statusCode = 200;
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      });
    }
  };
}

export default defineConfig({
  base: "./",
  plugins: [galleryFolderPlugin()],
  build: {
    target: "es2022",
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        gallery: resolve(import.meta.dirname, "gallery.html"),
        community: resolve(import.meta.dirname, "community.html")
      },
      output: {
        manualChunks: {
          three: ["three"],
          motion: ["gsap", "lenis"]
        }
      }
    }
  },
  server: {
    host: "127.0.0.1",
    port: 5173
  }
});
