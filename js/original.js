(function () {
  const slider = document.querySelector(".slider");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const dots = Array.from(document.querySelectorAll(".dot"));
  const leftarr = document.querySelector(".left-arrow");
  const rightarr = document.querySelector(".right-arrow");

  //State Variables
  let isDragging = false,
    currentIndex = 0,
    animationID = 0,
    startPosition = 0,
    currentTranslate = 0,
    prevTranslate = 0;

  //Touch and Mouse Event Handlers
  function touchStart(e, index) {
    isDragging = true;
    startPosition = getPositionX(e);
    currentIndex = index;

    animationID = requestAnimationFrame(animation);
    slider.classList.add("grabbing");
  }

  function touchMove(e) {
    if (isDragging) {
      const currentPosition = getPositionX(e);
      currentTranslate = prevTranslate + currentPosition - startPosition;
    }
  }

  function touchEnd(e) {
    isDragging = false;

    const moveBy = currentTranslate - prevTranslate;

    if (moveBy < -100 && currentIndex < slides.length - 1) {
      currentIndex += 1;
    }

    if (moveBy > 100 && currentIndex > 0) {
      currentIndex -= 1;
    }

    setPositionByIndex();

    cancelAnimationFrame(animationID);
    slider.classList.remove("grabbing");
  }


  //--Helper Functions
  //get touch or mouse position;
  function getPositionX(e) {
    return e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
  }

  //for slider animation
  function setSliderPosition() {
    slider.style.transform = `translateX(${currentTranslate}px)`;
    setDotActive();
  }

  //to snap slider position in place by index
  function setPositionByIndex() {
    currentTranslate = currentIndex * -slider.offsetWidth;
    prevTranslate = currentTranslate;
    setSliderPosition();
  }

  //dot active animation
  function setDotActive() {
    dots.forEach((dot) => dot.classList.remove("active"));
    dots[currentIndex].classList.add("active");
  }

  //slider animation
  function animation() {
    setSliderPosition();
    if (isDragging) requestAnimationFrame(animation);
  }


    //Add EventListeners
  function setEventListeners(){
    slides.forEach((slide, index) => {
      slide.addEventListener("mousedown", (e) => touchStart(e, index));
      slide.addEventListener("mousemove", touchMove);
      slide.addEventListener("mouseup", touchEnd);
      slide.addEventListener("mouseleave", touchEnd);
  
      //Touch Event
      slide.addEventListener("touchstart", (e) => touchStart(e, index));
      slide.addEventListener("touchmove", touchMove);
      slide.addEventListener("touchend", touchEnd);
      slide.addEventListener("touchleave", touchEnd);
  
      //Prevent default image grabbing animation
      const slideImg = slide.querySelector("img");
      slideImg.addEventListener("dragstart", (e) => e.preventDefault());
    });
  
    //Dots Event
    dots.forEach((dot, index) => {
      dot.addEventListener("click", (e) => {
        currentIndex = index;
        setPositionByIndex();

      });
    });

    //Click Event
    leftarr.addEventListener("click", (e) => {
      if(currentIndex > 0){
        currentIndex -= 1;
      }
      setPositionByIndex();
    })
    rightarr.addEventListener("click", (e) => {
      if(currentIndex < slides.length - 1){
        currentIndex += 1;
      }
      setPositionByIndex();
    })
    
    // Disable Default Right Click Menu
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    });
  }

  //Init
  setEventListeners();
  setPositionByIndex();
})();
