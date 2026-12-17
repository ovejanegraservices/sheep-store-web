const showcase = document.querySelector("#product-showcase");
const showcaseImages = Array.from(document.querySelectorAll("[data-showcase-image]"));
const showcaseButtons = Array.from(document.querySelectorAll("[data-showcase-slide]"));
const showcaseWord = document.querySelector("#showcase-word");
const showcaseCategory = document.querySelector("#showcase-category");
const showcaseTitle = document.querySelector("#showcase-title");
const showcasePlayButton = document.querySelector("#showcase-play");
const previousButton = document.querySelector("[data-showcase-previous]");
const nextButton = document.querySelector("[data-showcase-next]");

if (
  showcase instanceof HTMLElement &&
  showcaseImages.length === 3 &&
  showcaseButtons.length === 3 &&
  showcaseWord instanceof HTMLElement &&
  showcaseCategory instanceof HTMLElement &&
  showcaseTitle instanceof HTMLElement &&
  showcasePlayButton instanceof HTMLButtonElement &&
  previousButton instanceof HTMLButtonElement &&
  nextButton instanceof HTMLButtonElement
) {
  const products = [
    { tone: "computing", category: "COMPUTACIÓN", title: "PC de escritorio", word: "COMPUTACIÓN" },
    { tone: "audio", category: "AUDIO", title: "Audífonos inalámbricos", word: "AUDIO" },
    { tone: "gaming", category: "GAMING", title: "Teclado mecánico", word: "GAMING" },
  ];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sequence = [1, 2, 0];
  let activeIndex = 0;
  let sequenceIndex = 0;
  let sequenceTimer = 0;
  let transitionTimer = 0;
  let wordTimer = 0;
  let isPlaying = false;
  let isTransitioning = false;
  let outgoingImage = null;
  let incomingImage = null;
  let pointerStart = null;

  const updateProduct = (index) => {
    const product = products[index];

    activeIndex = index;
    showcase.dataset.tone = product.tone;
    showcaseImages.forEach((image, imageIndex) => {
      image.setAttribute("aria-hidden", String(imageIndex !== index));
    });
    showcaseButtons.forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", String(buttonIndex === index));
    });
    showcaseCategory.textContent = product.category;
    showcaseTitle.textContent = product.title;
    window.clearTimeout(wordTimer);
    if (reducedMotion.matches) {
      showcaseWord.textContent = product.word;
      showcaseWord.classList.remove("is-changing");
      return;
    }

    showcaseWord.classList.add("is-changing");
    wordTimer = window.setTimeout(() => {
      showcaseWord.textContent = product.word;
      showcaseWord.classList.remove("is-changing");
    }, 140);
  };

  const finishTransition = () => {
    window.clearTimeout(transitionTimer);
    transitionTimer = 0;
    isTransitioning = false;
    if (outgoingImage instanceof HTMLImageElement) {
      outgoingImage.classList.remove("is-leaving", "is-forward", "is-backward", "is-active");
    }
    if (incomingImage instanceof HTMLImageElement) {
      incomingImage.classList.remove("is-entering", "is-forward", "is-backward");
      incomingImage.classList.add("is-active");
    }
    outgoingImage = null;
    incomingImage = null;
  };

  const goToProduct = (index, direction) => {
    if (isTransitioning || index < 0 || index >= products.length || index === activeIndex) return false;

    const previousImage = showcaseImages[activeIndex];
    const nextImage = showcaseImages[index];
    updateProduct(index);

    if (reducedMotion.matches) {
      previousImage.classList.remove("is-active");
      nextImage.classList.add("is-active");
      return true;
    }

    isTransitioning = true;
    outgoingImage = previousImage;
    incomingImage = nextImage;
    const directionClass = direction > 0 ? "is-forward" : "is-backward";
    previousImage.classList.remove("is-active");
    previousImage.classList.add("is-leaving", directionClass);
    nextImage.classList.add("is-entering", directionClass);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!isTransitioning) return;
        nextImage.classList.remove("is-entering", "is-forward", "is-backward");
        nextImage.classList.add("is-active");
      });
    });

    transitionTimer = window.setTimeout(finishTransition, 1000);
    return true;
  };

  const stopSequence = () => {
    window.clearTimeout(sequenceTimer);
    sequenceTimer = 0;
    isPlaying = false;
    showcasePlayButton.setAttribute("aria-label", "Repetir animación del escaparate");
  };

  const advanceSequence = () => {
    if (!isPlaying) return;
    if (sequenceIndex >= sequence.length) {
      stopSequence();
      return;
    }

    goToProduct(sequence[sequenceIndex], 1);
    sequenceIndex += 1;
    sequenceTimer = window.setTimeout(advanceSequence, 1400);
  };

  const startSequence = () => {
    if (isTransitioning) return;
    stopSequence();
    sequenceIndex = 0;
    isPlaying = true;
    showcasePlayButton.setAttribute("aria-label", "Pausar animación del escaparate");
    if (activeIndex !== 0) goToProduct(0, -1);
    sequenceTimer = window.setTimeout(advanceSequence, 1150);
  };

  showcaseButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      stopSequence();
      goToProduct(index, index > activeIndex ? 1 : -1);
    });
  });

  previousButton.addEventListener("click", () => {
    stopSequence();
    goToProduct((activeIndex + products.length - 1) % products.length, -1);
  });

  nextButton.addEventListener("click", () => {
    stopSequence();
    goToProduct((activeIndex + 1) % products.length, 1);
  });

  showcasePlayButton.addEventListener("click", () => {
    if (isPlaying) {
      stopSequence();
      return;
    }
    startSequence();
  });

  showcase.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    stopSequence();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (activeIndex + direction + products.length) % products.length;
    goToProduct(nextIndex, direction);
  });

  showcase.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary) return;
    pointerStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });

  window.addEventListener("pointerup", (event) => {
    if (!pointerStart || pointerStart.id !== event.pointerId) return;
    const deltaX = event.clientX - pointerStart.x;
    const deltaY = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    stopSequence();
    const direction = deltaX < 0 ? 1 : -1;
    const nextIndex = (activeIndex + direction + products.length) % products.length;
    goToProduct(nextIndex, direction);
  });

  window.addEventListener("pointercancel", () => {
    pointerStart = null;
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSequence();
  });

  reducedMotion.addEventListener("change", (event) => {
    if (!event.matches) return;
    stopSequence();
    finishTransition();
  });

  if (!reducedMotion.matches && !document.hidden) {
    sequenceTimer = window.setTimeout(startSequence, 850);
  }
}
