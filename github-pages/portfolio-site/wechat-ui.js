(() => {
  const body = document.body;
  const isHome = body.classList.contains("wechat-home-page");
  const isReader = body.classList.contains("wechat-reader-page");
  if (!isHome && !isReader) return;

  const overlay = document.createElement("div");
  overlay.className = "wechat-transition";
  overlay.setAttribute("aria-hidden", "true");
  overlay.innerHTML = `
    <div>
      <span>童梦动画放映厅 / NOW SHOWING</span>
      <b data-wechat-transition-title>进入文章阅读</b>
      <small>CHILDHOOD ANIMATION CINEMA</small>
    </div>
  `;
  document.body.appendChild(overlay);
  const overlayTitle = overlay.querySelector("[data-wechat-transition-title]");

  const readIncoming = () => {
    if (!window.name.startsWith("wechat-ui:")) return null;
    try {
      const state = JSON.parse(window.name.slice("wechat-ui:".length));
      window.name = "";
      return state?.wechatTransition || null;
    } catch {
      window.name = "";
      return null;
    }
  };

  const incoming = readIncoming();
  if (incoming) {
    if (overlayTitle) overlayTitle.textContent = incoming.label || "进入文章阅读";
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay.classList.remove("is-active");
        window.setTimeout(() => overlay.setAttribute("aria-hidden", "true"), 390);
      });
    });
  }

  const keys = {
    scroll: "wechatDirectoryScrollY",
    returnPending: "wechatReturnPending",
  };
  const storage = {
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
        // Query parameters provide the offline fallback.
      }
    },
    remove(key) {
      try {
        window.sessionStorage.removeItem(key);
      } catch {
        // Ignore restricted file storage.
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

  if (isHome) {
    const params = new URL(window.location.href).searchParams;
    const queryReturn = params.get("return") === "1";
    const queryScroll = Number(params.get("scroll"));
    const savedScroll = Number(storage.get(keys.scroll));
    const restoreTarget = queryReturn && Number.isFinite(queryScroll)
      ? queryScroll
      : storage.get(keys.returnPending) === "1" && Number.isFinite(savedScroll)
        ? savedScroll
        : null;

    if (restoreTarget !== null) {
      const restore = () => scrollInstantly(Math.max(0, restoreTarget));
      requestAnimationFrame(() => {
        restore();
        requestAnimationFrame(restore);
        window.setTimeout(() => {
          restore();
          storage.remove(keys.returnPending);
          if (queryReturn && window.history.replaceState) {
            const clean = new URL(window.location.href);
            clean.searchParams.delete("return");
            clean.searchParams.delete("scroll");
            window.history.replaceState(null, "", clean.pathname + clean.search + clean.hash);
          }
        }, 160);
      });
    }

    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      overlay.classList.remove("is-active");
      body.classList.remove("is-leaving");
      const backScroll = Number(storage.get(keys.scroll));
      if (Number.isFinite(backScroll)) scrollInstantly(backScroll);
    });
  }

  const currentFrom = new URL(window.location.href).searchParams.get("from");

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest("a[href]");
    if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

    const target = new URL(link.getAttribute("href"), window.location.href);
    if (target.origin !== window.location.origin) return;
    if (
      target.pathname === window.location.pathname &&
      target.search === window.location.search &&
      target.hash
    ) return;

    const targetPage = target.pathname.split("/").pop();
    if (targetPage !== "wechat.html" && targetPage !== "wechat-article.html") return;
    const targetIsReader = targetPage === "wechat-article.html";
    if (isReader && targetIsReader) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    if (isHome && targetIsReader) {
      const scroll = Math.round(window.scrollY);
      storage.set(keys.scroll, String(scroll));
      target.searchParams.set("from", String(scroll));
    }

    if (isReader && targetPage === "wechat.html") {
      const scroll = Number(currentFrom ?? storage.get(keys.scroll));
      if (Number.isFinite(scroll)) {
        target.searchParams.set("return", "1");
        target.searchParams.set("scroll", String(Math.round(scroll)));
      }
      storage.set(keys.returnPending, "1");
    }

    if (targetIsReader) storage.remove(keys.returnPending);

    const cardTitle = link.querySelector("h3, h1")?.textContent.trim();
    const label = targetIsReader
      ? cardTitle || "进入文章阅读"
      : "返回 NOW SHOWING";
    if (overlayTitle) overlayTitle.textContent = label;
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    window.name = `wechat-ui:${JSON.stringify({
      wechatTransition: { label },
    })}`;
    window.setTimeout(() => {
      window.location.href = target.href;
    }, 420);
  }, true);

  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    overlay.classList.remove("is-active");
    overlay.setAttribute("aria-hidden", "true");
    body.classList.remove("is-leaving");
  });
})();
