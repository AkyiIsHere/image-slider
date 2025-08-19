class Slider {
  constructor(containerSelector) {
    this.container = document.querySelector(containerSelector);
    this.slider = this.container.querySelector(".slider");
    this.slides = Array.from(this.container.querySelectorAll(".slide"));
    this.dots = Array.from(this.container.querySelectorAll(".dot"));
    this.leftarr = this.container.querySelector(".left-arrow");
    this.rightarr = this.container.querySelector(".right-arrow");

    //State Variables
    this.isDragging = false;
    this.currentIndex = 0;
    this.animationID = 0;
    this.startPosition = 0;
    this.currentTranslate = 0;
    this.prevTranslate = 0;

    this.init();
  }

  // --- Core Helpers ---
  //get touch or mouse position;
  getPositionX = (e) => {
    return e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  };

  //to snap slider position in place by index
  setPositionByIndex = () => {
    this.currentTranslate = this.currentIndex * -this.slider.offsetWidth;
    this.prevTranslate = this.currentTranslate;
    this.setSliderPosition();
  };

  //for slider animation
  setSliderPosition = () => {
    this.slider.style.transform = `translateX(${this.currentTranslate}px)`;
    this.updateActiveDot();
  };

  //dot active animation
  updateActiveDot = () => {
    this.dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === this.currentIndex);
    });
  };

  goToSlide = (index) => {
    this.currentIndex = Math.max(0, Math.min(index, this.slides.length - 1));
    this.setPositionByIndex();
  };

  prevSlide = () => this.goToSlide(this.currentIndex - 1);
  nextSlide = () => this.goToSlide(this.currentIndex + 1);

  // --- Drag Handlers ---
  onDragStart = (e, index) => {
    this.isDragging = true;
    this.startPosition = this.getPositionX(e);
    this.currentIndex = index;
    this.slider.classList.add("grabbing");
    this.animationID = requestAnimationFrame(this.animation);
  };

  onDragMove = (e) => {
    if (!this.isDragging) return;
    const currentPosition = this.getPositionX(e);
    this.currentTranslate = this.prevTranslate + currentPosition - this.startPosition;
  };

  onDragEnd = () => {
    if (!this.isDragging) return;
    this.isDragging = false;

    const moveBy = this.currentTranslate - this.prevTranslate;

    if (moveBy < -100) this.nextSlide();
    else if (moveBy > 100) this.prevSlide();
    else this.setPositionByIndex();

    cancelAnimationFrame(this.animationID);
    this.slider.classList.remove("grabbing");
  };

  //slider animation
  animation = () => {
    this.setSliderPosition();
    if (this.isDragging) requestAnimationFrame(this.animation);
  };

  // --- Setup EventListeners ---
  setEventListeners = () => {
    this.slides.forEach((slide, index) => {
      ["mousedown", "touchstart"].forEach((evt) => {
        slide.addEventListener(evt, (e) => this.onDragStart(e, index));
      });
      ["mousemove", "touchmove"].forEach((evt) => {
        slide.addEventListener(evt, this.onDragMove);
      });
      ["mouseup", "mouseleave", "touchend", "touchleave"].forEach((evt) => {
        slide.addEventListener(evt, this.onDragEnd);
      });

      //Prevent default image grabbing animation
      slide
        .querySelector("img")
        ?.addEventListener("dragstart", (e) => e.preventDefault());
    });

    //Dots Event
    this.dots.forEach((dot, index) => {
      dot.addEventListener("click", (e) => this.goToSlide(index));
    });

    //Click Event
    this.leftarr?.addEventListener("click", (e) => this.prevSlide());
    this.rightarr?.addEventListener("click", (e) => this.nextSlide());

    // Disable Default Right Click Menu
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    });
  };

  // --- init ----
  init() {
    this.setEventListeners();
    this.setPositionByIndex();
  }
}

// Usage
const mySlider = new Slider(".slide-container");