(function () {
  const periodicTable = document.getElementById("home-periodic-table");
  if (!periodicTable) return;

  const events = window.CSIT_EVENTS || [];
  const elements = window.CSIT_PERIODIC_ELEMENTS || [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const periodicCells = [];

  elements.forEach((element) => {
    const cell = document.createElement("span");
    cell.className = "home-pt-cell";
    cell.style.gridColumn = element.column;
    cell.style.gridRow = element.row;

    const number = document.createElement("span");
    number.className = "home-pt-number";
    number.textContent = element.number;

    const symbol = document.createElement("strong");
    symbol.className = "home-pt-symbol";
    symbol.textContent = element.symbol;
    cell.append(number, symbol);
    cell.setAttribute("aria-hidden", "true");
    periodicTable.appendChild(cell);
    periodicCells.push(cell);
  });

  function scheduleRandomBlink() {
    window.setTimeout(() => {
      const availableCells = periodicCells.filter(
        (cell) => !cell.classList.contains("is-blinking")
      );
      const blinkCount = Math.min(availableCells.length, Math.random() < 0.22 ? 2 : 1);

      for (let index = 0; index < blinkCount; index++) {
        const randomIndex = Math.floor(Math.random() * availableCells.length);
        const [cell] = availableCells.splice(randomIndex, 1);
        cell.classList.add("is-blinking");
        window.setTimeout(
          () => cell.classList.remove("is-blinking"),
          220 + Math.random() * 580
        );
      }

      scheduleRandomBlink();
    }, 250 + Math.random() * 1500);
  }

  if (!reduceMotion && periodicCells.length) scheduleRandomBlink();

  const eventStrip = document.getElementById("home-event-strip");
  if (eventStrip) {
    const posterOwners = new Map();
    events.forEach((event, index) => {
      if (event.poster && !posterOwners.has(event.poster)) {
        posterOwners.set(event.poster, index);
      }
    });

    events
      .map((event, index) => ({ event, index }))
      .reverse()
      .forEach(({ event, index }) => {
        const card = document.createElement("a");
        card.className = "home-event-card";
        card.href = `events.html#event-${index + 1}`;
        card.style.setProperty("--home-event-accent", window.CSIT_getEventAccent(event));

        const poster = document.createElement("span");
        poster.className = "home-event-poster";
        if (event.poster && posterOwners.get(event.poster) === index) {
          const image = document.createElement("img");
          image.src = event.poster;
          image.alt = `${event.title} event poster`;
          image.loading = "lazy";
          poster.appendChild(image);
        } else {
          poster.classList.add("is-placeholder");
          const symbol = document.createElement("span");
          symbol.className = "home-event-poster-symbol";
          symbol.textContent = event.element || "CSIT";
          const atomicNumber = document.createElement("span");
          atomicNumber.className = "home-event-poster-number";
          atomicNumber.textContent = event.number || "";
          poster.append(symbol, atomicNumber);
        }

        const details = document.createElement("span");
        details.className = "home-event-card-details";
        const title = document.createElement("strong");
        title.textContent = event.title;
        const date = document.createElement("span");
        date.textContent = event.dateLabel || event.date.split("·")[0].trim();
        details.append(title, date);
        card.append(poster, details);
        eventStrip.appendChild(card);
      });
  }

  const speakers = new Set(
    events.flatMap((event) => event.speakers || [])
      .map((speaker) => (speaker.name || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const stats = {
    events: events.length,
    speakers: speakers.size,
    formats: new Set(events.map((event) => event.category).filter(Boolean)).size,
    elements: new Set(events.map((event) => event.element).filter(Boolean)).size
  };
  const statNodes = [...document.querySelectorAll("[data-stat]")];

  function displayStat(node, value) {
    if (reduceMotion) {
      node.textContent = String(value).padStart(2, "0");
      return;
    }

    const start = performance.now();
    const duration = 950;
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      node.textContent = String(Math.round(value * eased)).padStart(2, "0");
      if (progress < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && !reduceMotion) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        statNodes.forEach((node) => displayStat(node, stats[node.dataset.stat] || 0));
        observer.disconnect();
      });
    }, { threshold: 0.35 });
    const statsSection = document.getElementById("home-stats");
    if (statsSection) statsObserver.observe(statsSection);
  } else {
    statNodes.forEach((node) => displayStat(node, stats[node.dataset.stat] || 0));
  }

  const about = document.getElementById("who-we-are");
  const liquid = document.querySelector(".home-flask-liquid");
  const wave = document.querySelector(".home-flask-wave");
  if (about && liquid && wave && !reduceMotion) {
    let frame = 0;
    const updateFlask = () => {
      const bounds = about.getBoundingClientRect();
      const progress = Math.max(0, Math.min(
        1,
        (window.innerHeight - bounds.top) / (window.innerHeight + bounds.height)
      ));
      const verticalOffset = (1 - progress) * 55;
      liquid.style.transform = `translateY(${verticalOffset}px)`;
      wave.style.transform = `translateY(${verticalOffset}px)`;
      liquid.style.fill = progress < 0.52 ? "var(--blue)" : "var(--yellow)";
      frame = 0;
    };
    const scheduleFlaskUpdate = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateFlask);
    };
    window.addEventListener("scroll", scheduleFlaskUpdate, { passive: true });
    window.addEventListener("resize", scheduleFlaskUpdate);
    updateFlask();
  }
})();
