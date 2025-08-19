class Slider {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    console.log(this.container);
    this.slider = this.container.querySelector(".slider");
    this.slides = Array.from(this.container.querySelectorAll(".slide"));
    this.dots = Array.from(this.container.querySelectorAll(".dot"));
    this.leftArrow = this.container.querySelector(".left-arrow");
    this.rightArrow = this.container.querySelector(".right-arrow");

    // State
    this.isDragging = false;
    this.currentIndex = 0;
    this.animationID = 0;
    this.startX = 0;
    this.currentTranslate = 0;
    this.prevTranslate = 0;

    this.init();
  }

  // --- Core Helpers ---
  getPositionX(e) {
    return e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  }

  setSliderPosition() {
    this.slider.style.transform = `translateX(${this.currentTranslate}px)`;
    this.updateActiveDot();
  }

  setPositionByIndex() {
    this.currentTranslate = this.currentIndex * -this.slider.offsetWidth;
    this.prevTranslate = this.currentTranslate;
    this.setSliderPosition();
  }

  updateActiveDot() {
    this.dots.forEach((dot, i) =>
      dot.classList.toggle("active", i === this.currentIndex)
    );
  }

  goToSlide(index) {
    this.currentIndex = Math.max(0, Math.min(index, this.slides.length - 1));
    this.setPositionByIndex();
  }

  nextSlide() {
    this.goToSlide(this.currentIndex + 1);
  }

  prevSlide() {
    this.goToSlide(this.currentIndex - 1);
  }

  // --- Drag Handlers ---
  onDragStart(e, index) {
    this.isDragging = true;
    this.startX = this.getPositionX(e);
    this.currentIndex = index;
    this.slider.classList.add("grabbing");
    this.animationID = requestAnimationFrame(this.animation.bind(this));
  }

  onDragMove(e) {
    if (!this.isDragging) return;
    const currentX = this.getPositionX(e);
    this.currentTranslate = this.prevTranslate + currentX - this.startX;
  }

  onDragEnd() {
    if (!this.isDragging) return;
    this.isDragging = false;

    const movedBy = this.currentTranslate - this.prevTranslate;

    if (movedBy < -100) this.nextSlide();
    else if (movedBy > 100) this.prevSlide();
    else this.setPositionByIndex();

    cancelAnimationFrame(this.animationID);
    this.slider.classList.remove("grabbing");
  }

  animation() {
    this.setSliderPosition();
    if (this.isDragging) requestAnimationFrame(this.animation.bind(this));
  }

  // --- Setup Listeners ---
  setEventListeners() {
    this.slides.forEach((slide, index) => {
      ["mousedown", "touchstart"].forEach((evt) =>
        slide.addEventListener(evt, (e) => this.onDragStart(e, index))
      );
      ["mousemove", "touchmove"].forEach((evt) =>
        slide.addEventListener(evt, (e) => this.onDragMove(e))
      );
      ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach((evt) =>
        slide.addEventListener(evt, () => this.onDragEnd())
      );

      // Prevent default drag behavior on images
      slide.querySelector("img")?.addEventListener("dragstart", (e) =>
        e.preventDefault()
      );
    });

    this.dots.forEach((dot, index) =>
      dot.addEventListener("click", () => this.goToSlide(index))
    );

    this.leftArrow?.addEventListener("click", () => this.prevSlide());
    this.rightArrow?.addEventListener("click", () => this.nextSlide());

    document.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  // --- Init ---
  init() {
    this.setEventListeners();
    this.setPositionByIndex();
  }
}

// Usage
const mySlider = new Slider(".slide-container");
