import { readFileSync } from "node:fs";

const SHARE_INDEX = JSON.parse(
  readFileSync(new URL("./_share-index.json", import.meta.url), "utf8")
);

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

export function buildShareHtml({ id, origin }) {
  const safeId = /^[a-z0-9-]+$/i.test(id || "") ? id : "";
  const item = safeId ? SHARE_INDEX[safeId] : null;

  const title = item ? `${item.t} · SI-47-04` : "SI-47-04 Memories";
  const description =
    item?.d || "Ruang kenangan visual kelas SI-47-04, S1 Sistem Informasi Angkatan 47.";
  const imageRel = item?.img || "assets/og-cover.jpg";
  const imageUrl = `${origin}/${imageRel.replace(/^\/+/, "")}`;
  const imageMime = imageUrl.endsWith(".jpg") || imageUrl.endsWith(".jpeg")
    ? "image/jpeg"
    : imageUrl.endsWith(".png")
      ? "image/png"
      : "image/webp";
  const targetPath = item ? `/gallery.html?item=${encodeURIComponent(safeId)}` : "/gallery.html";
  const canonicalUrl = item ? `${origin}/s/${encodeURIComponent(safeId)}` : `${origin}/gallery.html`;

  const eTitle = escapeHtml(title);
  const eDesc = escapeHtml(description);
  const eImg = escapeHtml(imageUrl);
  const eCanonical = escapeHtml(canonicalUrl);
  const eTarget = escapeHtml(targetPath);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${eTitle}</title>
  <meta name="description" content="${eDesc}">
  <meta name="theme-color" content="#181d59">
  <link rel="canonical" href="${eCanonical}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="SI-47-04 Memories">
  <meta property="og:url" content="${eCanonical}">
  <meta property="og:title" content="${eTitle}">
  <meta property="og:description" content="${eDesc}">
  <meta property="og:image" content="${eImg}">
  <meta property="og:image:type" content="${imageMime}">
  ${item?.w ? `<meta property="og:image:width" content="${Number(item.w)}">` : ""}
  ${item?.h ? `<meta property="og:image:height" content="${Number(item.h)}">` : ""}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${eTitle}">
  <meta name="twitter:description" content="${eDesc}">
  <meta name="twitter:image" content="${eImg}">
  <meta http-equiv="refresh" content="0;url=${eTarget}">
  <style>
    body{margin:0;min-height:100dvh;display:grid;place-items:center;font-family:system-ui,-apple-system,sans-serif;background:#0f1221;color:#f2f4fa;text-align:center;padding:1.5rem}
    a{color:#eb819e;text-decoration:none;font-weight:600}
  </style>
</head>
<body>
  <main>
    <p>Membuka momen SI-47-04...</p>
    <p><a href="${eTarget}">Lanjut ke galeri</a></p>
  </main>
  <script>window.location.replace(${JSON.stringify(targetPath)});</script>
</body>
</html>`;
}

export default function handler(req, res) {
  let id = Array.isArray(req.query?.id) ? req.query.id[0] : req.query?.id || "";
  if (!id && typeof req.url === "string") {
    const m = /^\/s\/([a-z0-9-]+)/i.exec(req.url);
    if (m) id = m[1];
  }
  const proto = String(req.headers?.["x-forwarded-proto"] || "https").split(",")[0].trim();
  const host = String(req.headers?.["x-forwarded-host"] || req.headers?.host || "localhost").split(",")[0].trim();
  const origin = `${proto}://${host}`;

  const html = buildShareHtml({ id, origin });
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(html);
}
