// ================================
// Data
// ================================
const sliderData = [
    { title: "Whispers of Eternity", img: "images/img1.jpg" },
    { title: "Fragments of Dawn", img: "images/img2.jpg" },
    { title: "The Silent Horizon", img: "images/img3.jpg" },
    { title: "Echoes of Tomorrow", img: "images/img4.jpg" },
    { title: "Velvet Shadows", img: "images/img5.jpg" },
    { title: "Celestial Drift", img: "images/img6.jpg" },
    { title: "Bloom of Infinity", img: "images/img7.jpg" },
    { title: "Spectrum of Solitude", img: "images/img8.jpg" },
    { title: "Dreams in Motion", img: "images/img9.jpg" },
    { title: "The Forgotten Light", img: "images/img10.jpg" }
];

// ================================
// Config & State
// ================================
const config = {
    SCROLL_SPEED: 1.75,
    LEPP_FACTOR: 0.05,
    MAX_VELOCITY: 100
};

const state = {
    current: 0,
    target: 0,
    currentX: 0,
    targetX: 0,
    slideWidth: 360,
    slides: [],
    isDragging: false,
    startX: 0,
    lastX: 0,
    lastMouseX: 0,
    lastScrollTime: Date.now(),
    isMoving: false,
    velocity: 0,
    lastCurrentX: 0,
    dragDistance: 0,
    hasActuallyDragged: false,
    isMobile: false
};

// ================================
// Utilities
// ================================
function checkMobile() {
    state.isMobile = window.innerWidth < 1000;
}

const splitProjectTitle = SplitText.create(".project h1", {
    type: "chars",
    mask: "chars"
});

// ================================
// Grid Setup
// ================================
function GridInit() {
    function addImages() {
        const boxes = document.querySelectorAll(".grid .box");

        boxes.forEach((box, index) => {
            const src =
                index === (boxes.length - 1) / 2
                    ? "images/img1.jpg"
                    : `images/img${index + 1}.jpg`;

            const imgBox = document.createElement("div");
            const img = document.createElement("img");
            img.src = src;

            imgBox.appendChild(img);
            box.textContent = "";
            box.appendChild(imgBox);
        });
    }

    function gridElementInitialPosition() {
        const cols = [
            document.querySelectorAll(".grid .box:nth-child(5n+1)"),
            document.querySelectorAll(".grid .box:nth-child(5n+2)"),
            document.querySelectorAll(".grid .box:nth-child(5n+3)"),
            document.querySelectorAll(".grid .box:nth-child(5n+4)"),
            document.querySelectorAll(".grid .box:nth-child(5n+5)")
        ];

        gsap.set([cols[0], cols[2], cols[4]], { y: "150vh" });
        gsap.set([cols[1], cols[3]], { y: "-150vh" });
    }

    addImages();
    gridElementInitialPosition();
}

// ================================
// Slider Setup
// ================================
function SliderInit() {
    const track = document.querySelector(".track");
    track.innerHTML = "";
    checkMobile();
    state.slideWidth = state.isMobile ? 300 : 360;

    const slider = document.createElement("div");
    slider.className = "slider";

    sliderData.forEach((item, index) => {
        const slide = document.createElement("div");
        slide.className = "slide";

        const title = document.createElement("h2");
        title.className = "title";
        title.textContent = item.title;

        slide.appendChild(title);
        slider.appendChild(slide);
    });

    track.appendChild(slider);
    state.slides = [...document.querySelectorAll(".slide")];
}

// ================================
// Small Images Setup
// ================================
function initializeSmallImg() {
    const container = document.querySelector(".small-img-container");

    sliderData.forEach(item => {
        const imgContainer = document.createElement("div");
        imgContainer.className = "image-container";

        const imgBox = document.createElement("div");
        const img = document.createElement("img");
        img.src = item.img;

        imgBox.appendChild(img);
        imgContainer.appendChild(imgBox);
        container.appendChild(imgContainer);
    });
}

// ================================
// Initial State
// ================================
function setInitialState() {
    gsap.set(".image-container", { y: 500 });
    gsap.set(splitProjectTitle.chars, { y: 150 });
    gsap.set(".slide .title", { opacity: 0 });
    gsap.set(".mask", { opacity: 0 });
}

// ================================
// Event Listeners
// ================================
function initializeEventListeners() {
    const track = document.querySelector(".track");
    if (!track) return;

    track.addEventListener("touchstart", handleTouchStart);
    track.addEventListener("touchmove", handleTouchMove, { passive: false });
    track.addEventListener("touchend", handleTouchEnd);
    track.addEventListener("mousedown", handleMouseDown);
    track.addEventListener("mouseleave", handleMouseUp);
    track.addEventListener("dragstart", e => e.preventDefault());

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
}

// ================================
// Animations - Loader
// ================================
function loaderAnimation() {
    const loader = document.querySelector(".loader");
    const loaderText = loader.querySelector("p");

    gsap.timeline()
        .to(loaderText, {
            innerText: 100,
            duration: 5,
            snap: { innerText: 1 },
            onUpdate: function () {
                loaderText.textContent = `${Math.round(
                    this.progress() * 100
                )}%`;
            }
        })
        .to(loader, {
            opacity: 0,
            duration: 0.5,
            ease: "power1.out",
            delay: 2,
            onComplete: () => {
                loader.style.display = "none";
                animateGridRows();
                animateGridScale();
            }
        });
}

// ================================
// Animations - Grid
// ================================
function animateGridRows() {
    const cols = 5;
    const middle = 3;

    const middleCol = document.querySelectorAll(
        `.grid .box:nth-child(${cols}n+${middle})`
    );
    middleCol.forEach((box, i) => {
        gsap.to(box, {
            y: 0,
            duration: 4,
            ease: "power2.out",
            delay: i * 0.4
        });
    });

    [1, 2, 4, 5].forEach(c => {
        const col = [
            ...document.querySelectorAll(`.grid .box:nth-child(${cols}n+${c})`)
        ];
        const order = c % 2 === 0 ? col.reverse() : col;
        const targetY = c % 2 === 0 ? "-50%" : 0;

        order.forEach((box, i) => {
            gsap.to(box, {
                y: targetY,
                duration: 4,
                ease: "power2.out",
                delay: 0.6 + i * 0.4
            });
        });
    });
}

function animateGridScale() {
    const grid = document.querySelector(".grid");
    const center = document.querySelector(".center");

    const { width, height, left, top } = center.getBoundingClientRect();
    const vw = window.innerWidth,
        vh = window.innerHeight;

    const scale = Math.max(vw / width, vh / height);
    const offsetX = vw / 2 - (left + width / 2);
    const offsetY = vh / 2 - (top + height / 2);

    gsap.timeline()
        .to(grid, { scale, duration: 4, ease: "power2.out", delay: 4 })
        .to(".center img", { scale: 1, duration: 3, ease: "power3.out" }, "<")
        .to(
            ".image-container",
            {
                y: 0,
                duration: 1.5,
                ease: "power3.out",
                stagger: 0.1,
                onComplete: switchImage
            },
            "<+=2"
        );
}

// ================================
// Animations - Small Image Switch
// ================================
function switchImage() {
    const centergridImg = document.querySelector(".center div");
    const firstBox = state.slides[0];
    const centerboxState = Flip.getState(centergridImg);

    firstBox.appendChild(centergridImg);
    Flip.from(centerboxState, {
        duration: 2,
        scale: true,
        ease: "power2.out",
        onComplete: () =>
            (document.querySelector(".grid").style.display = "none")
    });

    const boxes = document.querySelectorAll(
        ".small-img-container .image-container"
    );
    gsap.to(boxes[0], { y: 500, duration: 4, ease: "power2.out" });

    boxes.forEach((box, i) => {
        if (i === 0) return;
        const imgBox = box.querySelector("div");
        const boxState = Flip.getState(imgBox);

        state.slides[i].appendChild(imgBox);
        Flip.from(boxState, {
            duration: 2,
            scale: true,
            delay: 0.1 + i * 0.1,
            ease: "power2.out",
            onComplete: () => {
                if (i === boxes.length - 1) {
                    document.querySelector(
                        ".small-img-container"
                    ).style.display = "none";
                    startSliderAnimation();
                    animateProjectContent();
                }
            }
        });
    });
}

function animateProjectContent() {
    gsap.to(splitProjectTitle.chars, {
        y: 0,
        duration: 1,
        stagger: 0.1,
        ease: "power3.out"
    });
    gsap.to([".mask", ".slide .title"], {
        opacity: 1,
        duration: 1,
        stagger: 0.4
    });
}

// ================================
// Slider Animation Loop
// ================================
function startSliderAnimation() {
    const startOffset = window.innerWidth / 2 - state.slideWidth / 2;

    gsap.to(".track", {
        x: startOffset,
        duration: 1,
        onUpdate: updateParallax,
        onComplete: () => {
            state.currentX = state.targetX = state.lastCurrentX = startOffset;
            sliderAnimation();
        }
    });
}

function updateSlidePositions() {
    const track = document.querySelector(".track");
    const trackWidth = state.slideWidth * sliderData.length;

    const maxX = window.innerWidth / 2 - state.slideWidth / 2;

    const minX = -(trackWidth - window.innerWidth / 2 - state.slideWidth / 2);

    state.currentX = Math.min(Math.max(state.currentX, minX), maxX);
    state.targetX = Math.min(Math.max(state.targetX, minX), maxX);
    state.lastCurrentX = state.currentX;

    track.style.transform = `translate3d(${state.currentX}px,0,0)`;
}

function updateParallax() {
    const viewportCenter = window.innerWidth / 2;

    state.slides.forEach(slide => {
        const img = slide.querySelector("img");
        if (!img) return;

        const { left, right, width } = slide.getBoundingClientRect();
        if (right < -500 || left > window.innerWidth + 500) return;

        const slideCenter = left + width / 2;
        const parallaxOffset = (slideCenter - viewportCenter) * -0.25;
        img.style.transform = `translateX(${parallaxOffset}px) scale(1.8)`;
    });
}

function updateMovingState() {
    state.velocity = Math.abs(state.currentX - state.lastCurrentX);
    state.lastCurrentX = state.currentX;

    const isSlow = state.velocity < 0.1;
    const stillLongEnough = Date.now() - state.lastScrollTime > 200;
    state.isMoving = state.isDragging || !isSlow || !stillLongEnough;
}

function sliderAnimation() {
    state.currentX += (state.targetX - state.currentX) * config.LEPP_FACTOR;
    updateMovingState();
    updateSlidePositions();
    updateParallax();
    requestAnimationFrame(sliderAnimation);
}

// ================================
// Interaction Handlers
// ================================
function handleTouchStart(e) {
    state.isDragging = true;
    state.startX = e.touches[0].clientX;
    state.lastX = state.targetX;
    state.dragDistance = 0;
    state.hasActuallyDragged = false;
    state.lastScrollTime = Date.now();
}

function handleTouchMove(e) {
    if (!state.isDragging) return;
    const deltaX = (e.touches[0].clientX - state.startX) * 1.5;
    state.targetX = state.lastX + deltaX;
    state.dragDistance = Math.abs(deltaX);
    if (state.dragDistance > 5) state.hasActuallyDragged = true;
    state.lastScrollTime = Date.now();
}

function handleTouchEnd() {
    state.isDragging = false;
    state.hasActuallyDragged = false;
}

function handleMouseDown(e) {
    e.preventDefault();
    state.isDragging = true;
    state.startX = e.clientX;
    state.lastMouseX = e.clientX;
    state.lastX = state.targetX;
    state.dragDistance = 0;
    state.hasActuallyDragged = false;
    state.lastScrollTime = Date.now();
}

function handleMouseMove(e) {
    if (!state.isDragging) return;
    e.preventDefault();

    const deltaX = (e.clientX - state.lastMouseX) * 2;
    state.targetX += deltaX;
    state.lastMouseX = e.clientX;
    state.dragDistance += Math.abs(deltaX);
    if (state.dragDistance > 5) state.hasActuallyDragged = true;
    state.lastScrollTime = Date.now();
}

function handleMouseUp() {
    state.isDragging = false;
    state.hasActuallyDragged = false;
}

// ================================
// Init
// ================================
function init() {
    GridInit();
    SliderInit();
    initializeSmallImg();
    setInitialState();
    initializeEventListeners();
    loaderAnimation();
}

document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(Flip, SplitText);
    init();
});

// const sliderData = [
//     {
//         title: "Whispers of Eternity",
//         img: "images/img1.jpg"
//     },
//     {
//         title: "Fragments of Dawn",
//         img: "images/img2.jpg"
//     },
//     {
//         title: "The Silent Horizon",
//         img: "images/img3.jpg"
//     },
//     {
//         title: "Echoes of Tomorrow",
//         img: "images/img4.jpg"
//     },
//     {
//         title: "Velvet Shadows",
//         img: "images/img5.jpg"
//     },
//     {
//         title: "Celestial Drift",
//         img: "images/img6.jpg"
//     },
//     {
//         title: "Bloom of Infinity",
//         img: "images/img7.jpg"
//     },
//     {
//         title: "Spectrum of Solitude",
//         img: "images/img8.jpg"
//     },
//     {
//         title: "Dreams in Motion",
//         img: "images/img9.jpg"
//     },
//     {
//         title: "The Forgotten Light",
//         img: "images/img10.jpg"
//     }
// ];

// const config = {
//     SCROLL_SPEED: 1.75,
//     LEPP_FACTOR: 0.05,
//     MAX_VELOCITY: 100
// };

// const totalSlideCount = sliderData.length;

// const state = {
//     current: 0,
//     target: 0,
//     currentX: 0,
//     targetX: 0,
//     slideWidth: 360,
//     slides: [],
//     isDragging: false,
//     startX: 0,
//     lastX: 0,
//     lastMouseX: 0,
//     lastScrollTime: Date.now(),
//     isMoving: false,
//     velocity: 0,
//     lastCurrentX: 0,
//     dragDistance: 0,
//     actuallyGrabbed: false,
//     hasActuallyDragged: false,
//     isMobile: false
// };

// function checkMobile() {
//     state.isMobile = window.innerWidth < 1000;
// }

// const splitProjectTitle = SplitText.create(".project h1 ", {
//     type: "chars",
//     mask: "chars"
// });

// //init
// function GridInit() {
//     const grid = document.querySelector(".grid");
//     const center = document.querySelector(".center");

//     function addImages() {
//         const boxes = document.querySelectorAll(".grid .box");

//         boxes.forEach((box, index) => {
//             let src;
//             if (index === (boxes.length - 1) / 2) {
//                 src = "images/img1.jpg";
//             } else {
//                 src = `images/img${index + 1}.jpg`;
//             }

//             const imgBox = document.createElement("div");
//             const img = document.createElement("img");

//             img.src = src;

//             box.textContent = "";
//             imgBox.appendChild(img);
//             box.appendChild(imgBox);
//         });
//     }

//     function gridElementInitialPosition() {
//         const firstColumn = document.querySelectorAll(
//             ".grid .box:nth-child(5n+1)"
//         );
//         const secondColumn = document.querySelectorAll(
//             ".grid .box:nth-child(5n+2)"
//         );
//         const thirdColumn = document.querySelectorAll(
//             ".grid .box:nth-child(5n+3)"
//         );
//         const fourthColumn = document.querySelectorAll(
//             ".grid .box:nth-child(5n+4)"
//         );
//         const fifthColumn = document.querySelectorAll(".box:nth-child(5n+5)");

//         // Use transform for better performance than positioning
//         gsap.set([firstColumn, thirdColumn, fifthColumn], {
//             y: "150vh"
//         });

//         gsap.set([secondColumn, fourthColumn], {
//             y: "-150vh"
//         });
//     }

//     function init() {
//         addImages();
//         gridElementInitialPosition();
//     }

//     init();
// }
// function SliderInit() {
//     function createSlideElement(index) {
//         const slide = document.createElement("div");
//         slide.className = "slide";

//         const title = document.createElement("h2");
//         title.className = "title";
//         title.textContent = sliderData[index].title;

//         slide.appendChild(title);
//         return slide;
//     }

//     function InitializeSlider() {
//         const track = document.querySelector(".track");
//         track.innerHTML = "";
//         state.slides = [];
//         checkMobile();
//         state.slideWidth = state.isMobile ? 300 : 360;

//         const slider = document.createElement("div");
//         slider.className = "slider";

//         sliderData.forEach((item, index) => {
//             const slide = createSlideElement(index);
//             slider.appendChild(slide);
//         });

//         track.appendChild(slider);

//         const slides = document.querySelectorAll(".slide");

//         state.slides = [...Array.from(slides)];
//     }

//     function init() {
//         InitializeSlider();
//     }

//     init();
// }
// function initializeSmallImg() {
//     const container = document.querySelector(".small-img-container");

//     sliderData.forEach((item, i) => {
//         const imgContainer = document.createElement("div");
//         imgContainer.className = "image-container";

//         const imgBox = document.createElement("div");

//         const img = document.createElement("img");
//         img.src = item.img;

//         imgBox.appendChild(img);
//         imgContainer.appendChild(imgBox);
//         container.appendChild(imgContainer);
//     });
// }
// function setInitialState() {
//     gsap.set(".image-container", {
//         y: 500
//     });

//     gsap.set(splitProjectTitle.chars, {
//         y: 150
//     });

//     gsap.set(".slide .title", {
//         opacity: 0
//     });
//     gsap.set(".mask", {
//         opacity: 0
//     });
// }
// function initializeEventListeners() {
//     const track = document.querySelector(".track");
//     if (!track) return;

//     // track.addEventListener("wheel", handleWheel, { passive: false });
//     track.addEventListener("touchstart", handleTouchStart);
//     track.addEventListener("touchmove", handleTouchMove, { passive: false });
//     track.addEventListener("touchend", handleTouchEnd);
//     track.addEventListener("mousedown", handleMouseDown);
//     track.addEventListener("mouseleave", handleMouseUp);
//     track.addEventListener("dragstart", e => e.preventDefault());

//     document.addEventListener("mousemove", handleMouseMove);
//     document.addEventListener("mouseup", handleMouseUp);
//     //window.addEventListener("resize", handleResize);
// }

// //animation
// //loaderAnimation
// function loaderAnimation() {
//     const loader = document.querySelector(".loader");
//     const loaderText = loader.querySelector("p");

//     const loaderTl = gsap.timeline();

//     // Animate the percentage counter from 0% to 100%
//     loaderTl
//         .to(loaderText, {
//             innerText: 100,
//             duration: 5,
//             snap: { innerText: 1 },
//             onUpdate: function () {
//                 const currentValue = Math.round(this.progress() * 100);
//                 loaderText.textContent = `${currentValue}%`;
//             }
//         })
//         .to(loader, {
//             opacity: 0,
//             duration: 0.5,
//             ease: "power1.out",
//             delay: 2,
//             onComplete: function () {
//                 loader.style.display = "none";

//                 animateGridRows();
//                 animateGridScale();
//             }
//         });
// }

// //grid animation
// function animateGridRows() {
//     const rows = 5;
//     const cols = 5;
//     const middle = Math.ceil(cols / 2); // 3rd col in 5x5

//     // Animate middle column first
//     const middleCol = document.querySelectorAll(
//         `.grid .box:nth-child(${cols}n+${middle})`
//     );
//     const middleArray = Array.from(middleCol);

//     middleArray.forEach((box, rowIndex) => {
//         gsap.to(box, {
//             y: 0,
//             duration: 6,
//             ease: "power2.out",
//             delay: rowIndex * 0.8
//         });
//     });

//     // Animate other columns together after middle starts
//     const otherCols = [1, 2, 4, 5];
//     otherCols.forEach(c => {
//         const column = document.querySelectorAll(
//             `.grid .box:nth-child(${cols}n+${c})`
//         );
//         const colArray = Array.from(column);

//         const order = c % 2 === 0 ? colArray.reverse() : colArray;
//         const targetY = c % 2 === 0 ? "-50%" : 0;

//         colArray.forEach((box, rowIndex) => {
//             gsap.to(box, {
//                 y: targetY,
//                 duration: 6,
//                 ease: "power2.out",
//                 delay: 1 + rowIndex * 0.8
//             });
//         });
//     });
// }
// function animateGridScale() {
//     const grid = document.querySelector(".grid");
//     const center = document.querySelector(".center");

//     const gridBounds = grid.getBoundingClientRect();
//     const centerBounds = center.getBoundingClientRect();

//     const vw = window.innerWidth;
//     const vh = window.innerHeight;

//     // scale factor so center fills viewport
//     const scaleX = vw / centerBounds.width;
//     const scaleY = vh / centerBounds.height;
//     const scale = Math.max(scaleX, scaleY);

//     // offsets: move grid so that center aligns with viewport center
//     const offsetX = vw / 2 - (centerBounds.left + centerBounds.width / 2);
//     const offsetY = vh / 2 - (centerBounds.top + centerBounds.height / 2);

//     const tl = gsap.timeline();

//     tl.to(grid, {
//         scale: scale,
//         duration: 4,
//         ease: "power2.Out",
//         delay: 7
//     });
//     tl.to(
//         ".center img",
//         {
//             scale: 1.4,
//             duration: 3,
//             ease: "power3.out"
//         },
//         "<"
//     );
//     tl.to(
//         ".image-container",
//         {
//             y: 0,
//             duration: 1.5,
//             ease: "power3.out",
//             stagger: 0.1,
//             onComplete: () => {
//                 switchImage();
//             }
//         },
//         "<+=2"
//     );
// }

// //small-img-animation
// function switchImage() {
//     //switch centergridImage to first slider
//     const centergridImg = document.querySelector(".center div");
//     const firstBox = state.slides[0];

//     const centerboxState = Flip.getState(centergridImg);

//     firstBox.appendChild(centergridImg);

//     Flip.from(centerboxState, {
//         duration: 2,
//         scale: true,
//         //absolute: true,
//         ease: "power2.out",
//         onComplete: () => {
//             const grid = document.querySelector(".grid");

//             grid.style.display = "none";
//         }
//     });

//     const boxes = document.querySelectorAll(
//         ".small-img-container .image-container"
//     );
//     gsap.to(boxes[0], {
//         y: 500,
//         duration: 4,
//         ease: "power2.out"
//     });

//     boxes.forEach((box, i) => {
//         const imgBox = box.querySelector("div");

//         if (i !== 0) {
//             const boxState = Flip.getState(imgBox);
//             state.slides[i].appendChild(imgBox);
//             Flip.from(boxState, {
//                 duration: 2,
//                 scale: true,
//                 delay: 0.1 + i * 0.1,
//                 ease: "power2.out",
//                 onComplete: () => {
//                     if (i === boxes.length - 1) {
//                         const smallImgContainer = document.querySelector(
//                             ".small-img-container"
//                         );
//                         smallImgContainer.style.display = "none";

//                         startSliderAnimation();
//                         animateProjectContent();
//                     }
//                 }
//             });
//         }
//     });
// }

// function animateProjectContent() {
//     gsap.to(splitProjectTitle.chars, {
//         y: 0,
//         duration: 1,
//         stagger: 0.1,
//         ease: "power3.out"
//     });
//     gsap.to([".mask", ".slide .title"], {
//         opacity: 1,
//         duration: 1,
//         stagger: 0.4
//     });
// }

// function startSliderAnimation() {
//     const startOffset = window.innerWidth / 2 - state.slideWidth / 2;

//     gsap.to(".track", {
//         x: startOffset,
//         duration: 1,
//         onUpdate: () => {
//             updateParallax();
//         },
//         onComplete: () => {
//             state.currentX = startOffset;
//             state.targetX = startOffset;
//             state.lastCurrentX = startOffset;
//             sliderAnimation();
//         }
//     });
// }

// //slider animation
// function updateSlidePositions() {
//     const track = document.querySelector(".track");
//     const trackWidth = state.slideWidth * sliderData.length;

//     console.log("trackWidth", trackWidth);
//     console.log("state.currentX", state.currentX);

//     const maxX = window.innerWidth / 2 - state.slideWidth / 2;

//     let minX;
//     if (state.isMobile) {
//         minX = -(
//             trackWidth -
//             window.innerWidth +
//             window.innerWidth / 2 -
//             state.slideWidth / 2
//         );
//     } else {
//         minX = trackWidth;
//     }

//     console.log("minX", minX);
//     console.log("maxX", maxX);
//     console.log("state.currentX", state.currentX);
//     if (state.currentX > maxX) {
//         state.currentX = maxX;
//         state.targetX = maxX;
//         state.lastCurrentX = maxX;
//     }
//     if (state.currentX < minX) {
//         state.currentX = minX;
//         state.targetX = minX;
//         state.lastCurrentX = minX;
//     }

//     track.style.transform = `translate3d(${state.currentX}px,0,0)`;
// }
// function updateParallax() {
//     const viewportCenter = window.innerWidth / 2;

//     state.slides.forEach(slide => {
//         const img = slide.querySelector("img");
//         if (!img) return;

//         const slideRect = slide.getBoundingClientRect();

//         if (
//             slideRect.right < -500 ||
//             slideRect.left > window.innerWidth + 500
//         ) {
//             return;
//         }

//         const slideCenter = slideRect.left + slideRect.width / 2;
//         const distanceFromCenter = slideCenter - viewportCenter;
//         const parallaxOffset = distanceFromCenter * -0.25;

//         img.style.transform = `translateX(${parallaxOffset}px) scale(1.8)`;
//     });
// }
// function updateMovingState() {
//     state.velocity = Math.abs(state.currentX - state.lastCurrentX);
//     state.lastCurrentX = state.currentX;

//     const isSlowEnough = state.velocity < 0.1;
//     const hasBeenStillLongEnough = Date.now() - state.lastScrollTime > 200;
//     state.isMoving =
//         state.isDragging || !isSlowEnough || !hasBeenStillLongEnough;

//     // document.documentElement.style.setProperty(
//     //     "--slider-moving",
//     //     state.isMoving ? "1" : "0"
//     // );
// }
// function sliderAnimation() {
//     state.currentX += (state.targetX - state.currentX) * config.LEPP_FACTOR;

//     updateMovingState();
//     updateSlidePositions();
//     updateParallax();

//     requestAnimationFrame(sliderAnimation);
// }

// // eventlistener functions
// function handleWheel(e) {
//     if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
//         return;
//     }

//     e.preventDefault();
//     state.lastScrollTime = Date.now();

//     const scrollDelta = e.deltaX * config.SCROLL_SPEED;
//     state.targetX += Math.max(
//         Math.min(scrollDelta, config.MAX_VELOCITY),
//         -config.MAX_VELOCITY
//     );
// }
// function handleTouchStart(e) {
//     state.isDragging = true;
//     state.startX = e.touches[0].clientX;
//     state.lastX = state.targetX;
//     state.dragDistance = 0;
//     state.hasActuallyDragged = false;
//     state.lastScrollTime = Date.now();
// }
// function handleTouchMove(e) {
//     if (!state.isDragging) return;

//     const deltaX = (e.touches[0].clientX - state.startX) * 1.5;
//     state.targetX = state.lastX + deltaX;
//     state.dragDistance = Math.abs(deltaX);

//     if (state.dragDistance > 5) {
//         state.hasActuallyDragged = true;
//     }

//     state.lastScrollTime = Date.now();
// }
// function handleTouchEnd() {
//     state.isDragging = false;
//     setTimeout(() => {
//         state.hasActuallyDragged = false;
//     }, 100);
// }
// function handleMouseDown(e) {
//     e.preventDefault();
//     state.isDragging = true;
//     state.startX = e.clientX;
//     state.lastMouseX = e.clientX;
//     state.lastX = state.targetX;
//     state.dragDistance = 0;
//     state.hasActuallyDragged = false;
//     state.lastScrollTime = Date.now();
// }
// function handleMouseMove(e) {
//     if (!state.isDragging) return;

//     e.preventDefault();

//     const deltaX = (e.clientX - state.lastMouseX) * 2;
//     state.targetX += deltaX;
//     state.lastMouseX = e.clientX;
//     state.dragDistance += Math.abs(deltaX);

//     if (state.dragDistance > 5) {
//         state.hasActuallyDragged = true;
//     }

//     state.lastScrollTime = Date.now();
// }
// function handleMouseUp() {
//     state.isDragging = false;
//     setTimeout(() => {
//         state.hasActuallyDragged = false;
//     }, 100);
// }

// //init
// function init() {
//     GridInit();
//     SliderInit();
//     initializeSmallImg();
//     setInitialState();
//     initializeEventListeners();
//     loaderAnimation();
// }

// document.addEventListener("DOMContentLoaded", () => {
//     gsap.registerPlugin(Flip, SplitText);

//     init();
// });
