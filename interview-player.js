(function () {
  const template = document.getElementById("interview-player-template");
  const miniPlayer = document.getElementById("interview-mini-player");
  const miniControlsHost = miniPlayer?.querySelector("[data-mini-controls]");
  const miniTitle = miniPlayer?.querySelector("[data-mini-title]");
  const miniArt = miniPlayer?.querySelector(".interview-mini-art");
  const players = [];
  const playerBySection = new Map();
  let activePlayer = null;

  if (!template || !miniPlayer || !miniControlsHost || !miniTitle || !miniArt) return;

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "--:--";
    const wholeSeconds = Math.floor(seconds);
    const hours = Math.floor(wholeSeconds / 3600);
    const minutes = Math.floor((wholeSeconds % 3600) / 60);
    const remainder = wholeSeconds % 60;
    return hours
      ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
      : `${minutes}:${String(remainder).padStart(2, "0")}`;
  }

  function createControls(host, label) {
    host.appendChild(template.content.cloneNode(true));
    const controls = host.querySelector(".interview-player-controls");
    const playButton = controls.querySelector('[data-action="play"]');
    playButton.setAttribute("aria-label", `Play ${label}`);

    const waveform = controls.querySelector(".interview-waveform");
    for (let index = 0; index < 64; index++) {
      const bar = document.createElement("span");
      const shape = Math.abs(Math.sin((index + 1) * (label.length + 2) * 0.31));
      bar.className = "interview-waveform-bar";
      bar.style.height = `${18 + shape * 78}%`;
      bar.setAttribute("aria-hidden", "true");
      waveform.appendChild(bar);
    }

    return controls;
  }

  function getControlRoots(player) {
    const roots = [player.localControls];
    if (activePlayer === player) roots.push(miniControlsHost.querySelector(".interview-player-controls"));
    return roots.filter(Boolean);
  }

  function setControlsEnabled(player) {
    const hasSource = Boolean(player.source) && !player.hasError;
    const hasDuration = Number.isFinite(player.audio.duration) && player.audio.duration > 0;
    getControlRoots(player).forEach((root) => {
      root.querySelectorAll("button, select").forEach((control) => {
        control.disabled = !hasSource;
      });
      const waveform = root.querySelector(".interview-waveform");
      waveform.setAttribute("aria-disabled", String(!hasSource || !hasDuration));
      waveform.tabIndex = hasSource && hasDuration ? 0 : -1;
    });
  }

  function updatePlayer(player) {
    const audio = player.audio;
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    const progress = duration > 0 ? Math.min(1, audio.currentTime / duration) : 0;
    getControlRoots(player).forEach((root) => {
      const playButton = root.querySelector('[data-action="play"]');
      const playing = !audio.paused && !audio.ended;
      playButton.innerHTML = `<span aria-hidden="true">${playing ? "Ⅱ" : "▶"}</span>`;
      playButton.setAttribute("aria-label", `${playing ? "Pause" : "Play"} ${player.title}`);
      root.querySelector("[data-current-time]").textContent = formatTime(audio.currentTime);
      root.querySelector("[data-duration]").textContent = formatTime(duration);

      const waveform = root.querySelector(".interview-waveform");
      waveform.setAttribute("aria-valuemax", String(Math.floor(duration)));
      waveform.setAttribute("aria-valuenow", String(Math.floor(audio.currentTime)));
      waveform.setAttribute(
        "aria-valuetext",
        `${formatTime(audio.currentTime)} of ${formatTime(duration)}`
      );
      waveform.querySelectorAll(".interview-waveform-bar").forEach((bar, index, bars) => {
        const fill = Math.max(0, Math.min(1, progress * bars.length - index));
        bar.style.setProperty("--bar-fill", `${fill * 100}%`);
      });

      const speed = root.querySelector('[data-action="speed"]');
      const availableSpeed = [...speed.options].some(
        (option) => Number(option.value) === audio.playbackRate
      );
      speed.value = availableSpeed ? String(audio.playbackRate) : "1";
    });
    setControlsEnabled(player);
  }

  function updateMiniIdentity(player) {
    miniTitle.textContent = player.title;
    const image = player.card.querySelector(".interview-photo img");
    miniArt.replaceChildren();
    if (image && image.complete && image.naturalWidth) {
      const thumbnail = document.createElement("img");
      thumbnail.src = image.currentSrc || image.src;
      thumbnail.alt = "";
      miniArt.appendChild(thumbnail);
    } else {
      miniArt.textContent = "CSIT";
    }
  }

  function seekTo(player, time) {
    const duration = Number.isFinite(player.audio.duration) ? player.audio.duration : Infinity;
    player.audio.currentTime = Math.max(0, Math.min(time, duration));
  }

  async function playPlayer(player) {
    if (!player.source || player.hasError) return;
    if (activePlayer && activePlayer !== player) activePlayer.audio.pause();
    activePlayer = player;
    updateMiniIdentity(player);
    miniPlayer.hidden = false;
    player.status.textContent = "Loading recording...";
    setControlsEnabled(player);
    try {
      await player.audio.play();
    } catch (error) {
      player.status.textContent = "Playback could not start. Check the recording file and try again.";
      console.error("Interview audio playback failed:", error);
    }
  }

  document.querySelectorAll(".interview-audio").forEach((section, index) => {
    const audio = section.querySelector(".interview-audio-media");
    const mount = section.querySelector(".interview-player-mount");
    const status = section.querySelector(".interview-audio-status");
    const card = section.closest(".interview-card");
    if (!audio || !mount || !status || !card) return;

    const title = card.querySelector(".interview-card-content h2").textContent.trim();
    const source = (audio.dataset.audioSrc || audio.getAttribute("src") || "").trim();
    const player = {
      audio,
      card,
      hasError: false,
      index,
      localControls: createControls(mount, title),
      source,
      status,
      title
    };
    players.push(player);
    playerBySection.set(section, player);
    if (source) {
      audio.src = source;
      status.textContent = "Loading recording details...";
    } else {
      status.textContent = "Add the recording path in data-audio-src to enable playback.";
    }

    audio.addEventListener("loadedmetadata", () => {
      player.hasError = false;
      status.textContent = "";
      updatePlayer(player);
    });
    audio.addEventListener("durationchange", () => updatePlayer(player));
    audio.addEventListener("timeupdate", () => updatePlayer(player));
    audio.addEventListener("seeking", () => updatePlayer(player));
    audio.addEventListener("seeked", () => updatePlayer(player));
    audio.addEventListener("play", () => {
      if (activePlayer && activePlayer !== player) activePlayer.audio.pause();
      activePlayer = player;
      updateMiniIdentity(player);
      miniPlayer.hidden = false;
      status.textContent = "";
      updatePlayer(player);
    });
    audio.addEventListener("pause", () => updatePlayer(player));
    audio.addEventListener("ratechange", () => updatePlayer(player));
    audio.addEventListener("ended", () => {
      status.textContent = "Playback finished.";
      updatePlayer(player);
    });
    audio.addEventListener("error", () => {
      player.hasError = true;
      status.textContent = "The recording could not be loaded. Check its file path and format.";
      console.error("Interview audio could not be loaded:", source, audio.error);
      updatePlayer(player);
    });
    updatePlayer(player);
  });

  createControls(miniControlsHost, "interview");

  function playerForControls(root) {
    const section = root.closest(".interview-audio");
    return section ? playerBySection.get(section) : activePlayer;
  }

  document.addEventListener("click", (event) => {
    const actionButton = event.target.closest("button[data-action]");
    if (actionButton) {
      const root = actionButton.closest(".interview-player-controls");
      const player = root && playerForControls(root);
      if (!player || actionButton.disabled) return;

      switch (actionButton.dataset.action) {
        case "play":
          if (player.audio.paused) playPlayer(player);
          else player.audio.pause();
          break;
        case "back":
          seekTo(player, player.audio.currentTime - 15);
          break;
        case "forward":
          seekTo(player, player.audio.currentTime + 15);
          break;
        default:
          break;
      }
      return;
    }

    const waveform = event.target.closest(".interview-waveform");
    if (!waveform || waveform.getAttribute("aria-disabled") === "true") return;
    const root = waveform.closest(".interview-player-controls");
    const player = root && playerForControls(root);
    if (!player) return;
    const bounds = waveform.getBoundingClientRect();
    const styles = getComputedStyle(waveform);
    const paddingLeft = parseFloat(styles.paddingLeft) || 0;
    const paddingRight = parseFloat(styles.paddingRight) || 0;
    const trackLeft = bounds.left + paddingLeft;
    const trackWidth = Math.max(1, bounds.width - paddingLeft - paddingRight);
    const ratio = Math.max(0, Math.min(1, (event.clientX - trackLeft) / trackWidth));
    seekTo(player, ratio * player.audio.duration);
  });

  document.addEventListener("change", (event) => {
    const speedSelect = event.target.closest('select[data-action="speed"]');
    if (!speedSelect) return;
    const root = speedSelect.closest(".interview-player-controls");
    const player = root && playerForControls(root);
    if (!player || speedSelect.disabled) return;
    player.audio.playbackRate = Number(speedSelect.value);
  });

  document.addEventListener("keydown", (event) => {
    const waveform = event.target.closest(".interview-waveform");
    if (!waveform || waveform.getAttribute("aria-disabled") === "true") return;
    const root = waveform.closest(".interview-player-controls");
    const player = root && playerForControls(root);
    if (!player) return;

    let destination;
    switch (event.key) {
      case "ArrowLeft":
        destination = player.audio.currentTime - 5;
        break;
      case "ArrowRight":
        destination = player.audio.currentTime + 5;
        break;
      case "PageDown":
        destination = player.audio.currentTime - 15;
        break;
      case "PageUp":
        destination = player.audio.currentTime + 15;
        break;
      case "Home":
        destination = 0;
        break;
      case "End":
        destination = player.audio.duration;
        break;
      default:
        return;
    }
    event.preventDefault();
    seekTo(player, destination);
  });

  miniPlayer.querySelector(".interview-mini-close").addEventListener("click", () => {
    miniPlayer.hidden = true;
  });

  miniPlayer.hidden = true;
  players.forEach(updatePlayer);
})();
