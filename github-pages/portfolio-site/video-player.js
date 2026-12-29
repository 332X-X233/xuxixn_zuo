(() => {
  document.querySelectorAll("[data-film-player]").forEach((player) => {
    const video = player.querySelector("[data-film-video]");
    const launch = player.querySelector("[data-player-launch]");
    const status = player.querySelector("[data-player-status]");
    const shell = player.querySelector(".player-shell");
    if (!video || !launch || !shell) return;

    const markStarted = () => {
      shell.classList.add("has-started");
    };

    const startFilm = () => {
      markStarted();
      const attempt = video.play();
      if (attempt?.catch) {
        attempt.catch(() => {
          shell.classList.remove("has-started");
          if (status) status.textContent = "PLEASE USE THE PLAYER CONTROLS BELOW";
        });
      }
    };

    launch.addEventListener("click", startFilm);
    video.addEventListener("play", () => {
      markStarted();
      if (status) status.textContent = "PLAYING / USE NATIVE CONTROLS TO PAUSE OR SEEK";
    });
    video.addEventListener("pause", () => {
      if (status && !video.ended) status.textContent = "PAUSED / USE THE CONTROLS TO RESUME";
    });
    video.addEventListener("ended", () => {
      if (status) status.textContent = "END OF FILM / USE THE CONTROLS TO REPLAY";
    });
    video.addEventListener("error", () => {
      shell.classList.remove("has-started");
      if (status) status.textContent = "VIDEO SOURCE UNAVAILABLE";
    });
    if (status) {
      status.textContent = video.readyState >= 1 ? "READY / CLICK TO PLAY" : "LOADING VIDEO METADATA";
    }
    video.addEventListener("loadedmetadata", () => {
      if (status && !shell.classList.contains("has-started")) status.textContent = "READY / CLICK TO PLAY";
    });

    // Keep arrow keys inside the native video controls from triggering the
    // portfolio chapter shortcuts registered by site.js.
    player.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.stopPropagation();
      }
    });
  });
})();
