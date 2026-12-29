(() => {
  const body = document.body;
  if (!body.classList.contains("video-archive-page") && !body.classList.contains("video-detail-page")) return;

  const pageThemes = {
    "video-works.html": {
      theme: "archive",
      label: "VIDEO WORKS / SCREENING ARCHIVE",
    },
    "video-xianglian.html": {
      theme: "xianglian",
      label: "相恋 / LIVE ACTION",
    },
    "video-white-door.html": {
      theme: "white-door",
      label: "白门 / AI CINEMA",
    },
    "video-red-long-march.html": {
      theme: "red-march",
      label: "红色长征 / AI CINEMA",
    },
    "video-hutong-culture.html": {
      theme: "hutong",
      label: "胡同文化 / MOTION DESIGN",
    },
    "video-packy-studio.html": {
      theme: "packy",
      label: "PACKY STUDIO / MOTION DESIGN",
    },
  };

  const overlay = document.createElement("div");
  overlay.className = "video-transition";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <div class="video-transition__mark">
      <span>CHAPTER 03 / 04</span>
      <b>VIDEO WORKS</b>
      <i></i>
      <small data-transition-label>ENTERING SCREENING</small>
    </div>
  `;
  document.body.appendChild(overlay);
  const overlayLabel = overlay.querySelector("[data-transition-label]");

  const readTransitionState = () => {
    if (!window.name.startsWith("video-ui:")) return null;
    try {
      const state = JSON.parse(window.name.slice("video-ui:".length));
      window.name = "";
      return state?.videoTransition || null;
    } catch {
      window.name = "";
      return null;
    }
  };

  const incomingTransition = readTransitionState();
  if (incomingTransition) {
    overlay.dataset.targetTheme = incomingTransition.theme || "archive";
    if (overlayLabel) overlayLabel.textContent = incomingTransition.label || "ENTERING SCREENING";
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.remove("is-active");
        window.setTimeout(() => overlay.setAttribute("aria-hidden", "true"), 460);
      });
    });
  }

  const listPage = body.classList.contains("video-archive-page");
  const storageKeys = {
    scroll: "videoWorksScrollY",
    returnPending: "videoReturnPending",
  };
  const safeStorage = {
    get(key) {
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        // Query parameters below remain the offline fallback.
      }
    },
    remove(key) {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // Ignore storage restrictions on file URLs.
      }
    },
  };

  const scrollInstantly = (top) => {
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, top);
    requestAnimationFrame(() => {
      root.style.scrollBehavior = previous;
    });
  };

  if (listPage) {
    const params = new URL(window.location.href).searchParams;
    const initialReturn = params.get("return") === "1";
    const queryScroll = Number(params.get("scroll"));
    const savedScroll = Number(safeStorage.get(storageKeys.scroll));
    const restoreTarget = initialReturn && Number.isFinite(queryScroll)
      ? queryScroll
      : safeStorage.get(storageKeys.returnPending) === "1" && Number.isFinite(savedScroll)
        ? savedScroll
        : null;

    if (restoreTarget !== null) {
      const restore = () => scrollInstantly(Math.max(0, restoreTarget));
      requestAnimationFrame(() => {
        restore();
        requestAnimationFrame(restore);
        window.setTimeout(() => {
          restore();
          safeStorage.remove(storageKeys.returnPending);
          if (initialReturn && window.history.replaceState) {
            const cleanUrl = new URL(window.location.href);
            cleanUrl.searchParams.delete("return");
            cleanUrl.searchParams.delete("scroll");
            window.history.replaceState(null, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
          }
        }, 160);
      });
    }

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      overlay.classList.remove("is-active");
      body.classList.remove("is-leaving");
      const backScroll = Number(safeStorage.get(storageKeys.scroll));
      if (Number.isFinite(backScroll)) scrollInstantly(backScroll);
    });
  }

  const currentFrom = new URL(window.location.href).searchParams.get("from");

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

    const targetUrl = new URL(link.getAttribute("href"), window.location.href);
    if (targetUrl.origin !== window.location.origin) return;
    if (
      targetUrl.pathname === window.location.pathname &&
      targetUrl.search === window.location.search &&
      targetUrl.hash
    ) return;

    const targetPage = targetUrl.pathname.split("/").pop();
    const targetMeta = pageThemes[targetPage];
    if (!targetMeta) return;

    const targetIsList = targetPage === "video-works.html";
    const targetIsDetail = !targetIsList;
    const currentIsDetail = !listPage;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (listPage && targetIsDetail) {
      safeStorage.set(storageKeys.scroll, String(Math.round(window.scrollY)));
      targetUrl.searchParams.set("from", String(Math.round(window.scrollY)));
    }

    if (currentIsDetail && targetIsDetail && currentFrom) {
      targetUrl.searchParams.set("from", currentFrom);
    }

    if (currentIsDetail && targetIsList) {
      const returnScroll = Number(currentFrom ?? safeStorage.get(storageKeys.scroll));
      if (Number.isFinite(returnScroll)) {
        targetUrl.searchParams.set("return", "1");
        targetUrl.searchParams.set("scroll", String(Math.round(returnScroll)));
      }
      safeStorage.set(storageKeys.returnPending, "1");
    }

    if (targetIsDetail) {
      safeStorage.remove(storageKeys.returnPending);
    }

    overlay.dataset.targetTheme = targetMeta.theme;
    if (overlayLabel) overlayLabel.textContent = targetMeta.label;
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    window.name = `video-ui:${JSON.stringify({
      videoTransition: { theme: targetMeta.theme, label: targetMeta.label },
    })}`;
    window.setTimeout(() => {
      window.location.href = targetUrl.href;
    }, 480);
  }, true);

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    overlay.classList.remove("is-active");
    overlay.setAttribute("aria-hidden", "true");
    body.classList.remove("is-leaving");
  });
})();
