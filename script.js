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
    const frameInterval = 33;

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = window.innerWidth;
        const height = window.innerHeight;

        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const count = Math.min(
            78,
            Math.max(30, Math.floor(width * height / 14000))
        );

        stars = Array.from({ length: count }, () => {
            const depth = Math.random();
            const drift = 0.004 + depth * 0.009;

            return {
                x: Math.random() * width,
                y: Math.random() * height,
                radius: 0.35 + depth * 1.15,
                alpha: 0.24 + Math.random() * 0.32,
                twinkleSpeed: 0.0004 + Math.random() * 0.0008,
                phase: Math.random() * Math.PI * 2,
                vx: (Math.random() - 0.5) * drift * 0.6 + drift * 0.34,
                vy: -drift * 0.42 + (Math.random() - 0.5) * drift * 0.6
            };
        });

        drawStars(0, true);
    }

    function drawStars(timestamp, force = false) {
        if (!force && (reduceMotion || !running)) return;

        if (!force && timestamp - lastFrame < frameInterval) {
            if (!reduceMotion) requestAnimationFrame(drawStars);
            return;
        }

        const dt = force ? 0 : Math.min(timestamp - lastFrame, 80);
        lastFrame = timestamp;

        const width = window.innerWidth;
        const height = window.innerHeight;

        ctx.clearRect(0, 0, width, height);

        stars.forEach(star => {
            if (dt > 0) {
                star.x += star.vx * dt;
                star.y += star.vy * dt;

                if (star.x > width + 8) star.x = -8;
                if (star.x < -8) star.x = width + 8;
                if (star.y < -8) star.y = height + 8;
                if (star.y > height + 8) star.y = -8;
            }

            const twinkle = reduceMotion
                ? 0
                : Math.sin(timestamp * star.twinkleSpeed + star.phase) * 0.15;

            const dx = mouse.x - star.x;
            const dy = mouse.y - star.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const hoverGlow = Math.max(0, 1 - distance / 130) * 0.4;
            const opacity = Math.min(1, Math.max(0.05, star.alpha + twinkle + hoverGlow));

            ctx.beginPath();
            ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(240, 220, 190, ${opacity})`;
            ctx.shadowColor = `rgba(240, 220, 190, ${opacity * 0.85})`;
            ctx.shadowBlur = 5 + hoverGlow * 10;
            ctx.fill();
        });

        ctx.shadowBlur = 0;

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
