(function () {
  const slider = document.querySelector(".slider");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const leftArrow = document.querySelector(".left-arrow");
  const rightArrow = document.querySelector(".right-arrow");

  // State
  let isDragging = false;
  let currentIndex = 0;
  let animationID = 0;
  let startX = 0;
  let currentTranslate = 0;
  let prevTranslate = 0;

  // --- Core Helpers ---
  const getPositionX = (e) =>
    e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;

  const setSliderPosition = () => {
    slider.style.transform = `translateX(${currentTranslate}px)`;
    updateActiveDot();
  };

  const setPositionByIndex = () => {
    currentTranslate = currentIndex * -slider.offsetWidth;
    prevTranslate = currentTranslate;
    setSliderPosition();
  };

  const updateActiveDot = () => {
    dots.forEach((dot, i) =>
      dot.classList.toggle("active", i === currentIndex)
    );
  };

  const goToSlide = (index) => {
    currentIndex = Math.max(0, Math.min(index, slides.length - 1));
    setPositionByIndex();
  };

  const nextSlide = () => goToSlide(currentIndex + 1);
  const prevSlide = () => goToSlide(currentIndex - 1);

  // --- Drag Handlers ---
  const onDragStart = (e, index) => {
    isDragging = true;
    startX = getPositionX(e);
    currentIndex = index;
    slider.classList.add("grabbing");
    animationID = requestAnimationFrame(animation);
  };

  const onDragMove = (e) => {
    if (!isDragging) return;
    const currentX = getPositionX(e);
    currentTranslate = prevTranslate + currentX - startX;
  };

  const onDragEnd = () => {
    if (!isDragging) return;
    isDragging = false;

    const movedBy = currentTranslate - prevTranslate;

    if (movedBy < -100) nextSlide();
    else if (movedBy > 100) prevSlide();
    else setPositionByIndex();

    cancelAnimationFrame(animationID);
    slider.classList.remove("grabbing");
  };

  const animation = () => {
    setSliderPosition();
    if (isDragging) requestAnimationFrame(animation);
  };

  // --- Setup Listeners ---
  const setEventListeners = () => {
    slides.forEach((slide, index) => {
      ["mousedown", "touchstart"].forEach((evt) =>
        slide.addEventListener(evt, (e) => onDragStart(e, index))
      );
      ["mousemove", "touchmove"].forEach((evt) =>
        slide.addEventListener(evt, onDragMove)
      );
      ["mouseup", "mouseleave", "touchend", "touchcancel"].forEach((evt) =>
        slide.addEventListener(evt, onDragEnd)
      );

      // Prevent default drag behavior on images
      slide.querySelector("img")?.addEventListener("dragstart", (e) =>
        e.preventDefault()
      );
    });

    dots.forEach((dot, index) =>
      dot.addEventListener("click", () => goToSlide(index))
    );

    leftArrow.addEventListener("click", prevSlide);
    rightArrow.addEventListener("click", nextSlide);

    document.addEventListener("contextmenu", (e) => e.preventDefault());
  };

  // Init
  setEventListeners();
  setPositionByIndex();
})();
