document.addEventListener("DOMContentLoaded", () => {
  // Mobile navigation
  const menuButton = document.querySelector(".menu-bar");
  const menuPanel = document.querySelector(".menu-links");

  if (menuButton && menuPanel) {
    const closeMenu = () => {
      menuPanel.classList.remove("is-open");
      menuButton.classList.remove("active");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
    };

    menuButton.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = menuPanel.classList.toggle("is-open");
      menuButton.classList.toggle("active", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation",
      );
    });

    menuPanel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        !menuPanel.contains(event.target) &&
        !menuButton.contains(event.target)
      )
        closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  // Scroll reveal, with a graceful fallback for older browsers.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" },
    );

    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${(index % 4) * 65}ms`;
      revealObserver.observe(item);
    });
    // Progressive enhancement: CSS animations activate only after JS is ready.
    document.documentElement.classList.add("js-enabled");
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Creative category filters.
  const filterButtons = document.querySelectorAll(".filter-button");
  const creativeCards = Array.from(document.querySelectorAll(".creative-card"));

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      creativeCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
      });
    });
  });

  // Portfolio video playback controls
  const videos = document.querySelectorAll(".video-card video");

  videos.forEach((video) => {
    // Pause all other videos when one starts playing
    video.addEventListener("play", () => {
      videos.forEach((otherVideo) => {
        if (otherVideo !== video && !otherVideo.paused) {
          otherVideo.pause();
        }
      });
    });

    // Disable right-click context menu on videos
    video.addEventListener("contextmenu", (event) => {
      event.preventDefault();
    });

    // Report video loading errors
    video.addEventListener("error", () => {
      console.error("Video playback error:", {
        source: video.currentSrc,
        errorCode: video.error?.code,
        errorMessage: video.error?.message,
      });
    });

    // Confirm successful video loading
    video.addEventListener("loadedmetadata", () => {
      console.log("Video metadata loaded:", video.currentSrc);
    });
  });

  // Fullscreen creative preview. Supports image, video and PDF entries.
  const dialog = document.getElementById("creative-preview");
  const stage = document.getElementById("preview-stage");
  const title = document.getElementById("preview-title");
  const kicker = document.getElementById("preview-kicker");
  const description = document.getElementById("preview-description");
  const openLink = document.getElementById("preview-open-link");
  const closeButton = dialog?.querySelector(".preview-close");
  const navButtons = dialog?.querySelectorAll(".preview-nav");
  let currentIndex = -1;
  let visibleCards = [];

  const refreshVisibleCards = () => {
    visibleCards = creativeCards.filter((card) => !card.hidden);
  };

  const renderPreview = (index) => {
    refreshVisibleCards();
    if (!visibleCards.length) return;
    currentIndex = (index + visibleCards.length) % visibleCards.length;
    const card = visibleCards[currentIndex];
    const kind = card.dataset.kind || "image";
    const src = card.dataset.src;
    const cardTitle = card.dataset.title || "Creative work";
    const cardDescription = card.dataset.description || "Portfolio selection";

    title.textContent = cardTitle;
    kicker.textContent =
      kind === "pdf"
        ? "PDF / ONEPAGER"
        : kind === "video"
          ? "REEL / MOTION"
          : "CREATIVE WORK";
    description.textContent = cardDescription;
    stage.replaceChildren();

    // replacing this
    openLink.hidden = !src || kind === "pdf";
    openLink.href = src || "#";

    // openLink.hidden = !src; // enable this code to user download option
    //openLink.href = src || "#";

    if (kind === "video") {
      const video = document.createElement("video");
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      video.controlsList = "nodownload";
      video.disablePictureInPicture = true;
      video.src = src;
      if (card.dataset.poster) video.poster = card.dataset.poster;
      stage.append(video);
      video.play().catch(() => {});

      // replaced for download disble
    } else if (kind === "pdf") {
      const frame = document.createElement("iframe");

      frame.src = `${src}#toolbar=0&navpanes=0&scrollbar=1&view=FitH`;
      frame.title = `${cardTitle} PDF preview`;

      frame.setAttribute("loading", "lazy");
      frame.setAttribute("referrerpolicy", "no-referrer");

      stage.append(frame);
    } else {
      const image = document.createElement("img");
      image.src = src;
      image.alt = card.querySelector("img")?.alt || cardTitle;
      stage.append(image);
    }
  };

  const closePreview = () => {
    if (dialog?.open) dialog.close();
    document.body.classList.remove("dialog-open");
    stage.querySelectorAll("video").forEach((video) => video.pause());
    stage.replaceChildren();
  };

  creativeCards.forEach((card) => {
    card.addEventListener("click", () => {
      refreshVisibleCards();
      const index = visibleCards.indexOf(card);
      renderPreview(index);
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
        document.body.classList.add("dialog-open");
      }
    });
  });

  closeButton?.addEventListener("click", closePreview);
  navButtons?.forEach((button) => {
    button.addEventListener("click", () =>
      renderPreview(currentIndex + Number(button.dataset.step)),
    );
  });

  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) closePreview();
  });
  dialog?.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    stage.querySelectorAll("video").forEach((video) => video.pause());
  });
  document.addEventListener("keydown", (event) => {
    if (!dialog?.open) return;
    if (event.key === "ArrowRight") renderPreview(currentIndex + 1);
    if (event.key === "ArrowLeft") renderPreview(currentIndex - 1);
  });

  // Current year in the footer.
  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());
});
