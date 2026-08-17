const menu = document.getElementById("menu");
const blocks = document.querySelectorAll(".show-up");
const video = document.querySelector(".cover-video");
const cover = document.querySelector(".cover");
const coverPanel = document.querySelector(".cover-panel");
const coverContent = document.querySelector(".cover-content");
const coverBar = document.querySelector(".cover-bar");
const coverArrow = document.querySelector(".cover-arrow");

if (menu) {
  window.addEventListener("scroll", function () {
    if (window.scrollY > 50) {
      menu.classList.add("scrolled");
    } else {
      menu.classList.remove("scrolled");
    }
  });
}

if (blocks.length) {
  const observador = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  });

  blocks.forEach(function (block) {
    observador.observe(block);
  });
}

if (
  window.gsap &&
  window.ScrollTrigger &&
  video &&
  cover &&
  coverPanel &&
  coverContent
) {
  gsap.registerPlugin(ScrollTrigger);

  const DISTANCE_PIN = 2500;
  const FINAL_MARGIN = 0.05;

  video.muted = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.removeAttribute("autoplay");
  video.removeAttribute("loop");
  video.loop = false;
  video.pause();

  let duration = 0;
  let allowed = false;

  video.addEventListener("play", function () {
    if (!allowed) {
      video.pause();
    }
  });

  const keepDuration = function () {
    if (video.duration && Number.isFinite(video.duration)) {
      duration = video.duration;
      ScrollTrigger.refresh();
    }
  };

  if (video.readyState >= 1) {
    keepDuration();
  } else {
    video.addEventListener("loadedmetadata", keepDuration, { once: true });
  }

  const prepairVideo = function () {
    allowed = true;

    const playPromise = video.play();

    const stop = function () {
      allowed = false;
      video.pause();
      applyTime();
    };

    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(stop).catch(function () {
        allowed = false;
      });
    } else {
      stop();
    }
  };

  window.addEventListener("pointerdown", prepairVideo, { once: true });
  window.addEventListener("touchstart", prepairVideo, { once: true });

  const state = { time: 0 };

  const applyTime = function () {
    if (!duration || video.readyState < 1) {
      return;
    }

    if (Math.abs(video.currentTime - state.time) > 0.01) {
      video.currentTime = state.time;
    }
  };

  gsap
    .timeline({
      scrollTrigger: {
        trigger: cover,
        start: "top top",
        end: "+=" + DISTANCE_PIN,
        scrub: 1,
        pin: true,
        invalidateOnRefresh: true,
      },
    })
    .to(video, { opacity: 1, duration: 0.15, ease: "none" }, 0)
    .to(
      ".cover-content, .cover-bar, .cover-arrow",
      {
        opacity: 0,
        y: -40,
        scale: 0.6,
        duration: 0.1,
        ease: "none",
      },
      0.02,
    )
    .fromTo(
      state,
      { time: 0 },
      {
        time: function () {
          return Math.max(duration - FINAL_MARGIN, 0);
        },
        duration: 1,
        ease: "none",
        onUpdate: applyTime,
      },
      0,
    );
}
