(function () {
  const events = window.CSIT_EVENTS || [];
  const highlights = document.getElementById("event-highlights");
  const pastEvents = document.getElementById("past-event-list");
  const emptyState = document.getElementById("past-events-empty");
  const periodicGrid = document.getElementById("periodic-grid");
  const periodicEventDialog = document.getElementById("periodic-event-dialog");
  const periodicEventDialogCard = document.getElementById("periodic-event-dialog-card");
  const periodicEventDialogClose = document.getElementById("periodic-event-dialog-close");
  const archiveDialog = document.getElementById("archive-event-dialog");
  const archiveDialogBody = document.getElementById("archive-dialog-body");
  const archiveDialogClose = document.getElementById("archive-dialog-close");
  const filterButtons = [...document.querySelectorAll(".event-filter")];

  if (!highlights || !pastEvents || !emptyState) return;

  function upcomingLabel(dateISO) {
    if (!dateISO) return null;

    const eventDate = new Date(`${dateISO}T00:00:00`);
    if (Number.isNaN(eventDate.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysUntil = Math.ceil((eventDate - today) / 86400000);
    if (daysUntil < 0) return null;
    return daysUntil === 0 ? "UPCOMING · TODAY" : `UPCOMING · ${daysUntil} DAYS`;
  }

  function eventAtomicNumber(event) {
    const number = Number(event.number);
    if (Number.isInteger(number) && number > 0) return number;

    const element = (window.CSIT_PERIODIC_ELEMENTS || [])
      .find((entry) => entry.symbol === event.element);
    return element ? element.number : null;
  }

  function openPeriodicEventDialog(event, eventId, preview) {
    if (!periodicEventDialog || !periodicEventDialogCard) return false;

    const previewContent = preview.cloneNode(true);
    previewContent.className = "periodic-event-dialog-preview";
    previewContent.removeAttribute("aria-hidden");

    const poster = previewContent.querySelector(".periodic-preview-poster");
    if (poster) poster.alt = `${event.title} event poster`;

    const hint = document.createElement("span");
    hint.className = "periodic-event-dialog-hint";
    hint.textContent = "Tap to view event details";
    previewContent.querySelector(".periodic-preview-details").appendChild(hint);

    periodicEventDialogCard.setAttribute("aria-label", `View details for ${event.title}`);
    periodicEventDialogCard.dataset.targetEvent = eventId;
    periodicEventDialogCard.replaceChildren(previewContent);
    periodicEventDialog.showModal();
    return true;
  }

  function createPeriodicGrid() {
    if (!periodicGrid) return;

    const eventByNumber = new Map(
      events
        .map((event) => [eventAtomicNumber(event), event])
        .filter(([number]) => number !== null)
    );
    const elements = window.CSIT_PERIODIC_ELEMENTS || [];

    elements.forEach((element) => {
      const event = eventByNumber.get(element.number);
      const isEvent = event && event.element === element.symbol;
      const cell = document.createElement(isEvent ? "a" : "div");
      cell.className = "periodic-element";
      cell.style.gridColumn = element.column;
      cell.style.gridRow = element.row;

      const front = document.createElement("span");
      front.className = "periodic-element-front";

      const atomicNumber = document.createElement("span");
      atomicNumber.className = "periodic-atomic-number";
      atomicNumber.textContent = element.number;

      const symbol = document.createElement("span");
      symbol.className = "periodic-element-symbol";
      symbol.textContent = element.symbol;

      const name = document.createElement("span");
      name.className = "periodic-element-name";
      name.textContent = element.name;
      front.append(atomicNumber, symbol, name);

      if (isEvent) {
        const upcoming = upcomingLabel(event.dateISO);
        const venue = event.venue || "Venue TBA";
        const date = event.dateLabel || event.date.split("·")[0].trim();

        const eventId = `event-${events.indexOf(event) + 1}`;
        cell.href = `#${eventId}`;
        cell.classList.add("is-event", upcoming ? "is-upcoming" : "is-past");
        cell.dataset.category = (event.category || "").toLowerCase();
        cell.style.setProperty("--periodic-accent", window.CSIT_getEventAccent(event));
        cell.classList.toggle("periodic-preview-left", element.column > 9);
        cell.classList.toggle("periodic-preview-up", element.row >= 6);
        cell.setAttribute(
          "aria-label",
          `${event.title}, ${element.name}, ${date}, ${venue}. Select to preview or jump to event details.`
        );

        const preview = document.createElement("span");
        preview.className = "periodic-element-preview";
        preview.setAttribute("aria-hidden", "true");

        if (event.poster) {
          const poster = document.createElement("img");
          poster.className = "periodic-preview-poster";
          poster.src = event.poster;
          poster.alt = "";
          poster.loading = "lazy";
          preview.appendChild(poster);
        } else {
          const posterPlaceholder = document.createElement("span");
          posterPlaceholder.className = "periodic-preview-placeholder";
          posterPlaceholder.textContent = element.symbol;
          preview.appendChild(posterPlaceholder);
        }

        const previewDetails = document.createElement("span");
        previewDetails.className = "periodic-preview-details";
        const title = document.createElement("strong");
        title.textContent = event.title;
        const eventDate = document.createElement("span");
        eventDate.className = "periodic-preview-date";
        eventDate.textContent = date;
        const eventVenue = document.createElement("span");
        eventVenue.className = "periodic-preview-venue";
        eventVenue.textContent = venue;
        previewDetails.append(title, eventDate, eventVenue);
        preview.appendChild(previewDetails);
        cell.append(front, preview);
        cell.addEventListener("click", (clickEvent) => {
          if (!window.matchMedia("(max-width: 760px)").matches) return;
          if (openPeriodicEventDialog(event, eventId, preview)) {
            clickEvent.preventDefault();
          }
        });
      } else {
        cell.setAttribute("role", "img");
        cell.setAttribute("aria-label", `${element.name}, atomic number ${element.number}`);
        cell.appendChild(front);
      }

      periodicGrid.appendChild(cell);
    });
  }

  function createEventCard(event, position) {
    const card = document.createElement("article");
    const eventId = `event-${position + 1}`;
    card.className = "event-card";
    if (position % 2 === 1) card.classList.add("event-card--reverse");
    card.id = eventId;
    card.dataset.category = (event.category || "").toLowerCase();
    card.style.setProperty("--event-accent", window.CSIT_getEventAccent(event));

    const poster = document.createElement("div");
    poster.className = "event-poster";

    if (event.poster) {
      const image = document.createElement("img");
      image.src = event.poster;
      image.alt = `${event.title} event poster`;
      image.loading = "lazy";
      poster.appendChild(image);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "event-poster-placeholder";
      placeholder.textContent = event.title;
      poster.appendChild(placeholder);
    }

    const details = document.createElement("div");
    details.className = "event-details";
    details.dataset.element = event.element;

    const identity = document.createElement("div");
    identity.className = "event-identity";

    const tile = document.createElement("div");
    tile.className = "periodic-tile";
    const atomicNumberValue = eventAtomicNumber(event);
    tile.setAttribute("role", "img");
    tile.setAttribute(
      "aria-label",
      `${event.elementName}, ${event.element}, atomic number ${atomicNumberValue || "unknown"}`
    );

    const atomicNumber = document.createElement("span");
    atomicNumber.className = "atomic-number";
    atomicNumber.textContent = atomicNumberValue || "?";

    const symbol = document.createElement("span");
    symbol.className = "element-symbol";
    symbol.textContent = event.element;

    const elementName = document.createElement("span");
    elementName.className = "element-name";
    elementName.textContent = event.elementName;
    tile.append(atomicNumber, symbol, elementName);

    const category = document.createElement("span");
    category.className = "event-category";
    category.textContent = event.category || "Event";
    identity.append(tile, category);

    const upcoming = upcomingLabel(event.dateISO);
    if (upcoming) {
      const badge = document.createElement("span");
      badge.className = "upcoming-badge";
      badge.textContent = upcoming;
      identity.appendChild(badge);
    }

    const title = document.createElement("h3");
    title.textContent = event.title;

    const metadata = document.createElement("div");
    metadata.className = "event-meta-chips";
    metadata.setAttribute("aria-label", "Event date, time, and venue");
    [
      ["DATE", event.dateLabel || event.date.split("·")[0].trim()],
      ["TIME", event.time || "Time TBA"],
      ["VENUE", event.venue || "Venue TBA"]
    ].forEach(([label, value]) => {
      const chip = document.createElement("span");
      chip.className = "event-meta-chip";
      const chipLabel = document.createElement("span");
      chipLabel.className = "event-meta-label";
      chipLabel.textContent = label;
      const chipValue = document.createElement("strong");
      chipValue.textContent = value;
      chip.append(chipLabel, chipValue);
      metadata.appendChild(chip);
    });

    let speakers;
    if (event.speakers && event.speakers.length) {
      speakers = document.createElement("div");
      speakers.className = "event-speakers";
      const speakerLabel = document.createElement("span");
      speakerLabel.className = "event-speakers-label";
      speakerLabel.textContent = event.speakers.length === 1 ? "SPEAKER" : "SPEAKERS";
      const speakerList = document.createElement("div");
      speakerList.className = "event-speaker-list";

      event.speakers.forEach((speaker) => {
        const item = document.createElement("span");
        item.className = "event-speaker";
        const avatar = document.createElement("span");
        avatar.className = "event-speaker-avatar";
        avatar.setAttribute("aria-hidden", "true");
        const initials = speaker.name
          .replace(/\b(?:Dr|Prof)\.?\s*/gi, "")
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase();
        avatar.textContent = initials;
        const speakerName = document.createElement("span");
        speakerName.className = "event-speaker-name";
        speakerName.textContent = speaker.name;
        item.append(avatar, speakerName);
        speakerList.appendChild(item);
      });

      speakers.append(speakerLabel, speakerList);
    }

    const description = document.createElement("p");
    description.className = "event-description";
    description.textContent = event.desc;

    details.append(identity, title, metadata);
    if (speakers) details.appendChild(speakers);
    details.appendChild(description);
    card.append(poster, details);
    return card;
  }

  function createArchiveCard(event, position) {
    const card = document.createElement("article");
    card.className = "event-card archive-event-card";
    card.id = `event-${position + 1}`;
    card.dataset.category = (event.category || "").toLowerCase();
    card.style.setProperty("--event-accent", window.CSIT_getEventAccent(event));
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute("aria-controls", "archive-event-dialog");
    card.setAttribute("aria-label", `View details for ${event.title}`);

    const header = document.createElement("div");
    header.className = "archive-event-header";
    const date = document.createElement("span");
    date.className = "archive-event-date";
    date.textContent = event.dateLabel || event.date;
    const arrow = document.createElement("span");
    arrow.className = "archive-event-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    header.append(date, arrow);

    const poster = document.createElement("div");
    poster.className = "archive-event-poster";
    if (event.poster) {
      const image = document.createElement("img");
      image.src = event.poster;
      image.alt = `${event.title} event poster`;
      image.loading = "lazy";
      poster.appendChild(image);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "archive-event-placeholder";
      placeholder.textContent = event.title;
      poster.appendChild(placeholder);
    }

    const title = document.createElement("h3");
    title.className = "archive-event-title";
    title.textContent = event.title;
    card.append(header, poster, title);

    card.addEventListener("click", () => openArchiveDetails(event, position));
    card.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Enter" || keyEvent.key === " ") {
        keyEvent.preventDefault();
        openArchiveDetails(event, position);
      }
    });
    return card;
  }

  function openArchiveDetails(event, position) {
    if (!archiveDialog || !archiveDialogBody) return;

    const details = createEventCard(event, position);
    details.removeAttribute("id");
    details.classList.add("is-visible");
    const title = details.querySelector(".event-details h3");
    title.id = "archive-dialog-title";
    archiveDialog.setAttribute("aria-labelledby", title.id);
    archiveDialogBody.replaceChildren(details);
    archiveDialog.showModal();
  }

  if (archiveDialogClose && archiveDialog) {
    archiveDialogClose.addEventListener("click", () => archiveDialog.close());
    archiveDialog.addEventListener("cancel", (cancelEvent) => {
      cancelEvent.preventDefault();
      archiveDialog.close();
    });
    archiveDialog.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        archiveDialog.close();
      }
    });
    archiveDialog.addEventListener("click", (clickEvent) => {
      if (clickEvent.target === archiveDialog) archiveDialog.close();
    });
  }

  if (periodicEventDialog && periodicEventDialogCard) {
    periodicEventDialogCard.addEventListener("click", () => {
      const eventId = periodicEventDialogCard.dataset.targetEvent;
      const target = document.getElementById(eventId);
      if (!target) return;

      periodicEventDialog.close();
      window.history.pushState(null, "", `#${eventId}`);
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    if (periodicEventDialogClose) {
      periodicEventDialogClose.addEventListener("click", () => periodicEventDialog.close());
    }
    periodicEventDialog.addEventListener("cancel", (cancelEvent) => {
      cancelEvent.preventDefault();
      periodicEventDialog.close();
    });
    periodicEventDialog.addEventListener("keydown", (keyEvent) => {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        periodicEventDialog.close();
      }
    });
    periodicEventDialog.addEventListener("click", (clickEvent) => {
      if (clickEvent.target === periodicEventDialog) periodicEventDialog.close();
    });
  }

  events.forEach((event, position) => {
    const destination = position < 5 ? highlights : pastEvents;
    const card = position < 5
      ? createEventCard(event, position)
      : createArchiveCard(event, position);
    destination.appendChild(card);
  });

  createPeriodicGrid();
  emptyState.hidden = events.length > 5;

  function applyFilter(filter) {
    const cards = [...document.querySelectorAll("#event-highlights .event-card, #past-event-list .event-card")];
    cards.forEach((card) => {
      const matches = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("filtered-out", !matches);
    });

    periodicGrid?.querySelectorAll(".periodic-element.is-event").forEach((tile) => {
      const matches = filter === "all" || tile.dataset.category === filter;
      tile.classList.toggle("is-filtered", !matches);
      if (matches) {
        tile.removeAttribute("aria-disabled");
        tile.removeAttribute("tabindex");
      } else {
        tile.setAttribute("aria-disabled", "true");
        tile.tabIndex = -1;
      }
    });

    filterButtons.forEach((button) => {
      const selected = button.dataset.filter === filter;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
  });

  const cards = [...document.querySelectorAll("#event-highlights .event-card, #past-event-list .event-card")];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cards.forEach((card) => card.classList.add("is-visible"));
  } else if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    cards.forEach((card) => observer.observe(card));
  } else {
    cards.forEach((card) => card.classList.add("is-visible"));
  }
})();
