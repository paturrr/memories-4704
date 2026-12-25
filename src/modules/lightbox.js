import { shareItem } from "./shell.js";

const SWIPE_HINT_KEY = "si4704_v2_swipe_hint_seen";

export function createMediaLightbox(audioCtrl) {
  const mediaDialog = document.getElementById("media-dialog");
  const mediaStage = mediaDialog?.querySelector(".media-stage");
  const mediaSwipeHint = document.getElementById("media-swipe-hint");
  const mediaCounter = document.getElementById("media-counter");
  const mediaShare = document.getElementById("media-share");
  const mediaImg = document.getElementById("media-img");
  const mediaVideoWrap = document.getElementById("media-video-wrap");
  const mediaVideo = document.getElementById("media-video");
  const videoFallback = document.getElementById("video-fallback");
  const videoFallbackMsg = document.getElementById("video-fallback-msg");
  const videoFileInput = document.getElementById("video-file-input");
  const mediaTitle = document.getElementById("media-dialog-title");
  const mediaCaption = document.getElementById("media-caption");
  const mediaMeta = document.getElementById("media-meta");
  const mediaPrev = document.getElementById("media-prev");
  const mediaNext = document.getElementById("media-next");

  let lbItems = [];
  let lbIndex = 0;
  let localVideoUrl = null;
  let controlsTimer = null;
  let suppressVideoTapUntil = 0;
  let swipeHintTimer = null;
  let swipeHintFadeTimer = null;
  const decodedUrls = new Set();
  const preloadInflight = new Map();
  let photoSwapSeq = 0;
  let videoLoadTimer = null;

  const clearVideoLoadTimer = () => {
    if (videoLoadTimer) {
      window.clearTimeout(videoLoadTimer);
      videoLoadTimer = null;
    }
  };

  const setStageLoading = (loading) => {
    if (!mediaStage) return;
    if (loading) {
      const rect = mediaStage.getBoundingClientRect();
      if (rect.height > 120) {
        mediaStage.style.setProperty("--stage-h", `${Math.round(rect.height)}px`);
      }
      mediaStage.classList.add("is-img-loading");
    } else {
      mediaStage.classList.remove("is-img-loading");
      mediaStage.style.removeProperty("--stage-h");
    }
  };

  const preloadPhoto = (url) => {
    if (!url) return Promise.resolve(false);
    if (decodedUrls.has(url)) return Promise.resolve(true);
    if (preloadInflight.has(url)) return preloadInflight.get(url);

    const p = new Promise((resolve) => {
      const probe = new Image();
      probe.decoding = "async";
      const done = (ok) => {
        preloadInflight.delete(url);
        if (ok) decodedUrls.add(url);
        resolve(ok);
      };
      probe.onload = () => {
        if (probe.decode) {
          probe.decode().catch(() => {}).finally(() => done(true));
        } else {
          done(true);
        }
      };
      probe.onerror = () => done(false);
      probe.src = url;
    });
    preloadInflight.set(url, p);
    return p;
  };

  const preloadNeighbors = (centerIdx) => {
    if (lbItems.length <= 1) return;
    const offsets = [1, -1, 2, -2];
    for (const off of offsets) {
      const it = lbItems[(centerIdx + off + lbItems.length) % lbItems.length];
      if (!it || it.type === "video") continue;
      if (it.thumb) preloadPhoto(it.thumb);
      if (it.image) preloadPhoto(it.image);
    }
  };

  const dismissSwipeHint = (markSeen = true) => {
    if (swipeHintTimer) {
      window.clearTimeout(swipeHintTimer);
      swipeHintTimer = null;
    }
    if (swipeHintFadeTimer) {
      window.clearTimeout(swipeHintFadeTimer);
      swipeHintFadeTimer = null;
    }
    if (markSeen) {
      try {
        localStorage.setItem(SWIPE_HINT_KEY, "1");
      } catch {
        /* Ignore storage errors */
      }
    }
    if (!mediaSwipeHint) return;
    mediaSwipeHint.classList.remove("is-visible");
    swipeHintFadeTimer = window.setTimeout(() => {
      mediaSwipeHint.hidden = true;
    }, 240);
  };

  const maybeShowSwipeHint = () => {
    if (!mediaSwipeHint || lbItems.length <= 1) return;
    const isMobileLike =
      window.innerWidth <= 640 || window.matchMedia("(hover: none)").matches;
    if (!isMobileLike) return;
    try {
      if (localStorage.getItem(SWIPE_HINT_KEY) === "1") return;
      localStorage.setItem(SWIPE_HINT_KEY, "1");
    } catch {
      /* Ignore storage errors */
    }
    if (swipeHintTimer) window.clearTimeout(swipeHintTimer);
    if (swipeHintFadeTimer) window.clearTimeout(swipeHintFadeTimer);
    mediaSwipeHint.hidden = false;
    requestAnimationFrame(() => mediaSwipeHint.classList.add("is-visible"));
    swipeHintTimer = window.setTimeout(() => dismissSwipeHint(true), 3600);
  };

  const hideVideoControls = () => {
    if (controlsTimer) {
      window.clearTimeout(controlsTimer);
      controlsTimer = null;
    }
    if (mediaVideo) mediaVideo.controls = false;
  };

  const scheduleHideControls = (ms = 3200) => {
    if (controlsTimer) {
      window.clearTimeout(controlsTimer);
      controlsTimer = null;
    }
    if (!mediaVideo || mediaVideo.paused || mediaVideo.ended) return;
    controlsTimer = window.setTimeout(() => {
      if (mediaVideo && !mediaVideo.paused && !mediaVideo.ended) {
        mediaVideo.controls = false;
      }
      controlsTimer = null;
    }, ms);
  };

  const revealVideoControls = () => {
    if (!mediaVideo) return;
    mediaVideo.controls = true;
    scheduleHideControls(3200);
  };

  const resetStageStyle = () => {
    if (!mediaStage) return;
    mediaStage.classList.remove("is-dragging");
    mediaStage.style.transform = "";
    mediaStage.style.opacity = "";
  };

  const stopVideoPlayback = () => {
    hideVideoControls();
    if (!mediaVideo) return;
    mediaVideo.pause();
    mediaVideo.removeAttribute("src");
  };

  const animateSlideIn = (dir) => {
    if (!mediaStage) return;
    if (!dir) {
      resetStageStyle();
      return;
    }
    mediaStage.classList.add("is-dragging");
    mediaStage.style.transform = `translate3d(${dir * 44}px, 0, 0)`;
    mediaStage.style.opacity = "0.25";
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        mediaStage.classList.remove("is-dragging");
        mediaStage.style.transform = "";
        mediaStage.style.opacity = "";
      });
    });
  };

  const renderMediaModal = (index, dir = 0) => {
    if (!lbItems.length) return;
    lbIndex = (index + lbItems.length) % lbItems.length;
    const item = lbItems[lbIndex];

    photoSwapSeq++;
    clearVideoLoadTimer();
    stopVideoPlayback();
    if (videoFallback) videoFallback.hidden = true;

    mediaCounter.textContent = `${lbIndex + 1} / ${lbItems.length}`;
    mediaTitle.textContent = item.title;
    mediaCaption.textContent = item.caption || "";
    mediaMeta.textContent = item.meta || "";

    if (item.type === "video") {
      mediaImg.hidden = true;
      mediaVideoWrap.hidden = false;
      mediaVideo.hidden = false;
      mediaVideo.controls = false;
      mediaVideo.poster = item.poster || "";
      mediaVideo.muted = false;
      mediaVideo.volume = 1;
      mediaVideo.currentTime = 0;
      setStageLoading(true);
      resetStageStyle();
      videoLoadTimer = window.setTimeout(() => setStageLoading(false), 2200);
      mediaVideo.src = item.videoUrl || "";
      mediaVideo.play().catch(() => {
        mediaVideo.muted = true;
        mediaVideo.play().catch(() => {
          mediaVideo.controls = true;
          clearVideoLoadTimer();
          setStageLoading(false);
        });
      });
    } else {
      const seq = photoSwapSeq;
      audioCtrl.restoreFromVideo();
      mediaVideoWrap.hidden = true;
      mediaImg.hidden = false;
      mediaImg.alt = item.alt || item.title;
      mediaImg.decoding = "async";
      preloadNeighbors(lbIndex);

      if (decodedUrls.has(item.image)) {
        setStageLoading(false);
        mediaImg.src = item.image;
        animateSlideIn(dir);
      } else if (item.thumb && decodedUrls.has(item.thumb)) {
        setStageLoading(false);
        mediaImg.src = item.thumb;
        animateSlideIn(dir);
        preloadPhoto(item.image).then((ok) => {
          if (ok && seq === photoSwapSeq && !mediaImg.hidden) {
            mediaImg.src = item.image;
          }
        });
      } else {
        setStageLoading(true);
        resetStageStyle();
        const fullPromise = preloadPhoto(item.image);
        if (item.thumb) {
          let revealed = false;
          preloadPhoto(item.thumb).then((ok) => {
            if (ok && !revealed && seq === photoSwapSeq && !mediaImg.hidden) {
              revealed = true;
              mediaImg.src = item.thumb;
              setStageLoading(false);
              animateSlideIn(dir);
            }
          });
          fullPromise.then(() => {
            if (seq !== photoSwapSeq || mediaImg.hidden) return;
            mediaImg.src = item.image;
            if (!revealed) {
              revealed = true;
              setStageLoading(false);
              animateSlideIn(dir);
            }
          });
        } else {
          fullPromise.then(() => {
            if (seq !== photoSwapSeq || mediaImg.hidden) return;
            mediaImg.src = item.image;
            setStageLoading(false);
            animateSlideIn(dir);
          });
        }
      }
    }
  };

  const open = (items, index) => {
    lbItems = items;
    document.documentElement.classList.add("modal-open");
    if (!mediaDialog.open) mediaDialog.showModal();
    renderMediaModal(index, 0);
    maybeShowSwipeHint();
  };

  mediaVideo?.addEventListener("click", (e) => {
    if (Date.now() < suppressVideoTapUntil) {
      e.preventDefault();
      return;
    }
    if (!mediaVideo.controls) {
      e.preventDefault();
      revealVideoControls();
      return;
    }
    scheduleHideControls(3200);
  });

  const onVideoReady = () => {
    clearVideoLoadTimer();
    setStageLoading(false);
  };
  mediaVideo?.addEventListener("loadeddata", onVideoReady);
  mediaVideo?.addEventListener("canplay", onVideoReady);
  mediaVideo?.addEventListener("playing", onVideoReady);

  mediaVideo?.addEventListener("play", () => {
    audioCtrl.duckForVideo();
    if (mediaVideo.controls) scheduleHideControls(3200);
  });

  mediaVideo?.addEventListener("pause", () => {
    audioCtrl.restoreFromVideo();
    if (controlsTimer) {
      window.clearTimeout(controlsTimer);
      controlsTimer = null;
    }
  });

  mediaVideo?.addEventListener("ended", () => {
    audioCtrl.restoreFromVideo();
    if (controlsTimer) {
      window.clearTimeout(controlsTimer);
      controlsTimer = null;
    }
  });

  mediaVideo?.addEventListener("seeking", () => {
    if (mediaVideo.controls) scheduleHideControls(3200);
  });

  mediaVideo?.addEventListener("volumechange", () => {
    if (mediaVideo.controls) scheduleHideControls(3200);
  });

  mediaVideo?.addEventListener("error", () => {
    if (mediaVideoWrap.hidden || !mediaVideo.getAttribute("src")) return;
    clearVideoLoadTimer();
    setStageLoading(false);
    hideVideoControls();
    mediaVideo.hidden = true;
    audioCtrl.restoreFromVideo();
    if (videoFallback) {
      videoFallback.hidden = false;
      videoFallbackMsg.textContent = "Klip video tidak dapat dimuat saat ini.";
    }
  });

  videoFileInput?.addEventListener("change", () => {
    const file = videoFileInput.files?.[0];
    if (!file || !file.type.startsWith("video/")) return;
    if (localVideoUrl) URL.revokeObjectURL(localVideoUrl);
    localVideoUrl = URL.createObjectURL(file);
    if (videoFallback) videoFallback.hidden = true;
    mediaVideo.hidden = false;
    mediaVideo.controls = false;
    mediaVideo.muted = false;
    mediaVideo.src = localVideoUrl;
    mediaVideo.play().catch(() => {
      mediaVideo.controls = true;
    });
  });

  mediaDialog?.addEventListener("close", () => {
    document.documentElement.classList.remove("modal-open");
    photoSwapSeq++;
    clearVideoLoadTimer();
    setStageLoading(false);
    dismissSwipeHint(false);
    stopVideoPlayback();
    resetStageStyle();
    audioCtrl.restoreFromVideo();
  });

  /* Touch swipe left/right + guard against background page scroll behind modal */
  let tracking = false;
  let startX = 0;
  let startY = 0;
  let startTime = 0;
  let lockedAxis = null;
  let lastDx = 0;

  const resetSwipe = () => {
    tracking = false;
    lockedAxis = null;
    lastDx = 0;
    resetStageStyle();
  };

  mediaDialog?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) {
        resetSwipe();
        return;
      }
      if (!e.target.closest?.(".dialog-shell") || e.target.closest?.("button, a, input, label")) {
        tracking = false;
        return;
      }
      const t = e.touches[0];
      tracking = true;
      startX = t.clientX;
      startY = t.clientY;
      startTime = Date.now();
      lockedAxis = null;
      lastDx = 0;
    },
    { passive: true }
  );

  mediaDialog?.addEventListener(
    "touchmove",
    (e) => {
      if (!e.target.closest?.(".dialog-shell")) {
        e.preventDefault();
        return;
      }
      if (!tracking || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - startX;
      const dy = t.clientY - startY;

      if (!lockedAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.1 ? "x" : "y";
      }

      if (lockedAxis === "x" && lbItems.length > 1) {
        e.preventDefault();
        dismissSwipeHint(true);
        lastDx = dx;
        if (mediaStage) {
          mediaStage.classList.add("is-dragging");
          mediaStage.style.transform = `translate3d(${Math.max(-140, Math.min(140, dx * 0.42))}px, 0, 0)`;
          mediaStage.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 480));
        }
      } else if (lockedAxis === "y" || !e.target.closest?.(".dialog-shell")) {
        if (
          mediaDialog.scrollHeight <= mediaDialog.clientHeight + 2 ||
          !e.target.closest?.(".dialog-shell")
        ) {
          e.preventDefault();
        }
      }
    },
    { passive: false }
  );

  const onTouchEnd = () => {
    if (!tracking) return;
    const axis = lockedAxis;
    const dx = lastDx;
    const elapsed = Date.now() - startTime;
    const shouldCommit =
      axis === "x" &&
      lbItems.length > 1 &&
      (Math.abs(dx) >= 48 || (Math.abs(dx) >= 24 && elapsed < 260));

    if (shouldCommit) {
      tracking = false;
      lockedAxis = null;
      lastDx = 0;
      suppressVideoTapUntil = Date.now() + 350;
      if (dx < 0) renderMediaModal(lbIndex + 1, 1);
      else renderMediaModal(lbIndex - 1, -1);
      return;
    }

    resetSwipe();
    if (axis === "x" && lbItems.length > 1) {
      suppressVideoTapUntil = Date.now() + 350;
    }
  };

  mediaDialog?.addEventListener("touchend", onTouchEnd, { passive: true });
  mediaDialog?.addEventListener("touchcancel", resetSwipe, { passive: true });

  mediaPrev?.addEventListener("click", () => renderMediaModal(lbIndex - 1, -1));
  mediaNext?.addEventListener("click", () => renderMediaModal(lbIndex + 1, 1));
  mediaShare?.addEventListener("click", () => {
    const item = lbItems[lbIndex];
    if (!item) return;
    const shareUrl = item.id && String(item.id).startsWith("ar-")
      ? new URL(`./s/${encodeURIComponent(item.id)}`, window.location.href).href
      : window.location.href;
    shareItem({
      title: `${item.title} · SI-47-04`,
      text: item.caption || item.meta || "Kenangan kelas SI-47-04",
      url: shareUrl
    });
  });
  mediaDialog?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") renderMediaModal(lbIndex - 1, -1);
    if (e.key === "ArrowRight") renderMediaModal(lbIndex + 1, 1);
  });

  return { open };
}
