(function () {
  const slider = document.querySelector(".slider");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const leftarr = document.querySelector(".left-arrow");
  const rightarr = document.querySelector(".right-arrow");

  //State Variables
  let isDragging = false;
  let currentIndex = 0;
  let animationID = 0;
  let startPosition = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  // --- Core Helpers ---
  //get touch or mouse position;
  const getPositionX = (e) => {
    return e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  }

  //to snap slider position in place by index
  const setPositionByIndex = () => {
    currentTranslate = currentIndex * -slider.offsetWidth;
    prevTranslate = currentTranslate;
    setSliderPosition();
  }

  //for slider animation
  const setSliderPosition = () => {
    slider.style.transform = `translateX(${currentTranslate}px)`;
    updateActiveDot();
  }

  //dot active animation
  const updateActiveDot = () => {
    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);
    });
  }

  const goToSlide = (index) => {
    currentIndex = Math.max(0, Math.min(index, slides.length - 1));
    setPositionByIndex();
  };

  const prevSlide = () => goToSlide(currentIndex - 1);
  const nextSlide = () => goToSlide(currentIndex + 1);

  // --- Drag Handlers ---
  const onDragStart = (e, index) => {
    isDragging = true;
    startPosition = getPositionX(e);
    currentIndex = index;
    slider.classList.add("grabbing");
    animationID = requestAnimationFrame(animation);
  };

  const onDragMove = (e) => {
    if (!isDragging) return;
    const currentPosition = getPositionX(e);
    currentTranslate = prevTranslate + currentPosition - startPosition;
  };

  const onDragEnd = () => {
    if (!isDragging) return;
    isDragging = false;

    const moveBy = currentTranslate - prevTranslate;

    if (moveBy < -100) nextSlide();
    else if (moveBy > 100) prevSlide();
    else setPositionByIndex();

    cancelAnimationFrame(animationID);
    slider.classList.remove("grabbing");
  };

  //slider animation
  const animation = () => {
    setSliderPosition();
    if (isDragging) requestAnimationFrame(animation);
  }

  // --- Setup EventListeners ---
  const setEventListeners = () => {
    slides.forEach((slide, index) => {
      ["mousedown", "touchstart"].forEach((evt) => {
        slide.addEventListener(evt, (e) => onDragStart(e, index));
      });
      ["mousemove", "touchmove"].forEach((evt) => {
        slide.addEventListener(evt, onDragMove);
      });
      ["mouseup", "mouseleave", "touchend", "touchleave"].forEach((evt) => {
        slide.addEventListener(evt, onDragEnd);
      });

      //Prevent default image grabbing animation
      slide
        .querySelector("img")
        ?.addEventListener("dragstart", (e) => e.preventDefault());
    });

    //Dots Event
    dots.forEach((dot, index) => {
      dot.addEventListener("click", (e) => goToSlide(index));
    });

    //Click Event
    leftarr.addEventListener("click", (e) => prevSlide());
    rightarr.addEventListener("click", (e) => nextSlide());

    // Disable Default Right Click Menu
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    });
  };

  //Init
  setEventListeners();
  setPositionByIndex();
})();
