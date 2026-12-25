import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { createThreeBackdrop } from "./scene3d.js";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const lerp = (a, b, t) => a + (b - a) * t;

const DESKTOP_PATHS = [
  { x0: 44, y0: 45, x1: 62, y1: 58, rx0: 14, ry0: -16, rx1: -4, ry1: 6 },
  { x0: 56, y0: 50, x1: 36, y1: 42, rx0: -12, ry0: 16, rx1: 5, ry1: -7 },
  { x0: 46, y0: 44, x1: 64, y1: 54, rx0: 10, ry0: -14, rx1: -5, ry1: 8 },
  { x0: 54, y0: 56, x1: 36, y1: 46, rx0: -10, ry0: 14, rx1: 6, ry1: -6 },
  { x0: 44, y0: 46, x1: 62, y1: 58, rx0: 12, ry0: -12, rx1: -4, ry1: 5 },
  { x0: 50, y0: 52, x1: 50, y1: 48, rx0: 8, ry0: 8, rx1: 0, ry1: 0 }
];

const MOBILE_PATHS = [
  { x0: 50, y0: 58, x1: 54, y1: 42, rx0: 8, ry0: -8, rx1: -2, ry1: 3 },
  { x0: 50, y0: 58, x1: 46, y1: 44, rx0: -8, ry0: 8, rx1: 2, ry1: -3 },
  { x0: 50, y0: 56, x1: 54, y1: 42, rx0: 6, ry0: -6, rx1: -2, ry1: 3 },
  { x0: 50, y0: 58, x1: 46, y1: 44, rx0: -6, ry0: 6, rx1: 2, ry1: -3 },
  { x0: 50, y0: 56, x1: 52, y1: 44, rx0: 6, ry0: -6, rx1: -1, ry1: 2 },
  { x0: 50, y0: 56, x1: 50, y1: 46, rx0: 4, ry0: 4, rx1: 0, ry1: 0 }
];

const STAGE_PALETTE = [
  [40, 59, 104],  // deep indigo dusk
  [29, 105, 126], // ocean teal
  [92, 60, 94]    // twilight plum
];

const mixStageColor = (p) => {
  const seg = p < 0.5 ? 0 : 1;
  const localT = seg === 0 ? p * 2 : (p - 0.5) * 2;
  const a = STAGE_PALETTE[seg];
  const b = STAGE_PALETTE[seg + 1];
  return `rgba(${Math.round(lerp(a[0], b[0], localT))}, ${Math.round(
    lerp(a[1], b[1], localT)
  )}, ${Math.round(lerp(a[2], b[2], localT))}, 0.82)`;
};

/* Interactive 3D tilt + magnetic cursor sheen on photos, videos, and portraits */
function attach3DTilt(selector, maxDeg = 7) {
  const cleanups = [];
  document.querySelectorAll(selector).forEach((el) => {
    const rotX = gsap.quickTo(el, "rotationX", { duration: 0.45, ease: "power3.out" });
    const rotY = gsap.quickTo(el, "rotationY", { duration: 0.45, ease: "power3.out" });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / Math.max(1, r.width);
      const py = (e.clientY - r.top) / Math.max(1, r.height);
      rotX((0.5 - py) * maxDeg * 2);
      rotY((px - 0.5) * maxDeg * 2);
      el.style.setProperty("--glare-x", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--glare-y", `${(py * 100).toFixed(1)}%`);
    };

    const onLeave = () => {
      gsap.to(el, {
        rotationX: 0,
        rotationY: 0,
        duration: 0.45,
        ease: "power3.out",
        overwrite: "auto",
        clearProps: "transform"
      });
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    cleanups.push(() => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      gsap.set(el, { clearProps: "rotationX,rotationY" });
    });
  });
  return () => cleanups.forEach((fn) => fn());
}

export function initMotion() {
  const active = true;
  let arrivingFromWarp = false;
  try {
    arrivingFromWarp =
      document.documentElement.classList.contains("page-warping-in") ||
      sessionStorage.getItem("si4704_v2_warp_in") === "1";
    sessionStorage.removeItem("si4704_v2_warp_in");
  } catch {
    /* Ignore sessionStorage access errors */
  }

  let lenis = null;
  let lenisRaf = null;
  let coreCtx = null;
  let archiveCtx = null;
  let memberCtx = null;
  let tiltCleanups = [];
  let stageRatio = 0;

  const stageTrack = document.getElementById("kenangan");
  const stageEl = document.getElementById("memory-stage");
  const stageFill = document.getElementById("stage-progress-fill");
  const header = document.querySelector(".site-header");

  const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const supportsHoverTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  let pendingDark = document.documentElement.getAttribute("data-theme") === "dark";
  let threeScene = null;

  const getGlobalScrollProgress = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return clamp01(window.scrollY / maxScroll);
  };

  const bootThree = () => {
    if (threeScene) return threeScene;
    threeScene = createThreeBackdrop("webgl-bg");
    if (threeScene) {
      document.documentElement.classList.add("webgl-active");
      threeScene.setTheme(pendingDark);
      threeScene.setScrollState(getGlobalScrollProgress(), 0, stageRatio);
      threeScene.start();
    }
    return threeScene;
  };

  if (arrivingFromWarp) {
    bootThree();
  } else {
    requestAnimationFrame(() => window.setTimeout(bootThree, 0));
  }

  window.addEventListener(
    "scroll",
    () => {
      header?.classList.toggle("is-scrolled", window.scrollY > 36);
      if (!lenis && threeScene) {
        threeScene.setScrollState(getGlobalScrollProgress(), 0, stageRatio);
      }
    },
    { passive: true }
  );

  const updateShowcaseCards = (progress) => {
    if (!stageEl) return;
    stageRatio = progress > 0.01 && progress < 0.99 ? 1 : 0;
    stageEl.style.backgroundColor = mixStageColor(progress);
    if (stageFill) stageFill.style.transform = `scaleX(${progress.toFixed(3)})`;

    const cards = document.querySelectorAll("#stage-photos .stage-card");
    const paths = window.innerWidth <= 680 ? MOBILE_PATHS : DESKTOP_PATHS;
    const n = cards.length;
    const win = Math.min(0.32, 2.5 / (n + 1.5));

    cards.forEach((card, i) => {
      const s = paths[i % paths.length];
      const start = n > 1 ? (i / (n - 1)) * (1 - win) : 0;
      const end = start + win;
      const span = Math.max(0.01, end - start);
      const local = clamp01((progress - start) / span);

      let opacity = 0;
      if (local > 0 && local < 0.22) opacity = local / 0.22;
      else if (local >= 0.22 && local <= 0.72) opacity = 1;
      else if (local > 0.72 && local < 1) opacity = (1 - local) / 0.28;

      const eased = 1 - Math.pow(1 - local, 1.75);
      const scale = lerp(0.36, 1.18, eased);
      const zPx = lerp(-460, 140, eased);
      const x = lerp(s.x0, s.x1, local);
      const y = lerp(s.y0, s.y1, local);
      const rx = lerp(s.rx0, s.rx1, eased);
      const ry = lerp(s.ry0, s.ry1, eased);
      const blur =
        local < 0.2 ? lerp(4.5, 0, local / 0.2) : local > 0.76 ? lerp(0, 3.5, (local - 0.76) / 0.24) : 0;

      card.style.visibility = opacity > 0.01 ? "visible" : "hidden";
      card.style.left = `${x.toFixed(2)}%`;
      card.style.top = `${y.toFixed(2)}%`;
      card.style.opacity = opacity.toFixed(3);
      card.style.transform = `translate3d(-50%, -50%, ${zPx.toFixed(0)}px) scale(${scale.toFixed(
        3
      )}) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
      card.style.filter = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : "none";
      card.style.zIndex = String(1 + i);
      card.classList.toggle("is-interactive", opacity > 0.35);
    });
  };

  const clearTilts = () => {
    tiltCleanups.forEach((fn) => fn());
    tiltCleanups = [];
  };

  const startLenis = () => {
    if (lenis || isCoarsePointer) return;
    lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      prevent: () => Boolean(document.querySelector("dialog[open]"))
    });
    lenis.on("scroll", (e) => {
      ScrollTrigger.update();
      threeScene?.setScrollState(getGlobalScrollProgress(), e.velocity || 0, stageRatio);
    });
    lenisRaf = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(lenisRaf);
    gsap.ticker.lagSmoothing(0);
  };

  const stopLenis = () => {
    if (lenisRaf) gsap.ticker.remove(lenisRaf);
    lenisRaf = null;
    lenis?.destroy();
    lenis = null;
  };

  const buildArchiveTriggers = (immediate = false, skipReveal = false) => {
    archiveCtx?.revert();
    if (!active || skipReveal) return;
    archiveCtx = gsap.context(() => {
      const items = gsap.utils.toArray(".collage-item");
      if (!items.length) return;
      if (immediate) {
        gsap.fromTo(
          items,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.4,
            stagger: { amount: 0.25 },
            ease: "power2.out",
            overwrite: "auto",
            clearProps: "transform,opacity"
          }
        );
      } else {
        ScrollTrigger.batch(".collage-item", {
          start: "top 95%",
          once: true,
          onEnter: (batch) =>
            gsap.fromTo(
              batch,
              { y: 18, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.45,
                stagger: 0.035,
                ease: "power2.out",
                overwrite: "auto",
                clearProps: "transform,opacity"
              }
            )
        });
      }
    });
  };

  const buildMemberTriggers = (immediate = false) => {
    memberCtx?.revert();
    if (!active) return;
    memberCtx = gsap.context(() => {
      const bubbles = gsap.utils.toArray(".member-bubble");
      if (!bubbles.length) return;
      if (immediate) {
        gsap.fromTo(
          bubbles,
          { scale: 0.88, y: 18, opacity: 0 },
          {
            scale: 1,
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: { amount: 0.35, from: "start" },
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform,opacity"
          }
        );
        return;
      }
      gsap.fromTo(
        bubbles,
        { scale: 0.84, y: 24, opacity: 0 },
        {
          scale: 1,
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: { amount: 0.55, from: "start" },
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "#members-constellation",
            start: "top 88%",
            once: true
          }
        }
      );
    });
  };

  const buildCoreTriggers = () => {
    coreCtx?.revert();
    if (!active) return;

    coreCtx = gsap.context(() => {
      /* 1. Hero kinetic entrance (skip when arriving via warp-zoom to avoid double bounce) */
      if (!arrivingFromWarp) {
        if (document.querySelector("#hero-content")) {
          gsap.from("#hero-content > *", {
            y: 30,
            opacity: 0,
            duration: 1.0,
            stagger: 0.09,
            ease: "expo.out",
            clearProps: "transform,opacity"
          });
        }

        if (document.querySelector("#gallery-hero-content")) {
          gsap.from("#gallery-hero-content > *", {
            y: 24,
            opacity: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "transform,opacity"
          });
        }

        if (document.querySelector("#community-hero-content")) {
          gsap.from("#community-hero-content > *", {
            y: 24,
            opacity: 0,
            duration: 0.85,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "transform,opacity"
          });
        }
      }

      /* 2. Kenangan 3D depth-tunnel scrub */
      if (stageTrack) {
        ScrollTrigger.create({
          trigger: stageTrack,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (self) => updateShowcaseCards(self.progress),
          onRefresh: (self) => updateShowcaseCards(self.progress),
          onLeave: () => {
            stageRatio = 0;
          },
          onLeaveBack: () => {
            stageRatio = 0;
          }
        });
      }

      /* 3. Linimasa 3D unmask & small-to-full scale + copy parallax */
      gsap.utils.toArray(".tl-chapter").forEach((chapter, i) => {
        const media = chapter.querySelector(".tl-media-btn");
        const copy = chapter.querySelector(".tl-copy");

        if (media) {
          gsap.fromTo(
            media,
            {
              scale: 0.7,
              rotationY: i % 2 === 0 ? -9 : 9,
              rotationX: 6,
              opacity: 0.25,
              clipPath: "inset(10% 8% round 28px)"
            },
            {
              scale: 1,
              rotationY: 0,
              rotationX: 0,
              opacity: 1,
              clipPath: "inset(0% 0% round 16px)",
              ease: "none",
              scrollTrigger: {
                trigger: chapter,
                start: "top 92%",
                end: "center 52%",
                scrub: 0.65
              }
            }
          );
        }

        if (copy) {
          gsap.fromTo(
            copy,
            { y: 50, opacity: 0.2 },
            {
              y: -14,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: chapter,
                start: "top 88%",
                end: "center 48%",
                scrub: 0.65
              }
            }
          );
        }
      });

      /* 5. Pesan staggered wave reveal */
      gsap.utils.toArray(".note-float").forEach((note, idx) => {
        gsap.from(note, {
          y: 42,
          x: idx % 2 === 0 ? -24 : 24,
          scale: 0.95,
          opacity: 0,
          duration: 1.0,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: note,
            start: "top 88%",
            once: true
          }
        });
      });

      /* 7. Penutup atmospheric bloom */
      if (document.querySelector("#closing-stage")) {
        gsap.from("#closing-stage > *", {
          y: 34,
          scale: 0.94,
          opacity: 0,
          duration: 0.95,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: "#closing-stage",
            start: "top 82%",
            once: true
          }
        });
      }
    });

    if (supportsHoverTilt) {
      tiltCleanups.push(attach3DTilt(".tl-media-btn", 5));
    }
  };

  const initExperience = (skipArchiveReveal = false) => {
    stageTrack?.classList.add("motion-enabled");
    clearTilts();
    startLenis();
    threeScene?.start();
    buildCoreTriggers();
    buildArchiveTriggers(false, skipArchiveReveal);
    buildMemberTriggers(false);
    ScrollTrigger.refresh();
    threeScene?.setScrollState(getGlobalScrollProgress(), 0, stageRatio);
  };

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href");
    if (!id || id.length < 2) return;
    if (id === "#top") {
      e.preventDefault();
      if (lenis) lenis.scrollTo(0, { duration: 1.1 });
      else window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const target = document.querySelector(id);
    if (!target) return;
    if (lenis) {
      e.preventDefault();
      lenis.scrollTo(target, { offset: -20 });
    }
  });

  initExperience(arrivingFromWarp);

  if (arrivingFromWarp) {
    if (active && threeScene) {
      threeScene.playWarpIn(340);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          document.documentElement.classList.add("page-warping-reveal");
          document.documentElement.classList.remove("page-warping-in");
          window.setTimeout(() => {
            document.documentElement.classList.remove("page-warping-reveal");
          }, 320);
        });
      });
    } else {
      document.documentElement.classList.remove("page-warping-in", "page-warping-reveal");
    }
    arrivingFromWarp = false;
  }

  /* Cinematic Auto-Scroll Story Mode (Hero -> Kenangan -> ... -> Closing, stopping before footer) */
  let storyRaf = null;
  let storyActive = false;
  let storyLastTs = 0;
  let storyOnStop = null;
  let storyListenersBound = false;
  let storyGraceTimer = null;
  let storyNoticeTimer = null;
  let storyNoticeHideTimer = null;

  const storyNotice = document.getElementById("story-notice");

  const showStoryNotice = (text) => {
    if (!storyNotice) return;
    if (storyNoticeTimer) window.clearTimeout(storyNoticeTimer);
    if (storyNoticeHideTimer) window.clearTimeout(storyNoticeHideTimer);
    storyNotice.textContent = text;
    storyNotice.hidden = false;
    requestAnimationFrame(() => storyNotice.classList.add("is-visible"));
    storyNoticeTimer = window.setTimeout(() => {
      storyNotice.classList.remove("is-visible");
      storyNoticeHideTimer = window.setTimeout(() => {
        storyNotice.hidden = true;
      }, 260);
    }, 2400);
  };

  const getStoryTargetY = () => {
    const closingStage = document.getElementById("closing-stage");
    const footer = document.querySelector(".site-footer");
    if (!closingStage) {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    const stageRect = closingStage.getBoundingClientRect();
    const stageTop = stageRect.top + window.scrollY;
    const idealY = stageTop - Math.max(84, (window.innerHeight - stageRect.height) * 0.45);
    if (footer) {
      const footerTop = footer.getBoundingClientRect().top + window.scrollY;
      const beforeFooterY = Math.max(0, footerTop - window.innerHeight - 8);
      return Math.max(0, Math.min(idealY, beforeFooterY));
    }
    return Math.max(0, idealY);
  };

  const getStorySpeed = (y, targetY) => {
    const remaining = targetY - y;
    const kenanganTop = stageTrack ? stageTrack.offsetTop : 0;
    const kenanganEnd = stageTrack ? kenanganTop + stageTrack.offsetHeight : 0;
    const linimasaEl = document.getElementById("linimasa");
    const linimasaEnd = linimasaEl ? linimasaEl.offsetTop + linimasaEl.offsetHeight : 0;

    let baseSpeed = 130;
    if (stageTrack && y < kenanganTop - 40) {
      baseSpeed = 220;
    } else if (stageTrack && y < kenanganEnd) {
      baseSpeed = 95;
    } else if (linimasaEl && y < linimasaEnd) {
      baseSpeed = 105;
    }

    if (remaining < 550) {
      const t = clamp01(remaining / 550);
      return Math.max(28, baseSpeed * (0.22 + 0.78 * Math.pow(t, 0.7)));
    }
    return baseSpeed;
  };

  const onStoryWheel = () => stopStoryScroll("cancel");
  const onStoryTouch = () => stopStoryScroll("cancel");
  const onStoryKey = (e) => {
    if (
      e.key === "Escape" ||
      e.key === " " ||
      e.key === "ArrowUp" ||
      e.key === "ArrowDown" ||
      e.key === "PageUp" ||
      e.key === "PageDown" ||
      e.key === "Home" ||
      e.key === "End"
    ) {
      stopStoryScroll("cancel");
    }
  };
  const onStoryClickOutside = (e) => {
    if (e.target.closest?.("a[href], button")) {
      stopStoryScroll("cancel");
    }
  };

  const unbindStoryListeners = () => {
    if (!storyListenersBound) return;
    storyListenersBound = false;
    window.removeEventListener("wheel", onStoryWheel, true);
    window.removeEventListener("touchstart", onStoryTouch, true);
    window.removeEventListener("keydown", onStoryKey, true);
    document.removeEventListener("click", onStoryClickOutside, true);
  };

  const bindStoryListeners = () => {
    if (storyListenersBound) return;
    storyListenersBound = true;
    window.addEventListener("wheel", onStoryWheel, { passive: true, capture: true });
    window.addEventListener("touchstart", onStoryTouch, { passive: true, capture: true });
    window.addEventListener("keydown", onStoryKey, true);
    document.addEventListener("click", onStoryClickOutside, true);
  };

  function stopStoryScroll(reason = "silent") {
    if (!storyActive) return;
    storyActive = false;
    if (storyRaf) {
      cancelAnimationFrame(storyRaf);
      storyRaf = null;
    }
    if (storyGraceTimer) {
      clearTimeout(storyGraceTimer);
      storyGraceTimer = null;
    }
    unbindStoryListeners();
    document.documentElement.classList.remove("story-scrolling");
    const cb = storyOnStop;
    storyOnStop = null;
    cb?.();
    if (reason === "done") {
      showStoryNotice("Sampai di akhir cerita");
    } else if (reason === "cancel") {
      showStoryNotice("Gulir otomatis berhenti");
    }
  }

  const startStoryScroll = ({ onStart, onStop } = {}) => {
    if (storyActive) stopStoryScroll("silent");
    const initialTarget = getStoryTargetY();
    if (window.scrollY >= initialTarget - 4) {
      onStop?.();
      return;
    }

    storyActive = true;
    storyLastTs = 0;
    storyOnStop = onStop || null;
    document.documentElement.classList.add("story-scrolling");
    if (storyNotice) {
      storyNotice.classList.remove("is-visible");
      storyNotice.hidden = true;
    }
    onStart?.();

    storyGraceTimer = window.setTimeout(() => {
      if (storyActive) bindStoryListeners();
    }, 180);

    const step = (ts) => {
      if (!storyActive) return;
      const dt = storyLastTs ? Math.min(0.05, (ts - storyLastTs) / 1000) : 0.016;
      storyLastTs = ts;

      const currentY = window.scrollY;
      const targetY = getStoryTargetY();
      const remaining = targetY - currentY;

      if (remaining <= 1.5) {
        if (lenis) lenis.scrollTo(targetY, { immediate: true, force: true });
        else window.scrollTo(0, targetY);
        ScrollTrigger.update();
        threeScene?.setScrollState(getGlobalScrollProgress(), 0, stageRatio);
        stopStoryScroll("done");
        return;
      }

      const speed = getStorySpeed(currentY, targetY);
      const nextY = Math.min(targetY, currentY + speed * dt);

      if (lenis) {
        lenis.scrollTo(nextY, { immediate: true, force: true });
      } else {
        window.scrollTo(0, nextY);
      }
      ScrollTrigger.update();
      threeScene?.setScrollState(getGlobalScrollProgress(), speed * 0.04, stageRatio);

      storyRaf = requestAnimationFrame(step);
    };

    storyRaf = requestAnimationFrame(step);
  };

  return {
    setTheme(isDark) {
      pendingDark = Boolean(isDark);
      threeScene?.setTheme(pendingDark);
    },
    refreshArchive() {
      buildArchiveTriggers(true);
      if (active) ScrollTrigger.refresh();
    },
    refreshMembers() {
      buildMemberTriggers(true);
      if (active) ScrollTrigger.refresh();
    },
    refreshLayout() {
      if (active) ScrollTrigger.refresh();
    },
    playPageWarpOut(durationMs = 360) {
      stopStoryScroll();
      const scene = bootThree();
      if (!active || !scene) return null;
      return scene.playWarpOut(durationMs);
    },
    playPageWarpIn(durationMs = 340) {
      if (!active || !threeScene) return;
      threeScene.playWarpIn(durationMs);
    },
    resetPageWarp() {
      threeScene?.resetWarp?.();
    },
    startStoryScroll,
    stopStoryScroll,
    isStoryScrolling: () => storyActive
  };
}
