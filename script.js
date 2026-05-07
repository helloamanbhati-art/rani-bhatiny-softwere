const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const carousels = document.querySelectorAll("[data-carousel]");

carousels.forEach((carousel) => {
  const track = carousel.querySelector(".carousel-track");
  const slides = Array.from(carousel.querySelectorAll(".jewel-slide"));
  const previousButton = carousel.querySelector("[data-carousel-prev]");
  const nextButton = carousel.querySelector("[data-carousel-next]");
  const dotsContainer = carousel.querySelector("[data-carousel-dots]");
  const windowElement = carousel.querySelector(".carousel-window");

  if (!track || slides.length === 0 || !previousButton || !nextButton || !dotsContainer || !windowElement) {
    return;
  }

  let index = 0;
  let maxIndex = 0;
  let autoPlayId;
  let startX = 0;
  let currentX = 0;

  function slidesPerView() {
    return window.innerWidth <= 760 ? 1 : 2;
  }

  function rebuildDots() {
    dotsContainer.innerHTML = "";

    for (let position = 0; position <= maxIndex; position += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("aria-label", `Go to jewellery slide ${position + 1}`);
      dot.addEventListener("click", () => {
        index = position;
        update();
        restartAutoPlay();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function update() {
    maxIndex = Math.max(0, slides.length - slidesPerView());
    index = Math.min(index, maxIndex);

    const gap = parseFloat(window.getComputedStyle(track).gap) || 0;
    const step = slides[0].getBoundingClientRect().width + gap;
    track.style.transform = `translateX(-${index * step}px)`;

    dotsContainer.querySelectorAll(".carousel-dot").forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === index);
    });
  }

  function goNext() {
    index = index >= maxIndex ? 0 : index + 1;
    update();
  }

  function goPrevious() {
    index = index <= 0 ? maxIndex : index - 1;
    update();
  }

  function restartAutoPlay() {
    window.clearInterval(autoPlayId);
    autoPlayId = window.setInterval(goNext, 2800);
  }

  previousButton.addEventListener("click", () => {
    goPrevious();
    restartAutoPlay();
  });

  nextButton.addEventListener("click", () => {
    goNext();
    restartAutoPlay();
  });

  windowElement.addEventListener("touchstart", (event) => {
    startX = event.touches[0].clientX;
    currentX = startX;
    window.clearInterval(autoPlayId);
  }, { passive: true });

  windowElement.addEventListener("touchmove", (event) => {
    currentX = event.touches[0].clientX;
  }, { passive: true });

  windowElement.addEventListener("touchend", () => {
    const difference = currentX - startX;

    if (Math.abs(difference) > 50) {
      if (difference < 0) {
        goNext();
      } else {
        goPrevious();
      }
    }

    restartAutoPlay();
  });

  window.addEventListener("resize", () => {
    const oldMaxIndex = maxIndex;
    maxIndex = Math.max(0, slides.length - slidesPerView());

    if (oldMaxIndex !== maxIndex || dotsContainer.children.length !== maxIndex + 1) {
      rebuildDots();
    }

    update();
  });

  maxIndex = Math.max(0, slides.length - slidesPerView());
  rebuildDots();
  update();
  restartAutoPlay();
});
