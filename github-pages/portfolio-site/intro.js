(() => {
  const page = document.body.dataset.page || "intro";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll(`[data-chapter="${page}"]`).forEach((link) => {
    link.classList.add("is-active");
    link.setAttribute("aria-current", "page");
  });

  const revealItems = [...document.querySelectorAll("[data-reveal]")];
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -7% 0px", threshold: 0.07 },
    );

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 4, 3) * 75}ms`;
      observer.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const chapterLinks = [...document.querySelectorAll(".chapter-nav a")];
  const activeChapterIndex = chapterLinks.findIndex((link) => link.dataset.chapter === page);

  document.querySelectorAll("a[href]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = new URL(href, window.location.href);
      if (target.origin !== window.location.origin) return;

      event.preventDefault();
      document.body.classList.add("is-leaving");
      window.setTimeout(() => {
        window.location.href = target.href;
      }, reduceMotion ? 0 : 260);
    });
  });

  const body = document.body;

  const projectLightbox = document.querySelector("[data-project-lightbox]");
  const galleryTriggers = [...document.querySelectorAll("[data-gallery-open]")];
  const projects = galleryTriggers.map((trigger) => {
    const image = trigger.querySelector("img");
    return {
      src: image?.currentSrc || image?.src || "",
      alt: image?.alt || trigger.getAttribute("aria-label") || "",
      title: trigger.dataset.galleryTitle || "",
      meta: trigger.dataset.galleryMeta || "",
    };
  });

  let activeProjectIndex = 0;
  let projectReturnFocus = null;

  const projectImage = projectLightbox?.querySelector("[data-lightbox-image]");
  const projectCounter = projectLightbox?.querySelector("[data-lightbox-counter]");
  const projectTitle = projectLightbox?.querySelector("[data-lightbox-title]");
  const projectMeta = projectLightbox?.querySelector("[data-lightbox-meta]");
  const projectClose = projectLightbox?.querySelector("[data-lightbox-close]");

  const syncBodyLock = () => {
    body.classList.toggle(
      "archive-modal-open",
      Boolean(projectLightbox?.classList.contains("is-open")),
    );
  };

  const updateProject = (index) => {
    if (!projects.length || !projectLightbox || !projectImage) return;
    activeProjectIndex = (index + projects.length) % projects.length;
    const project = projects[activeProjectIndex];
    projectImage.src = project.src;
    projectImage.alt = project.alt;
    if (projectCounter) {
      projectCounter.textContent = `${String(activeProjectIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
    }
    if (projectTitle) projectTitle.textContent = project.title;
    if (projectMeta) projectMeta.textContent = project.meta;
  };

  const openProject = (index, trigger) => {
    if (!projectLightbox) return;
    projectReturnFocus = trigger || document.activeElement;
    updateProject(index);
    projectLightbox.classList.add("is-open");
    projectLightbox.setAttribute("aria-hidden", "false");
    syncBodyLock();
    window.requestAnimationFrame(() => projectClose?.focus());
  };

  const closeProject = () => {
    if (!projectLightbox?.classList.contains("is-open")) return;
    projectLightbox.classList.remove("is-open");
    projectLightbox.setAttribute("aria-hidden", "true");
    syncBodyLock();
    projectReturnFocus?.focus?.();
  };

  galleryTriggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => openProject(index, trigger));
  });

  projectClose?.addEventListener("click", closeProject);
  projectLightbox?.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => {
    updateProject(activeProjectIndex - 1);
  });
  projectLightbox?.querySelector("[data-lightbox-next]")?.addEventListener("click", () => {
    updateProject(activeProjectIndex + 1);
  });
  projectLightbox?.addEventListener("click", (event) => {
    if (event.target === projectLightbox) closeProject();
  });

  document.addEventListener(
    "keydown",
    (event) => {
      if (projectLightbox?.classList.contains("is-open")) {
        if (event.key === "Escape") closeProject();
        else if (event.key === "ArrowLeft") updateProject(activeProjectIndex - 1);
        else if (event.key === "ArrowRight") updateProject(activeProjectIndex + 1);
        else if (event.key === "Tab") {
          const focusable = [
            ...projectLightbox.querySelectorAll("button:not([disabled]), a[href]"),
          ].filter((item) => item.offsetParent !== null);
          if (focusable.length) {
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }
        }
        if (event.key === "Escape" || event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
        }
        event.stopPropagation();
        return;
      }

      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (activeChapterIndex < 0) return;

      const nextIndex =
        event.key === "ArrowLeft"
          ? Math.max(0, activeChapterIndex - 1)
          : Math.min(chapterLinks.length - 1, activeChapterIndex + 1);
      if (nextIndex !== activeChapterIndex) {
        event.preventDefault();
        chapterLinks[nextIndex].click();
      }
    },
    true,
  );

  window.addEventListener("pageshow", () => {
    body.classList.remove("is-leaving");
    body.classList.add("is-loaded");
    revealItems.forEach((item) => item.classList.add("is-visible"));
  });

  window.requestAnimationFrame(() => {
    body.classList.add("is-loaded");
  });
})();
