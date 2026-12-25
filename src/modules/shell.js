export const STORAGE_KEYS = {
  theme: "si4704_v2_theme",
  notes: "si4704_v2_notes",
  targetDate: "si4704_v2_target_date"
};

export const escapeHtml = (str) =>
  String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

let blockGhostClickUntil = 0;
let ghostShieldBound = false;

export function initDialogLightDismiss() {
  if (!ghostShieldBound) {
    ghostShieldBound = true;
    document.addEventListener(
      "click",
      (e) => {
        if (Date.now() < blockGhostClickUntil) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
      },
      true
    );
  }

  const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
  const isOutsidePoint = (x, y, dialog) => {
    const r = dialog.getBoundingClientRect();
    return x < r.left || x > r.right || y < r.top || y > r.bottom;
  };

  for (const dialog of document.querySelectorAll("dialog")) {
    let downOut = false;
    let lastInputWasTouch = false;

    dialog.addEventListener("pointerdown", (e) => {
      lastInputWasTouch = e.pointerType === "touch";
      downOut = isOutsidePoint(e.clientX, e.clientY, dialog);
    });

    dialog.addEventListener(
      "touchstart",
      (e) => {
        lastInputWasTouch = true;
        if (e.touches.length === 1) {
          const t = e.touches[0];
          downOut = isOutsidePoint(t.clientX, t.clientY, dialog);
        }
      },
      { passive: true }
    );

    dialog.addEventListener("close", () => {
      if (downOut || lastInputWasTouch) {
        blockGhostClickUntil = Date.now() + 420;
      }
      downOut = false;
      lastInputWasTouch = false;
    });

    if (!supportsClosedBy && dialog.getAttribute("closedby") === "any") {
      dialog.addEventListener("pointerup", (e) => {
        if (downOut && isOutsidePoint(e.clientX, e.clientY, dialog)) {
          blockGhostClickUntil = Date.now() + 420;
          e.preventDefault();
          dialog.close();
        }
      });
    }
  }
}

export function initThemeToggle(getMotionCtrl) {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const themeText = document.getElementById("theme-toggle-text");
  const applyTheme = (theme) => {
    const next = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    if (themeText) themeText.textContent = next === "dark" ? "Siang" : "Malam";
    themeBtn?.setAttribute("aria-pressed", String(next === "dark"));
    themeBtn?.setAttribute(
      "aria-label",
      next === "dark" ? "Siang, ubah ke tema terang" : "Malam, ubah ke tema gelap"
    );
    getMotionCtrl?.()?.setTheme(next === "dark");
  };
  applyTheme(localStorage.getItem(STORAGE_KEYS.theme) || "dark");
  themeBtn?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.classList.add("theme-switching");
    localStorage.setItem(STORAGE_KEYS.theme, next);
    applyTheme(next);
    requestAnimationFrame(() => root.classList.remove("theme-switching"));
  });
}

export function initMobileMenu() {
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");
  if (!menuToggle || !primaryNav) return;

  const setOpen = (open) => {
    primaryNav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.textContent = open ? "Tutup" : "Menu";
  };
  menuToggle.addEventListener("click", () => setOpen(!primaryNav.classList.contains("is-open")));
  primaryNav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && primaryNav.classList.contains("is-open")) {
      setOpen(false);
      menuToggle.focus();
    }
  });
}

export function attachImgFallback(rootEl) {
  rootEl.querySelectorAll("img").forEach((img) => {
    const btn = img.closest(".collage-media-btn");
    const clearLoading = () => btn?.classList.remove("is-img-loading");
    if (!img.complete || img.naturalWidth === 0) {
      btn?.classList.add("is-img-loading");
    }
    img.addEventListener("load", clearLoading, { once: true });
    img.addEventListener("error", () => {
      if (img.src.includes("arch-01.svg")) {
        clearLoading();
        return;
      }
      if (!img.dataset.retried) {
        img.dataset.retried = "1";
        const base = img.getAttribute("src") || img.src;
        const sep = base.includes("?") ? "&" : "?";
        img.src = `${base}${sep}r=1`;
        return;
      }
      img.src = "./assets/photos/arch-01.svg";
      img.alt = "Gambar kenangan SI-47-04";
      clearLoading();
    });
  });
}

export function buildArchiveCardHtml(m, idx, { variant = "tile" } = {}) {
  const imgSrc = m.thumb || m.image;
  const posterSrc = m.thumb || m.poster;
  const isLazyVideo = m.type === "video" && Boolean(posterSrc);
  const loadingAttr = variant === "tile" && idx < 15 ? "eager" : "lazy";
  const videoBtnAttr = isLazyVideo ? ` data-video-src="${escapeHtml(m.videoUrl)}"` : "";
  const mediaHtml =
    m.type === "video"
      ? `
        ${
          isLazyVideo
            ? `<img class="collage-video-poster" src="${escapeHtml(posterSrc)}" width="${m.width}" height="${m.height}" alt="${escapeHtml(m.alt || m.title)}" loading="${loadingAttr}">`
            : `<video
          class="collage-video-preview"
          src="${escapeHtml(m.videoUrl)}"
          width="${m.width}"
          height="${m.height}"
          muted
          loop
          playsinline
          preload="metadata"
          aria-label="${escapeHtml(m.alt || m.title)}"
        ></video>`
        }
        <span class="video-play-overlay" aria-hidden="true">
          <span class="video-play-circle">
            <svg width="${variant === "masonry" ? 20 : 16}" height="${variant === "masonry" ? 20 : 16}" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="7 4 21 12 7 20 7 4"/>
            </svg>
          </span>
        </span>
        ${m.duration ? `<span class="video-duration">${escapeHtml(m.duration)}</span>` : ""}
      `
      : `<img src="${escapeHtml(imgSrc)}" width="${m.width}" height="${m.height}" alt="${escapeHtml(m.alt)}" loading="${loadingAttr}">`;

  if (variant === "masonry") {
    return `
      <figure class="collage-item masonry-item sz-${escapeHtml(m.size)}">
        <button type="button" class="collage-media-btn" data-ar-idx="${idx}"${videoBtnAttr} aria-label="${m.type === "video" ? "Putar video" : "Buka foto"} ${escapeHtml(m.title)}">
          ${mediaHtml}
        </button>
        <figcaption class="masonry-caption">
          <h3>${escapeHtml(m.title)}</h3>
          ${m.caption ? `<p>${escapeHtml(m.caption)}</p>` : ""}
        </figcaption>
      </figure>
    `;
  }

  const metaParts = [m.place, m.date].filter(Boolean);

  return `
    <figure class="collage-item">
      <button type="button" class="collage-media-btn" data-ar-idx="${idx}"${videoBtnAttr} aria-label="${m.type === "video" ? "Putar video" : "Buka foto"} ${escapeHtml(m.title)}">
        ${mediaHtml}
        <span class="tile-overlay" aria-hidden="true">
          <strong>${escapeHtml(m.title)}</strong>
          ${metaParts.length ? `<span>${escapeHtml(metaParts.join(" · "))}</span>` : ""}
        </span>
      </button>
    </figure>
  `;
}

export function bindHoverVideoPreviews(container) {
  if (!container) return;
  container.querySelectorAll(".collage-media-btn").forEach((btn) => {
    let video = btn.querySelector("video.collage-video-preview");
    const lazySrc = btn.dataset.videoSrc;
    if (!video && !lazySrc) return;

    let hovering = false;

    const ensureVideo = () => {
      if (video || !lazySrc) return video;
      const el = document.createElement("video");
      el.className = "collage-video-preview is-lazy";
      el.muted = true;
      el.loop = true;
      el.playsInline = true;
      el.preload = "auto";
      el.setAttribute("aria-hidden", "true");
      el.src = lazySrc;

      const markReady = () => {
        el.classList.add("is-ready");
        if (!hovering) el.pause();
      };
      el.addEventListener("loadeddata", markReady, { once: true });
      el.addEventListener("playing", markReady, { once: true });

      const posterImg = btn.querySelector("img.collage-video-poster");
      if (posterImg) {
        posterImg.insertAdjacentElement("afterend", el);
      } else {
        btn.prepend(el);
      }
      video = el;
      return video;
    };

    const startPreview = () => {
      hovering = true;
      const v = ensureVideo();
      if (!v) return;
      v.muted = true;
      btn.classList.add("is-previewing");
      v.play().catch(() => {});
    };

    const stopPreview = () => {
      hovering = false;
      btn.classList.remove("is-previewing");
      video?.pause();
    };

    btn.addEventListener("pointerenter", startPreview);
    btn.addEventListener("pointerleave", stopPreview);
    btn.addEventListener("focusin", startPreview);
    btn.addEventListener("focusout", stopPreview);
  });
}

export function initPageTransitions(getMotionCtrl) {
  const prefetched = new Set();
  const supportsNative = "onpagereveal" in window;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let navigating = false;
  let veilTimer = null;

  window.addEventListener("pageshow", () => {
    navigating = false;
    if (veilTimer) {
      window.clearTimeout(veilTimer);
      veilTimer = null;
    }
    document.documentElement.classList.remove(
      "page-leaving",
      "page-warping-out",
      "page-warping-veil",
      "page-warping-in",
      "page-warping-reveal"
    );
    getMotionCtrl?.()?.resetPageWarp?.();
  });

  const prefetchUrl = (href) => {
    try {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      if (!url.pathname.endsWith(".html") && url.pathname !== "/") return;
      const key = `${url.origin}${url.pathname}`;
      if (prefetched.has(key)) return;
      prefetched.add(key);
      const link = document.createElement("link");
      link.rel = "prefetch";
      link.href = key;
      document.head.appendChild(link);
    } catch {
      /* Ignore invalid URLs */
    }
  };

  document.addEventListener(
    "pointerenter",
    (e) => {
      const a = e.target.closest?.("a[href]");
      if (a) prefetchUrl(a.getAttribute("href"));
    },
    true
  );

  document.addEventListener("focusin", (e) => {
    const a = e.target.closest?.("a[href]");
    if (a) prefetchUrl(a.getAttribute("href"));
  });

  document.addEventListener("click", (e) => {
    if (
      navigating ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    const a = e.target.closest?.("a[href]");
    if (!a || a.target || a.hasAttribute("download")) return;
    const rawHref = a.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("#")) return;
    let url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch {
      return;
    }
    if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;

    const warpPromise = getMotionCtrl?.()?.playPageWarpOut?.(360);
    if (warpPromise) {
      e.preventDefault();
      navigating = true;
      document.documentElement.classList.add("page-warping-out");
      veilTimer = window.setTimeout(() => {
        document.documentElement.classList.add("page-warping-veil");
      }, 230);
      try {
        sessionStorage.setItem("si4704_v2_warp_in", "1");
      } catch {
        /* Ignore storage errors */
      }
      warpPromise.then(() => {
        window.location.href = url.href;
      });
      return;
    }

    if (supportsNative || reducedMotion) return;
    e.preventDefault();
    navigating = true;
    document.documentElement.classList.add("page-leaving");
    window.setTimeout(() => {
      window.location.href = url.href;
    }, 200);
  });
}

const ZOOM_STORAGE_KEY = "si4704_v2_grid_zoom";
const ZOOM_LABELS = {
  1: "Padat",
  2: "Standar",
  3: "Nyaman",
  4: "Besar"
};

export function initGridZoom(gridEl, onChange) {
  if (!gridEl) return;
  const outBtn = document.getElementById("grid-zoom-out");
  const inBtn = document.getElementById("grid-zoom-in");
  const labelEl = document.getElementById("grid-zoom-label");

  let level = Number(localStorage.getItem(ZOOM_STORAGE_KEY) || "2");
  if (!Number.isInteger(level) || level < 1 || level > 4) level = 2;

  const applyZoom = (next, persist = true) => {
    level = Math.max(1, Math.min(4, next));
    gridEl.dataset.zoom = String(level);
    if (labelEl) labelEl.textContent = ZOOM_LABELS[level];
    if (outBtn) outBtn.disabled = level <= 1;
    if (inBtn) inBtn.disabled = level >= 4;
    if (persist) localStorage.setItem(ZOOM_STORAGE_KEY, String(level));
    onChange?.(level);
  };

  applyZoom(level, false);
  outBtn?.addEventListener("click", () => applyZoom(level - 1));
  inBtn?.addEventListener("click", () => applyZoom(level + 1));
}

let toastTimer = null;
let toastHideTimer = null;

export function showToast(msg) {
  const supportsPopover = "showPopover" in HTMLElement.prototype;
  let toast = document.getElementById("share-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "share-toast";
    toast.className = "share-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    if (supportsPopover) {
      toast.popover = "manual";
    }
    document.body.appendChild(toast);
  }

  if (toastTimer) {
    window.clearTimeout(toastTimer);
    toastTimer = null;
  }
  if (toastHideTimer) {
    window.clearTimeout(toastHideTimer);
    toastHideTimer = null;
  }

  if (!supportsPopover) {
    const host = document.querySelector("dialog[open]") || document.body;
    if (toast.parentElement !== host) host.appendChild(toast);
  }

  toast.textContent = msg;
  toast.hidden = false;
  if (supportsPopover) {
    try {
      toast.hidePopover();
    } catch {
      /* Ignore if not currently open */
    }
    try {
      toast.showPopover();
    } catch {
      /* Fallback to fixed stacking if popover rejected */
    }
  }
  requestAnimationFrame(() => toast.classList.add("is-visible"));

  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toastHideTimer = window.setTimeout(() => {
      if (supportsPopover) {
        try {
          toast.hidePopover();
        } catch {
          /* Ignore */
        }
      }
      toast.hidden = true;
    }, 240);
  }, 2400);
}

export async function shareItem({ title, text, url }) {
  const shareUrl = url || window.location.href;
  const shareTitle = title || document.title;
  const shareText = text || "";

  if (navigator.share) {
    try {
      await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
      return;
    } catch (err) {
      if (err?.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(shareUrl);
    showToast("Tautan berhasil disalin!");
  } catch {
    const host = document.querySelector("dialog[open]") || document.body;
    const ta = document.createElement("textarea");
    ta.value = shareUrl;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    host.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("Tautan berhasil disalin!");
    } catch {
      showToast("Gagal menyalin tautan.");
    }
    ta.remove();
  }
}

const delayMs = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function revealGridSkeleton(
  gridEl,
  { batchSize = 15, maxMs = 1000, minMs = 240, isCurrent = () => true } = {}
) {
  if (!gridEl) return;
  const batch = [...gridEl.querySelectorAll("img")].slice(0, batchSize);
  if (!batch.length) {
    gridEl.classList.remove("is-skeleton");
    return;
  }

  batch.forEach((img) => {
    if (img.loading === "lazy") img.loading = "eager";
  });

  if (batch.every((img) => img.complete && img.naturalWidth > 0)) {
    requestAnimationFrame(() => {
      if (isCurrent()) gridEl.classList.remove("is-skeleton");
    });
    return;
  }

  const waitBatch = Promise.all(
    batch.map(
      (img) =>
        new Promise((resolve) => {
          const done = () => {
            if (img.naturalWidth > 0 && img.decode) {
              img.decode().catch(() => {}).finally(resolve);
            } else {
              resolve();
            }
          };
          if (img.complete) {
            done();
            return;
          }
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", resolve, { once: true });
        })
    )
  );

  Promise.all([Promise.race([waitBatch, delayMs(maxMs)]), delayMs(minMs)]).then(() => {
    if (isCurrent()) gridEl.classList.remove("is-skeleton");
  });
}

export function hydrateSocialLinks(socials) {
  if (!socials) return;
  document.querySelectorAll("[data-social]").forEach((el) => {
    const key = el.getAttribute("data-social");
    const info = socials[key];
    if (!info) return;
    el.setAttribute("href", info.url);
    const labelEl = el.querySelector("[data-social-label]");
    if (labelEl) labelEl.textContent = info.label;
    const handleEl = el.querySelector("[data-social-handle]");
    if (handleEl) handleEl.textContent = info.handle;
  });
}
