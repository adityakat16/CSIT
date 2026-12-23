    const loader = document.getElementById("csit-loader");
    if (loader) {
      const dismissLoader = () => {
        if (loader.classList.contains("is-hidden")) return;
        loader.classList.add("is-hidden");
        const fadeDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450;
        window.setTimeout(() => document.body.classList.remove("csit-is-loading"), fadeDuration);
      };
      const elements = window.CSIT_PERIODIC_ELEMENTS;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const tileNode = loader.querySelector(".csit-loader-tile");
      const numberNode = loader.querySelector(".csit-loader-atomic-number");
      const symbolNode = loader.querySelector(".csit-loader-symbol");
      const nameNode = loader.querySelector(".csit-loader-name");
      const statusNode = loader.querySelector(".csit-loader-progress-label span");
      const percentNode = loader.querySelector(".csit-loader-percent");
      const progressBar = loader.querySelector(".csit-loader-progress-bar");
      if (!Array.isArray(elements) || elements.length !== 118) {
        console.error("Could not start the CSIT loader: periodic element data is unavailable.");
        if (document.readyState === "complete") {
          dismissLoader();
        } else {
          window.addEventListener("load", dismissLoader, { once: true });
        }
      } else {
        let pageLoaded = document.readyState === "complete";
        let sequenceComplete = false;
        let finalLandingScheduled = false;
        let index = 0;
        let tileAnimation = null;
        const renderElement = element => {
          const progress = Math.round(element.number / elements.length * 100);
          tileNode.style.setProperty("--loader-glow-opacity", (0.025 + progress * 0.0012).toFixed(3));
          numberNode.textContent = String(element.number);
          symbolNode.textContent = element.symbol;
          nameNode.textContent = element.name;
          percentNode.textContent = `${progress}%`;
          progressBar.style.width = `${progress}%`;
          if (!reducedMotion) {
            if (tileAnimation) tileAnimation.cancel();
            tileAnimation = tileNode.animate([
              { opacity: 0.6, transform: "translateY(3px) scale(0.98)" },
              { opacity: 1, transform: "translateY(0) scale(1)" }
            ], { duration: 120, easing: "ease-out" });
          }
        };
        const hideWhenReady = () => {
          if (pageLoaded && sequenceComplete) {
            statusNode.textContent = "Ready";
            dismissLoader();
          }
        };
        const landOnFinalElement = () => {
          if (!pageLoaded || index !== elements.length - 2 || finalLandingScheduled) return;
          finalLandingScheduled = true;
          window.setTimeout(() => {
            index = elements.length - 1;
            renderElement(elements[index]);
            window.setTimeout(() => {
              sequenceComplete = true;
              hideWhenReady();
            }, 550);
          }, 420);
        };

        if (reducedMotion) {
          renderElement(elements[elements.length - 1]);
          sequenceComplete = true;
        } else {
          renderElement(elements[index]);
          const advanceElement = () => {
            index += 1;
            renderElement(elements[index]);
            if (index === elements.length - 2) {
              landOnFinalElement();
              return;
            }

            const number = index + 1;
            const delay = number <= 108 ? 8 : 32 + (number - 108) * 16;
            window.setTimeout(advanceElement, delay);
          };
          window.setTimeout(advanceElement, 8);
        }

        if (!pageLoaded) {
          window.addEventListener("load", () => {
            pageLoaded = true;
            landOnFinalElement();
            hideWhenReady();
          }, { once: true });
        }
        hideWhenReady();
      }
    }

    const pointerRoot = document.documentElement;
    if (window.matchMedia("(pointer: fine)").matches) {
      let pointerX = 0;
      let pointerY = 0;
      let animationFrame = 0;

      window.addEventListener("pointermove", (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (animationFrame) return;

        animationFrame = window.requestAnimationFrame(() => {
          pointerRoot.style.setProperty("--pointer-x", `${pointerX}px`);
          pointerRoot.style.setProperty("--pointer-y", `${pointerY}px`);
          animationFrame = 0;
        });
      }, { passive: true });

      const resetPointerEffect = () => {
        pointerRoot.style.setProperty("--pointer-x", "-1000px");
        pointerRoot.style.setProperty("--pointer-y", "-1000px");
      };
      window.addEventListener("pointerleave", resetPointerEffect);
      window.addEventListener("blur", resetPointerEffect);
    }

    window.CSIT_getEventAccent = function (event) {
      const variable = event && event.colorVar;
      if (typeof variable === "string" && /^--[\w-]+$/.test(variable)) {
        const color = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
        if (color) return color;
      }

      const atomicNumber = Number(event && event.number);
      const source = String((event && (event.element || event.title)) || "event");
      const seed = Number.isFinite(atomicNumber) && atomicNumber > 0
        ? atomicNumber
        : Array.from(source).reduce((total, character) => total + character.charCodeAt(0), 0);
      const hue = ((seed * 137.508) % 360 + 360) % 360;
      return `hsl(${hue.toFixed(1)} 52% 38%)`;
    };

        fetch("navbar.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("Navbar not found: " + response.status);
            }
        
            return response.text();
        })
        .then(data => {
            const navbarHost = document.getElementById("navbar");
            if (!navbarHost) return;

            navbarHost.innerHTML = data;
            const nav = navbarHost.querySelector("#nav_bar");
            const navLinks = nav.querySelector(".nav_links");
            const menuToggle = nav.querySelector(".nav-menu-toggle");
            const updateScrollState = () => nav.classList.toggle("is-scrolled", window.scrollY > 24);
            const currentPage = decodeURIComponent(window.location.pathname.split("/").pop() || "index.html").toLowerCase();

            navLinks.querySelectorAll("a").forEach(link => {
                const linkPage = decodeURIComponent(new URL(link.href, window.location.href).pathname.split("/").pop()).toLowerCase();
                if (linkPage === currentPage) link.setAttribute("aria-current", "page");
            });

            const setMenuOpen = open => {
                nav.classList.toggle("menu-open", open);
                document.body.classList.toggle("nav-menu-open", open);
                menuToggle.setAttribute("aria-expanded", String(open));
                menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
            };

            menuToggle.addEventListener("click", () => {
                const open = menuToggle.getAttribute("aria-expanded") !== "true";
                setMenuOpen(open);
                if (open) navLinks.querySelector("a").focus();
            });
            navLinks.addEventListener("click", event => {
                if (event.target.closest("a")) setMenuOpen(false);
            });
            document.addEventListener("keydown", event => {
                if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
                    setMenuOpen(false);
                    menuToggle.focus();
                }
            });
            window.addEventListener("resize", () => {
                if (window.innerWidth > 760 && menuToggle.getAttribute("aria-expanded") === "true") {
                    setMenuOpen(false);
                }
            });
            updateScrollState();
            window.addEventListener("scroll", updateScrollState, { passive: true });
        })
        .catch(error => {
            console.error("Navbar loading error:", error);
        });
    const footerHost = document.getElementById("footer");
    if (footerHost) {
        fetch("footer.html")
        .then(response => {
            if (!response.ok) {
                throw new Error("Footer not found: " + response.status);
            }

            return response.text();
        })
        .then(data => {
            footerHost.innerHTML = data;
        })
        .catch(error => {
            console.error("Footer loading error:", error);
        });
    }
    const canvas = document.getElementById("dots-canvas");
    const EVENTS = window.CSIT_EVENTS || [];
    
    //image ratio to be strictly 3:4
    const ICONS = {
      event1: `<img src="Images/Events/lowtea.png" alt="Low Tea with Profs event poster" style="width:100%; height:100%; object-fit:cover">`,
      event2: `<img src="Images/Events/LiqCry.png" alt="Green Synthesis Workshop event poster" style="width:100%; height:100%; object-fit:cover">`,
      event3: `<img src="Images/Events/lowtea.png" alt="Spectra Talks event poster" style="width:100%; height:100%; object-fit:cover">`,
      event4: `<img src="Images/Events/lowtea.png" alt="Titration Trail event poster" style="width:100%; height:100%; object-fit:cover">`,
      event5: `<img src="Images/Events/lowtea.png" alt="Open Lab Day event poster" style="width:100%; height:100%; object-fit:cover">`,

    };

    function orbitWatermark(){
      return `<svg class="orbit" viewBox="0 0 300 375" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="150" cy="330" rx="150" ry="52" fill="none" stroke="var(--paper)" stroke-width="1" transform="rotate(14 150 330)"/>
        <ellipse cx="150" cy="330" rx="150" ry="52" fill="none" stroke="var(--paper)" stroke-width="1" transform="rotate(-24 150 330)"/>
      </svg>`;
    }

    const AUTOPLAY_MS = 4600;
    const stack = document.getElementById('stack');
    if (stack) {
    const layers = [...stack.querySelectorAll('.layer')];
    const peekA = stack.querySelector('.peek-a');
    const peekB = stack.querySelector('.peek-b');
    const dashesEl = document.getElementById('dashes');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let current = 0;
    let activeLayer = 0;
    let timer = null;

    const STACK_STATES = [
      { transform:'translateY(0) scale(1)', opacity:1, zIndex:3 },
      { transform:'translateY(-8px) scale(.98)', opacity:.9, zIndex:2 },
      { transform:'translateY(-16px) scale(.96)', opacity:.8, zIndex:1 },
    ];
    const OUT_MOTION = [
      { transform:'translateY(0) scale(1)', opacity:1, offset:0 },
      { transform:'translateY(12px) scale(.96)', opacity:.86, offset:.3 },
      { transform:'translateY(48px) scale(.72)', opacity:0, offset:1 },
    ];
    const OUT_BLUR = [
      { filter:'blur(0px)', offset:0 },
      { filter:'blur(3px)', offset:.35 },
      { filter:'blur(12px)', offset:1 },
    ];
    const FRONT_MOTION = [
      { transform:'translateY(-10px) scale(.98)', opacity:.9, offset:0 },
      { transform:'translateY(-3px) scale(.995)', opacity:.97, offset:.72 },
      { transform:'translateY(0) scale(1)', opacity:1, offset:1 },
    ];
    const REAR_MOTION = [
      { transform:'translateY(-16px) scale(.96)', opacity:.8, offset:0 },
      { transform:'translateY(-10px) scale(.98)', opacity:.9, offset:1 },
    ];
    const FRONT_BLUR = [
      { filter:'blur(2px)', offset:0 },
      { filter:'blur(.5px)', offset:.7 },
      { filter:'blur(0px)', offset:1 },
    ];
    const REAR_BLUR = [
      { filter:'blur(4px)', offset:0 },
      { filter:'blur(2px)', offset:1 },
    ];

    function paint(layerEl, ev){
      const art = layerEl.querySelector('.art');
      const accent = window.CSIT_getEventAccent(ev);
      art.style.background = `radial-gradient(120% 100% at 30% 15%, color-mix(in srgb, ${accent} 80%, white 8%), ${accent} 65%)`;
      art.innerHTML = `${orbitWatermark()}${ICONS[ev.icon] || ''}`;
      layerEl.style.setProperty('--accent', accent);
      layerEl.querySelector('.tag').textContent = `${ev.element} · ${ev.number}`;
      layerEl.querySelector('.title').textContent = ev.title;
      const dateEl = layerEl.querySelector('.date');
      dateEl.textContent = ev.date;
      dateEl.style.color = accent;
      layerEl.querySelector('.desc').textContent = ev.desc;
    }

    function buildDashes(){
      dashesEl.innerHTML = '';
      EVENTS.forEach((_, i) => {
        const d = document.createElement('span');
        d.className = 'dash' + (i === current ? ' on' : '');
        dashesEl.appendChild(d);
      });
    }

    function paintPeeks(){
      const next = EVENTS[(current + 1) % EVENTS.length];
      const after = EVENTS[(current + 2) % EVENTS.length];
      const nextAccent = window.CSIT_getEventAccent(next);
      const afterAccent = window.CSIT_getEventAccent(after);
      peekA.style.background = `color-mix(in srgb, ${nextAccent} 55%, var(--card))`;
      peekB.style.background = `color-mix(in srgb, ${afterAccent} 40%, var(--card))`;
    }

    function setLayerState(layer, state){
      layer.style.zIndex = state.zIndex;
      layer.style.transform = state.transform;
      layer.style.opacity = state.opacity;
      layer.style.filter = state.zIndex === 3 ? 'blur(0)' : `blur(${state.zIndex === 2 ? 4 : 8}px)`;
    }

    function syncQueueState(order){
      order.forEach((eventIndex, i) => {
        const layer = layers[i];
        paint(layer, EVENTS[eventIndex]);
        setLayerState(layer, STACK_STATES[i]);
      });
    }

    function advance(step = 1){
      if (step !== 1 && step !== -1){
        current = (current + step + EVENTS.length) % EVENTS.length;
        const queue = [current, (current + 1) % EVENTS.length, (current + 2) % EVENTS.length];
        layers.forEach((layer, i) => {
          layer.getAnimations().forEach(a => a.cancel());
        });
        syncQueueState(queue);
        activeLayer = 0;
        paintPeeks();
        buildDashes();
        return;
      }

      current = (current + step + EVENTS.length) % EVENTS.length;
      const outgoingIndex = activeLayer;
      const frontIndex = (activeLayer + 1) % layers.length;
      const rearIndex = (activeLayer + 2) % layers.length;
      const outgoing = layers[outgoingIndex];
      const front = layers[frontIndex];
      const rear = layers[rearIndex];

      layers.forEach(layer => layer.getAnimations().forEach(a => a.cancel()));

      const queue = [current, (current + 1) % EVENTS.length, (current + 2) % EVENTS.length];
      const frontEvent = queue[0];
      const nextEvent = queue[1];
      const rearEvent = queue[2];

      paint(front, EVENTS[frontEvent]);
      paint(layers[(frontIndex + 1) % layers.length], EVENTS[nextEvent]);
      paint(rear, EVENTS[rearEvent]);
      paintPeeks();
      buildDashes();

      if (reduceMotion){
        layers.forEach((layer, i) => {
          setLayerState(layer, STACK_STATES[i]);
          layer.classList.toggle('active', i === frontIndex);
        });
        activeLayer = frontIndex;
        return;
      }

      setLayerState(outgoing, STACK_STATES[0]);
      setLayerState(front, STACK_STATES[1]);
      setLayerState(rear, STACK_STATES[2]);

      const outMotion = outgoing.animate(OUT_MOTION, { duration:1000, easing:'cubic-bezier(.33,1,.68,1)', fill:'forwards' });
      const outBlur = outgoing.animate(OUT_BLUR, { duration:1000, easing:'ease-in', fill:'forwards' });
      const frontMotion = front.animate(FRONT_MOTION, { duration:1000, easing:'cubic-bezier(.22,1,.36,1)', fill:'forwards' });
      const frontBlur = front.animate(FRONT_BLUR, { duration:1000, easing:'ease-out', fill:'forwards' });
      const rearMotion = rear.animate(REAR_MOTION, { duration:1000, easing:'cubic-bezier(.22,1,.36,1)', fill:'forwards' });
      const rearBlur = rear.animate(REAR_BLUR, { duration:1000, easing:'ease-out', fill:'forwards' });

      frontMotion.onfinish = () => {
        activeLayer = frontIndex;
        layers.forEach((layer, i) => {
          setLayerState(layer, STACK_STATES[(i - activeLayer + layers.length) % layers.length]);
          layer.classList.toggle('active', i === activeLayer);
        });
        [outMotion, outBlur, frontMotion, frontBlur, rearMotion, rearBlur].forEach(animation => animation.cancel());
      };
    }

    function resetTimer(){
      if (reduceMotion) return;
      clearInterval(timer);
      timer = setInterval(() => advance(1), AUTOPLAY_MS);
    }

    // init
    paint(layers[0], EVENTS[0]);
    paint(layers[1], EVENTS[1]);
    paint(layers[2], EVENTS[2]);
    layers[0].classList.add('active');
    layers.forEach((layer, i) => setLayerState(layer, STACK_STATES[i]));
    paintPeeks();
    buildDashes();
    resetTimer();

    stack.addEventListener('click', () => { advance(1); resetTimer(); });
    stack.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(1); resetTimer(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); advance(-1); resetTimer(); }
    });
    dashesEl.addEventListener('click', (e) => {
      const idx = [...dashesEl.children].indexOf(e.target);
      if (idx > -1) { advance(idx - current); resetTimer(); }
    });
    }


if (canvas) {
  const ctx = canvas.getContext("2d");
}

