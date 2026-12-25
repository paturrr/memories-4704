import { shareItem } from "./shell.js";

const SWIPE_HINT_KEY = "si4704_v2_swipe_hint_seen";

export function createMediaLightbox(audioCtrl) {
  const mediaDialog = document.getElementById("media-dialog");
  const mediaStage =
    document.getElementById("media-stage") || mediaDialog?.querySelector(".media-stage");
  const frontCard = document.getElementById("media-front-card");
  const backCard = document.getElementById("media-back-card");
  const backImg = document.getElementById("media-back-img");
  const farCard = mediaStage?.querySelector(".stack-card-far");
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

  const stackCards = [frontCard, backCard, farCard].filter(Boolean);
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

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
  let flingTimer = null;
  let pendingTargetIdx = null;
  let backPreviewIndex = -1;

  const clearVideoLoadTimer = () => {
    if (videoLoadTimer) {
      window.clearTimeout(videoLoadTimer);
      videoLoadTimer = null;
    }
  };

  const clearFlingTimer = () => {
    if (flingTimer) {
      window.clearTimeout(flingTimer);
      flingTimer = null;
    }
  };

  const setStageLoading = (loading) => {
    frontCard?.classList.toggle("is-img-loading", Boolean(loading));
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

  const getItemPreviewSrc = (item) => {
    if (!item) return "./assets/photos/sem-01.svg";
    if (item.image && decodedUrls.has(item.image)) return item.image;
    return item.thumb || item.poster || item.image || "./assets/photos/sem-01.svg";
  };

  const syncBackCard = (targetDir = 1) => {
    const single = lbItems.length <= 1;
    mediaStage?.classList.toggle("is-single", single);
    if (single || !backImg) return;
    const nIdx = (lbIndex + targetDir + lbItems.length) % lbItems.length;
    const src = getItemPreviewSrc(lbItems[nIdx]);
    if (backPreviewIndex !== nIdx || backImg.getAttribute("src") !== src) {
      backPreviewIndex = nIdx;
      backImg.src = src;
    }
  };

  const resetCardsInstant = () => {
    for (const el of stackCards) {
      el.classList.add("is-instant");
      el.classList.remove("is-dragging", "is-flinging");
      el.style.transform = "";
      el.style.opacity = "";
    }
    if (frontCard) void frontCard.offsetWidth;
    for (const el of stackCards) {
      el.classList.remove("is-instant");
    }
  };

  const springCardsBack = () => {
    for (const el of stackCards) {
      el.classList.remove("is-dragging", "is-flinging", "is-instant");
      el.style.transform = "";
      el.style.opacity = "";
    }
  };

  const applyDragTransforms = (dx) => {
    const progress = Math.min(1, Math.abs(dx) / 170);
    const rot = Math.max(-18, Math.min(18, dx * 0.055));
    const dropY = Math.min(28, Math.abs(dx) * 0.085);
    const dir = dx < 0 ? 1 : -1;
    syncBackCard(dir);

    if (frontCard) {
      frontCard.classList.remove("is-flinging");
      frontCard.classList.add("is-dragging");
      frontCard.style.transform = `translate3d(${dx.toFixed(1)}px, ${dropY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      frontCard.style.opacity = Math.max(0.72, 1 - Math.abs(dx) / 560).toFixed(3);
    }
    if (backCard) {
      backCard.classList.add("is-dragging");
      backCard.style.transform = `translate3d(0, ${(7 * (1 - progress)).toFixed(1)}px, 0) scale(${(0.945 + 0.055 * progress).toFixed(4)}) rotate(${((dir > 0 ? -1.8 : 1.8) * (1 - progress)).toFixed(2)}deg)`;
      backCard.style.opacity = (0.78 + 0.22 * progress).toFixed(3);
    }
    if (farCard) {
      farCard.classList.add("is-dragging");
      farCard.style.transform = `translate3d(0, ${(14 - 7 * progress).toFixed(1)}px, 0) scale(${(0.89 + 0.055 * progress).toFixed(4)}) rotate(${(2.4 - 4.2 * progress).toFixed(2)}deg)`;
      farCard.style.opacity = (0.55 + 0.23 * progress).toFixed(3);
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

  const stopVideoPlayback = () => {
    hideVideoControls();
    if (!mediaVideo) return;
    mediaVideo.pause();
    mediaVideo.removeAttribute("src");
  };

  const renderMediaModal = (index) => {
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
      } else if (item.thumb && decodedUrls.has(item.thumb)) {
        setStageLoading(false);
        mediaImg.src = item.thumb;
        preloadPhoto(item.image).then((ok) => {
          if (ok && seq === photoSwapSeq && !mediaImg.hidden) {
            mediaImg.src = item.image;
          }
        });
      } else {
        setStageLoading(true);
        const fullPromise = preloadPhoto(item.image);
        if (item.thumb) {
          let revealed = false;
          preloadPhoto(item.thumb).then((ok) => {
            if (ok && !revealed && seq === photoSwapSeq && !mediaImg.hidden) {
              revealed = true;
              mediaImg.src = item.thumb;
              setStageLoading(false);
            }
          });
          fullPromise.then(() => {
            if (seq !== photoSwapSeq || mediaImg.hidden) return;
            mediaImg.src = item.image;
            if (!revealed) {
              revealed = true;
              setStageLoading(false);
            }
          });
        } else {
          fullPromise.then(() => {
            if (seq !== photoSwapSeq || mediaImg.hidden) return;
            mediaImg.src = item.image;
            setStageLoading(false);
          });
        }
      }
    }
  };

  const stepCard = (dir) => {
    if (lbItems.length <= 1) return;
    if (pendingTargetIdx !== null) {
      clearFlingTimer();
      renderMediaModal(pendingTargetIdx);
      resetCardsInstant();
      pendingTargetIdx = null;
    }

    const targetIdx = (lbIndex + dir + lbItems.length) % lbItems.length;
    if (reducedMotionQuery.matches) {
      renderMediaModal(targetIdx);
      resetCardsInstant();
      syncBackCard(1);
      return;
    }

    dismissSwipeHint(true);
    syncBackCard(dir);
    pendingTargetIdx = targetIdx;

    const wasDragging = frontCard?.classList.contains("is-dragging");
    for (const el of stackCards) {
      el.classList.remove("is-dragging", "is-instant");
    }
    frontCard?.classList.add("is-flinging");
    if (!wasDragging && frontCard) {
      void frontCard.offsetWidth;
    }

    const flySign = dir > 0 ? -1 : 1;
    if (frontCard) {
      frontCard.style.transform = `translate3d(${flySign * 125}%, 26px, 0) rotate(${flySign * 18}deg)`;
      frontCard.style.opacity = "0";
    }
    if (backCard) {
      backCard.style.transform = "translate3d(0, 0, 0) scale(1) rotate(0deg)";
      backCard.style.opacity = "1";
    }
    if (farCard) {
      farCard.style.transform = "translate3d(0, 7px, 0) scale(0.945) rotate(-1.8deg)";
      farCard.style.opacity = "0.78";
    }

    clearFlingTimer();
    flingTimer = window.setTimeout(() => {
      flingTimer = null;
      const idxToShow = pendingTargetIdx;
      pendingTargetIdx = null;
      if (idxToShow === null) return;
      renderMediaModal(idxToShow);
      resetCardsInstant();
      syncBackCard(1);
    }, 250);
  };

  const open = (items, index) => {
    clearFlingTimer();
    pendingTargetIdx = null;
    backPreviewIndex = -1;
    lbItems = items;
    document.documentElement.classList.add("modal-open");
    if (!mediaDialog.open) mediaDialog.showModal();
    resetCardsInstant();
    renderMediaModal(index);
    syncBackCard(1);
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
    clearFlingTimer();
    pendingTargetIdx = null;
    backPreviewIndex = -1;
    clearVideoLoadTimer();
    setStageLoading(false);
    dismissSwipeHint(false);
    stopVideoPlayback();
    resetCardsInstant();
    audioCtrl.restoreFromVideo();
  });

  /* Mobile touch drag + guard against background page scroll behind modal */
  let touchTracking = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartTime = 0;
  let touchLockedAxis = null;
  let touchLastDx = 0;

  const resetTouchState = (spring = true) => {
    touchTracking = false;
    touchLockedAxis = null;
    touchLastDx = 0;
    if (spring) springCardsBack();
  };

  mediaDialog?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) {
        resetTouchState(true);
        return;
      }
      if (!e.target.closest?.("#media-front-card") || e.target.closest?.("button, a, input, label")) {
        touchTracking = false;
        return;
      }
      const t = e.touches[0];
      touchTracking = true;
      touchStartX = t.clientX;
      touchStartY = t.clientY;
      touchStartTime = Date.now();
      touchLockedAxis = null;
      touchLastDx = 0;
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
      if (!touchTracking || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - touchStartX;
      const dy = t.clientY - touchStartY;

      if (!touchLockedAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        touchLockedAxis = Math.abs(dx) > Math.abs(dy) * 1.1 ? "x" : "y";
      }

      if (touchLockedAxis === "x" && lbItems.length > 1) {
        e.preventDefault();
        dismissSwipeHint(true);
        touchLastDx = dx;
        applyDragTransforms(dx);
      } else if (touchLockedAxis === "y") {
        if (mediaDialog.scrollHeight <= mediaDialog.clientHeight + 2) {
          e.preventDefault();
        }
      }
    },
    { passive: false }
  );

  const onTouchEnd = () => {
    if (!touchTracking) return;
    const axis = touchLockedAxis;
    const dx = touchLastDx;
    const elapsed = Date.now() - touchStartTime;
    const shouldCommit =
      axis === "x" &&
      lbItems.length > 1 &&
      (Math.abs(dx) >= 52 || (Math.abs(dx) >= 26 && elapsed < 260));

    if (shouldCommit) {
      resetTouchState(false);
      suppressVideoTapUntil = Date.now() + 350;
      stepCard(dx < 0 ? 1 : -1);
      return;
    }

    resetTouchState(true);
    if (axis === "x" && lbItems.length > 1) {
      suppressVideoTapUntil = Date.now() + 350;
    }
  };

  mediaDialog?.addEventListener("touchend", onTouchEnd, { passive: true });
  mediaDialog?.addEventListener("touchcancel", () => resetTouchState(true), { passive: true });

  /* Desktop mouse drag on photos inside card stack */
  let mouseDragging = false;
  let mouseStartX = 0;
  let mouseStartTime = 0;
  let mouseLastDx = 0;

  mediaImg?.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0 || lbItems.length <= 1) return;
    mouseDragging = true;
    mouseStartX = e.clientX;
    mouseStartTime = Date.now();
    mouseLastDx = 0;
    mediaImg.setPointerCapture?.(e.pointerId);
  });

  mediaImg?.addEventListener("pointermove", (e) => {
    if (!mouseDragging || e.pointerType !== "mouse") return;
    const dx = e.clientX - mouseStartX;
    if (Math.abs(dx) < 4 && mouseLastDx === 0) return;
    mouseLastDx = dx;
    applyDragTransforms(dx);
  });

  const endMouseDrag = () => {
    if (!mouseDragging) return;
    const dx = mouseLastDx;
    const elapsed = Date.now() - mouseStartTime;
    mouseDragging = false;
    mouseLastDx = 0;

    if (Math.abs(dx) >= 60 || (Math.abs(dx) >= 28 && elapsed < 260)) {
      stepCard(dx < 0 ? 1 : -1);
    } else if (Math.abs(dx) > 0) {
      springCardsBack();
    }
  };

  mediaImg?.addEventListener("pointerup", endMouseDrag);
  mediaImg?.addEventListener("pointercancel", endMouseDrag);

  mediaPrev?.addEventListener("click", () => stepCard(-1));
  mediaNext?.addEventListener("click", () => stepCard(1));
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
    if (e.key === "ArrowLeft") stepCard(-1);
    if (e.key === "ArrowRight") stepCard(1);
  });

  return { open };
}
