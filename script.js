/* ==========================================================================
   DIGITAL SATURN — shared interaction layer
   Handles the loader, navigation, starfield, reveal animations and the
   Dione screenshot gallery. Every block is guarded so both pages can use it.
   ========================================================================== */

document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* --------------------------------------------------------------------------
   Loader
   -------------------------------------------------------------------------- */

const loader = document.getElementById("loader");

function hideLoader() {
    loader?.classList.add("hidden");
}

window.addEventListener("load", hideLoader);
window.setTimeout(hideLoader, 1600);

/* --------------------------------------------------------------------------
   Navigation
   -------------------------------------------------------------------------- */

const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

function closeMenu() {
    if (!menuToggle || !navLinks) return;

    menuToggle.classList.remove("open");
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle?.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");

    menuToggle.classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
});

function updateNavbar() {
    navbar?.classList.toggle("scrolled", window.scrollY > 24);
}

window.addEventListener("scroll", updateNavbar, { passive: true });
updateNavbar();

/* Active section highlight (only links that point at an existing section) */

const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')]
    .map(link => ({
        link,
        section: document.querySelector(link.getAttribute("href"))
    }))
    .filter(item => item.section);

if (sectionLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            sectionLinks.forEach(item => {
                const active = item.section === entry.target;
                item.link.classList.toggle("active", active);
                if (active) {
                    item.link.setAttribute("aria-current", "true");
                } else {
                    item.link.removeAttribute("aria-current");
                }
            });
        });
    }, { rootMargin: "-25% 0px -65% 0px" });

    sectionLinks.forEach(item => sectionObserver.observe(item.section));
}

/* --------------------------------------------------------------------------
   Back to top
   -------------------------------------------------------------------------- */

const backToTop = document.getElementById("backToTop");

function updateBackToTop() {
    backToTop?.classList.toggle("show", window.scrollY > 480);
}

window.addEventListener("scroll", updateBackToTop, { passive: true });
updateBackToTop();

backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

/* --------------------------------------------------------------------------
   Scroll reveal
   -------------------------------------------------------------------------- */

const revealItems = document.querySelectorAll(".reveal");

if (revealItems.length > 0) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
        revealItems.forEach(item => item.classList.add("visible"));
    } else {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;

                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

        revealItems.forEach(item => revealObserver.observe(item));
    }
}

/* --------------------------------------------------------------------------
   Starfield
   -------------------------------------------------------------------------- */

const canvas = document.getElementById("starfield");

if (canvas) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let mouse = { x: -1000, y: -1000 };
    let lastFrame = 0;
    let running = true;

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        canvas.style.width = `${window.innerWidth}px`;
        canvas.style.height = `${window.innerHeight}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(
            90,
            Math.max(36, Math.floor(window.innerWidth * window.innerHeight / 12000))
        );

        stars = Array.from({ length: count }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            radius: Math.random() * 1.35 + 0.35,
            alpha: Math.random() * 0.42 + 0.28,
            speed: Math.random() * 0.02 + 0.008,
            phase: Math.random() * Math.PI * 2
        }));

        drawStars(0, true);
    }

    function drawStars(timestamp, force = false) {
        if (!force && (reduceMotion || !running)) return;

        if (!force && timestamp - lastFrame < 22) {
            if (!reduceMotion) requestAnimationFrame(drawStars);
            return;
        }

        lastFrame = timestamp;
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        stars.forEach(star => {
            const twinkle = reduceMotion
                ? 0
                : Math.sin(timestamp * star.speed + star.phase) * 0.28;

            const dx = mouse.x - star.x;
            const dy = mouse.y - star.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const hoverGlow = Math.max(0, 1 - distance / 130) * 0.55;
            const opacity = Math.min(1, star.alpha + twinkle + hoverGlow);

            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(240, 220, 190, ${opacity})`;
            ctx.shadowColor = `rgba(240, 220, 190, ${Math.min(1, opacity * 0.9)})`;
            ctx.shadowBlur = 6 + hoverGlow * 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        });

        if (!force && !reduceMotion && running) requestAnimationFrame(drawStars);
    }

    window.addEventListener("resize", resizeCanvas);

    window.addEventListener("mousemove", event => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    });

    window.addEventListener("mouseleave", () => {
        mouse.x = -1000;
        mouse.y = -1000;
    });

    document.addEventListener("visibilitychange", () => {
        running = !document.hidden;

        if (running && !reduceMotion) {
            lastFrame = 0;
            requestAnimationFrame(drawStars);
        }
    });

    resizeCanvas();

    if (!reduceMotion) requestAnimationFrame(drawStars);
}

/* --------------------------------------------------------------------------
   Dione screenshot gallery
   -------------------------------------------------------------------------- */

const galleryImage = document.getElementById("galleryImage");

if (galleryImage) {
    const galleryCaption = document.getElementById("galleryCaption");
    const galleryCounter = document.getElementById("galleryCounter");
    const thumbs = [...document.querySelectorAll(".thumb")];
    let current = Math.max(0, thumbs.findIndex(thumb => thumb.classList.contains("active")));

    function showImage(index) {
        if (thumbs.length === 0) return;

        current = (index + thumbs.length) % thumbs.length;
        const thumb = thumbs[current];

        galleryImage.src = thumb.dataset.src;
        galleryImage.alt = thumb.dataset.alt || "";

        if (galleryCaption) {
            galleryCaption.textContent = thumb.dataset.caption || "";
        }

        if (galleryCounter) {
            galleryCounter.textContent =
                `${String(current + 1).padStart(2, "0")} / ${String(thumbs.length).padStart(2, "0")}`;
        }

        thumbs.forEach((item, itemIndex) => {
            const active = itemIndex === current;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
    }

    thumbs.forEach((thumb, index) => {
        thumb.setAttribute("aria-pressed", String(index === current));
        thumb.addEventListener("click", () => showImage(index));
    });

    document.getElementById("previousImage")?.addEventListener("click", () => showImage(current - 1));
    document.getElementById("nextImage")?.addEventListener("click", () => showImage(current + 1));

    showImage(current);
}
