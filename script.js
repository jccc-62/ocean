
/* ==============================
   手機版導覽列
============================== */

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "關閉選單" : "開啟選單"
    );

    menuToggle.textContent = isOpen ? "✕" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "開啟選單");

      menuToggle.textContent = "☰";
    });
  });
}


/* ==============================
   活動照片輪播
   七張照片、七個圓點
   固定顯示兩張
   每 4 秒切換一張
   滑鼠移入暫停
   支援循環切換
============================== */

const eventCarousel = document.querySelector(".event-carousel");
const eventTrack = document.querySelector(".event-track");

const eventCards = Array.from(
  document.querySelectorAll(".event-track .event-card")
);

const dots = Array.from(
  document.querySelectorAll(".dots .dot")
);

let currentIndex = 0;
let physicalIndex = 1;
let carouselMoving = false;
let autoPlayTimer = null;
let isHovering = false;

if (
  eventCarousel &&
  eventTrack &&
  eventCards.length > 0 &&
  dots.length === eventCards.length
) {
  const totalCards = eventCards.length;

  // 複製最後一張，放在最前面
  const lastClone = eventCards[totalCards - 1].cloneNode(true);

  // 複製第一張，放在最後面
  const firstClone = eventCards[0].cloneNode(true);

  lastClone.classList.add("carousel-clone");
  firstClone.classList.add("carousel-clone");

  eventTrack.insertBefore(lastClone, eventCards[0]);
  eventTrack.appendChild(firstClone);


  // 計算每次移動一張照片的距離
  function getMoveDistance() {
    const firstCard = eventTrack.children[0];

    if (!firstCard) return 0;

    const cardWidth = firstCard.getBoundingClientRect().width;

    const trackStyle = window.getComputedStyle(eventTrack);

    const gap =
      parseFloat(trackStyle.columnGap) ||
      parseFloat(trackStyle.gap) ||
      0;

    return cardWidth + gap;
  }


  // 更新照片位置及圓點
  function updateCarousel() {
    const moveDistance = getMoveDistance();

    eventTrack.style.transform =
      `translateX(-${physicalIndex * moveDistance}px)`;

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentIndex);

      dot.setAttribute(
        "aria-current",
        index === currentIndex ? "true" : "false"
      );
    });
  }


  // 無動畫重新定位
  function resetCarouselPosition(index) {
    eventTrack.style.transition = "none";

    physicalIndex = index;

    updateCarousel();

    void eventTrack.offsetHeight;

    requestAnimationFrame(() => {
      eventTrack.style.transition = "";
      carouselMoving = false;
    });
  }


  // 切換至下一張
  function goToNext() {
    if (carouselMoving) return;

    carouselMoving = true;

    currentIndex++;

    if (currentIndex >= totalCards) {
      currentIndex = 0;
      physicalIndex = totalCards + 1;
    } else {
      physicalIndex++;
    }

    updateCarousel();
  }


  // 切換至上一張
  function goToPrevious() {
    if (carouselMoving) return;

    carouselMoving = true;

    currentIndex--;

    if (currentIndex < 0) {
      currentIndex = totalCards - 1;
      physicalIndex = 0;
    } else {
      physicalIndex--;
    }

    updateCarousel();
  }


  // 動畫結束後處理循環位置
  eventTrack.addEventListener("transitionend", event => {
    if (
      event.target !== eventTrack ||
      event.propertyName !== "transform"
    ) {
      return;
    }

    if (physicalIndex === 0) {
      resetCarouselPosition(totalCards);
    } else if (physicalIndex === totalCards + 1) {
      resetCarouselPosition(1);
    } else {
      carouselMoving = false;
    }
  });


  // 七個圓點手動切換
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      if (carouselMoving || index === currentIndex) return;

      carouselMoving = true;

      if (
        currentIndex === totalCards - 1 &&
        index === 0
      ) {
        physicalIndex = totalCards + 1;
      } else if (
        currentIndex === 0 &&
        index === totalCards - 1
      ) {
        physicalIndex = 0;
      } else {
        physicalIndex = index + 1;
      }

      currentIndex = index;

      updateCarousel();

      restartAutoPlay();
    });
  });


  // 自動播放
  function startAutoPlay() {
    stopAutoPlay();

    if (isHovering || document.hidden) return;

    autoPlayTimer = setInterval(() => {
      if (!carouselMoving && !isHovering && !document.hidden) {
        goToNext();
      }
    }, 4000);
  }


  // 停止自動播放
  function stopAutoPlay() {
    if (autoPlayTimer !== null) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
    }
  }


  // 重新開始自動播放
  function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }


  // 滑鼠移入暫停
  eventCarousel.addEventListener("mouseenter", () => {
    isHovering = true;
    stopAutoPlay();
  });


  // 滑鼠移開繼續
  eventCarousel.addEventListener("mouseleave", () => {
    isHovering = false;
    startAutoPlay();
  });


  // 切換分頁時暫停
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoPlay();
    } else {
      startAutoPlay();
    }
  });


  // 螢幕尺寸改變時重新計算位置
  let resizeTimer = null;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      eventTrack.style.transition = "none";

      updateCarousel();

      void eventTrack.offsetHeight;

      eventTrack.style.transition = "";

      carouselMoving = false;
    }, 100);
  });


  // 初始位置
  updateCarousel();

  // 啟動自動播放
  startAutoPlay();
}


/* ==============================
   YouTube 自動播放與暫停
============================== */

const youtubePlayers = [
  {
    playerId: "mainPlayer",
    iframeId: "mainYoutube"
  },
  {
    playerId: "technologyYoutubePlayer",
    iframeId: "technologyYoutube"
  },
  {
    playerId: "fisheriesPlayer",
    iframeId: "fisheriesYoutube"
  }
];

const initializedPlayers = new Set();


function setupYouTubeAutoPlay(playerId, iframeId) {
  const container = document.getElementById(playerId);
  const iframe = document.getElementById(iframeId);

  if (!container || !iframe) return;

  if (initializedPlayers.has(iframeId)) return;

  initializedPlayers.add(iframeId);

  const player = new YT.Player(iframe, {
    events: {
      onReady: function(event) {
        const videoPlayer = event.target;

        // 預設靜音
        videoPlayer.mute();

        // 不支援 IntersectionObserver 時保留影片正常播放控制
        if (!("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (entry.isIntersecting) {
                videoPlayer.mute();
                videoPlayer.playVideo();
              } else {
                videoPlayer.pauseVideo();
              }
            });
          },
          {
            threshold: 0.5
          }
        );

        observer.observe(container);
      },

      onError: function(event) {
        console.warn(
          "YouTube 影片載入失敗：",
          iframeId,
          event.data
        );
      }
    }
  });

  return player;
}


/* ==============================
   初始化所有 YouTube 影片
============================== */

function initializeYouTubePlayers() {
  if (!window.YT || !window.YT.Player) return;

  youtubePlayers.forEach(item => {
    setupYouTubeAutoPlay(
      item.playerId,
      item.iframeId
    );
  });
}


/* ==============================
   YouTube API 載入完成
============================== */

const previousYouTubeCallback =
  window.onYouTubeIframeAPIReady;

window.onYouTubeIframeAPIReady = function() {
  if (typeof previousYouTubeCallback === "function") {
    previousYouTubeCallback();
  }

  initializeYouTubePlayers();
};


/* ==============================
   載入 YouTube IFrame API
============================== */

if (window.YT && window.YT.Player) {
  initializeYouTubePlayers();

} else {
  const existingYouTubeScript = document.querySelector(
    'script[src="https://www.youtube.com/iframe_api"]'
  );

  if (!existingYouTubeScript) {
    const youtubeScript = document.createElement("script");

    youtubeScript.src =
      "https://www.youtube.com/iframe_api";

    youtubeScript.async = true;

    document.head.appendChild(youtubeScript);
  }
}


/* ==============================
   Scroll Reveal 滑入動畫
   不隱藏影片容器
============================== */

const revealElements = document.querySelectorAll(
  ".hero, .events, .feature-content, .domains, .footer"
);

if ("IntersectionObserver" in window) {

  const revealObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");

          // 出現後不再重複播放
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealElements.forEach(element => {
    element.classList.add("reveal", "reveal-up");

    revealObserver.observe(element);
  });

  // 核心領域卡片依序出現
  const domainGrid = document.querySelector(".domain-grid");

  if (domainGrid) {
    domainGrid.classList.add("reveal-stagger");

    revealObserver.observe(domainGrid);
  }

} else {

  // 不支援 IntersectionObserver 時直接顯示內容
  revealElements.forEach(element => {
    element.classList.add("is-visible");
  });
}

/* ==============================
   導覽列即時玻璃效果
============================== */

const glassHeader = document.querySelector(".header");

if (glassHeader) {
  let ticking = false;

  function updateHeaderGlass() {
    glassHeader.classList.toggle("scrolled", window.scrollY > 40);
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateHeaderGlass);
      ticking = true;
    }
  }, { passive: true });

  updateHeaderGlass();
}

/* ==================================================
   深海科技感升級｜互動式海底粒子
================================================== */

(function initOceanParticles() {
  const ocean = document.querySelector(".ocean-bg");

  if (!ocean) return;

  // 避免重複建立
  if (ocean.querySelector(".ocean-particles")) return;

  const canvas = document.createElement("canvas");
  canvas.className = "ocean-particles";
  canvas.setAttribute("aria-hidden", "true");

  ocean.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  let width = 0;
  let height = 0;
  let particles = [];
  let animationId = null;

  const mouse = {
    x: -1000,
    y: -1000,
    active: false
  };

  function resizeCanvas() {
    const rect = ocean.getBoundingClientRect();

    width = rect.width;
    height = rect.height;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    createParticles();
    drawParticles();
  }

  function createParticles() {
    const count = width < 600 ? 24 : 48;

    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.6,
      speedX: (Math.random() - 0.5) * 0.22,
      speedY: (Math.random() - 0.5) * 0.22,
      opacity: Math.random() * 0.45 + 0.2,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawParticles() {
    ctx.clearRect(0, 0, width, height);

    // 粒子移動與繪製
    particles.forEach(particle => {
      if (!reduceMotion) {
        particle.x += particle.speedX;
        particle.y += particle.speedY;
        particle.phase += 0.015;
      }

      if (particle.x < 0) particle.x = width;
      if (particle.x > width) particle.x = 0;

      if (particle.y < 0) particle.y = height;
      if (particle.y > height) particle.y = 0;

      const pulse =
        0.75 + Math.sin(particle.phase) * 0.25;

      ctx.beginPath();

      ctx.arc(
        particle.x,
        particle.y,
        particle.radius,
        0,
        Math.PI * 2
      );

      ctx.fillStyle =
        `rgba(111, 224, 255, ${particle.opacity * pulse})`;

      ctx.shadowBlur = 9;
      ctx.shadowColor = "rgba(67, 205, 255, .55)";
      ctx.fill();

      ctx.shadowBlur = 0;
    });

    // 粒子之間的淡藍色連線
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const a = particles[i];
        const b = particles[j];

        const dx = a.x - b.x;
        const dy = a.y - b.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 115) {
          const opacity = (1 - distance / 115) * 0.13;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);

          ctx.strokeStyle =
            `rgba(88, 213, 255, ${opacity})`;

          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    // 滑鼠附近的粒子微弱光暈
    if (mouse.active) {
      const glow = ctx.createRadialGradient(
        mouse.x,
        mouse.y,
        0,
        mouse.x,
        mouse.y,
        125
      );

      glow.addColorStop(0, "rgba(65, 203, 255, .09)");
      glow.addColorStop(1, "rgba(65, 203, 255, 0)");

      ctx.fillStyle = glow;
      ctx.fillRect(
        mouse.x - 125,
        mouse.y - 125,
        250,
        250
      );
    }
  }

  function animate() {
    drawParticles();

    if (!reduceMotion) {
      animationId = requestAnimationFrame(animate);
    }
  }

  // 滑鼠互動
  ocean.addEventListener("pointermove", event => {
    const rect = ocean.getBoundingClientRect();

    mouse.x = event.clientX - rect.left;
    mouse.y = event.clientY - rect.top;
    mouse.active = true;
  });

  ocean.addEventListener("pointerleave", () => {
    mouse.active = false;
  });

  // 視窗尺寸改變時重新計算
  let resizeTimer;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      resizeCanvas();

      if (!reduceMotion && animationId === null) {
        animate();
      }
    }, 150);
  });

  // 背景不在畫面時暫停動畫
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      const visible = entries[0].isIntersecting;

      if (visible && !reduceMotion && animationId === null) {
        animate();
      } else if (!visible && animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    });

    observer.observe(ocean);
  }

  resizeCanvas();

  if (!reduceMotion) {
    animate();
  }
})();
