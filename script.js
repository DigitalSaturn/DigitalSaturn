
// =====================================
// DIGITAL SATURN — INTERACTION ENGINE
// =====================================


// STARFIELD


const canvas = document.getElementById("starfield");
const ctx = canvas.getContext("2d");

let stars = [];
let mouse = { x: -1000, y: -1000 };
let lastFrame = 0;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(
        65,
        Math.floor(window.innerWidth * window.innerHeight / 14000)
    );

    stars = Array.from({ length: count }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: Math.random() * 1.1 + 0.3,
        alpha: Math.random() * 0.35 + 0.12,
        speed: Math.random() * 0.012 + 0.004,
        phase: Math.random() * Math.PI * 2
    }));
}

function drawStars(timestamp) {
    requestAnimationFrame(drawStars);

    // محدود کردن فریم به حدود 30 FPS
    if (timestamp - lastFrame < 33) return;
    lastFrame = timestamp;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    stars.forEach(star => {
        const twinkle =
            Math.sin(timestamp * star.speed + star.phase) * 0.12;

        const dx = mouse.x - star.x;
        const dy = mouse.y - star.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const hoverGlow = Math.max(0, 1 - distance / 130) * 0.3;
        const opacity = Math.min(1, star.alpha + twinkle + hoverGlow);

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(225, 205, 175, ${opacity})`;
        ctx.fill();
    });
}

window.addEventListener("resize", resizeCanvas);

window.addEventListener("mousemove", e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

window.addEventListener("mouseleave", () => {
    mouse.x = -1000;
    mouse.y = -1000;
});

resizeCanvas();
requestAnimationFrame(drawStars);


// =====================================
// NAVBAR
// =====================================

const navbar = document.getElementById("navbar");

const menuToggle = document.getElementById("menuToggle");

const navLinks = document.getElementById("navLinks");

const navItems = document.querySelectorAll(".nav-links a");


function closeMenu() {

    menuToggle.classList.remove("open");
    navLinks.classList.remove("open");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
}

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("open");

    menuToggle.classList.toggle("open", isOpen);

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
});

navItems.forEach(link => {

    link.addEventListener("click", closeMenu);

});


// Navbar scroll effect

function updateNavbar() {

    navbar.classList.toggle(
        "scrolled",
        window.scrollY > 40
    );
}

window.addEventListener("scroll", updateNavbar, {
    passive: true
});

updateNavbar();


// Close menu with Escape

document.addEventListener("keydown", e => {

    if (e.key === "Escape") {
        closeMenu();
    }

});


// =====================================
// ACTIVE NAVIGATION
// =====================================

const sections = document.querySelectorAll(
    "header[id], main section[id]"
);

const sectionObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            navItems.forEach(link => {

                link.classList.toggle(
                    "active",
                    link.getAttribute("href") ===
                    "#" + entry.target.id
                );

            });

        }

    });

}, {
    rootMargin: "-30% 0px -60% 0px"
});

sections.forEach(section => {
    sectionObserver.observe(section);
});


// =====================================
// BACK TO TOP
// =====================================

const backToTop = document.getElementById("backToTop");

function updateBackToTop() {

    backToTop.classList.toggle(
        "show",
        window.scrollY > 450
    );
}

window.addEventListener("scroll", updateBackToTop, {
    passive: true
});

updateBackToTop();

backToTop.addEventListener("click", () => {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


// =====================================
// SCROLL REVEAL
// =====================================

const revealObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("visible");

            revealObserver.unobserve(entry.target);
        }

    });

}, {
    threshold: 0.1
});

document.querySelectorAll(".reveal").forEach(element => {
    revealObserver.observe(element);
});

window.addEventListener("load", () => {
    setTimeout(() => {
        document.getElementById("loader")?.classList.add("hidden");
    }, 400);
});